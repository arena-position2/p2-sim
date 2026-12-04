/**
 * Deployed chat/app agents list API (Arena).
 *
 * Upstream Sim does not ship this route as-is. Keep Arena behavior on sync:
 * - Deploy modal can set show_to_all_users / private / specific_users.
 * - tabName=global merges classic domain+shared agents with other users'
 *   generic-workspace agents via getGenericWorkspaceAgentsList +
 *   mergeExistingAgentsWithGenericAgents (disabled follows request-access).
 * - A creator's own generic-workspace deploys appear on myagents only, not global,
 *   and still pass resolveGenericAgentAccess (specific_users can hide them from the creator).
 * - Access rules live in resolveGenericAgentAccess (lib/chat/generic-agent-access).
 *
 * On upstream sync: prefer keeping this file's Arena list/merge/access rules;
 * re-apply onto upstream structure if they add a competing agents list endpoint.
 */
import { db } from '@sim/db'
import { chat, user, workflow, workflowExecutionLogs } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import type { SQL } from 'drizzle-orm'
import { and, desc, eq, inArray, isNotNull, ne } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { chatAgentsListContract } from '@/lib/api/contracts/arena-chat'
import { getValidationErrorMessage, parseRequest } from '@/lib/api/server'
import { verifyCronAuth } from '@/lib/auth/internal'
import { withLoggedInEmailOnAdAgentUrl } from '@/lib/chat/ad-agent-redirect'
import { hasAllowedEmailStartingWithAtSymbol } from '@/lib/chat/agent-email-access'
import {
  getAgentDepartmentLabelMap,
  labelFromDepartmentMap,
  resolveAgentDepartmentValue,
} from '@/lib/chat/arena-departments'
import { resolveGenericAgentAccess } from '@/lib/chat/generic-agent-access'
import { withLoggedInEmailOnVideoAgentUrl } from '@/lib/chat/video-agent-redirect'
import { getUniqueBlockNamesByWorkflowId } from '@/lib/chat/workflow-block-names'
import { getBaseUrl } from '@/lib/core/utils/urls'
import { getGenericAgentsWorkspaceIds } from '@/lib/workspaces/is-generic-agents-workspace'

const logger = createLogger('DeployedChatAgentsListAPI')

interface AgentChatRow {
  chatId: string
  title: string
  authorEmail: string | null
  workflowId: string
  workflowName: string
  workspaceId: string | null
  department: string | null
  createdAt: Date
  allowedEmails: unknown
  specificUsers: unknown
  showToAllUsers: boolean
  private: boolean
  description: string | null
  identifier?: string | null
  deploymentType?: string | null
  redirectUrl?: string | null
  arenaPath?: string | null
}

/** Maps a DB row to the response agent list item shape. */
function toAgentListItem(
  row: AgentChatRow,
  departmentLabelMap: Map<string, string>,
  blockNames: string[],
  viewerEmail: string
) {
  const appRedirectUrl = row.deploymentType === 'app' && row.redirectUrl ? row.redirectUrl : null
  return {
    id: row.chatId,
    title: row.title,
    author_email: row.authorEmail,
    workflow_id: row.workflowId,
    workflow_name: row.workflowName,
    workspace_id: row.workspaceId,
    department: labelFromDepartmentMap(departmentLabelMap, row.department),
    created_at: row.createdAt.toISOString(),
    workflow_description: row.description,
    status: 'published',
    identifier: row.identifier,
    deployment_type: row.deploymentType === 'app' ? 'app' : 'chat',
    redirect_url: appRedirectUrl
      ? withLoggedInEmailOnAdAgentUrl(
          withLoggedInEmailOnVideoAgentUrl(appRedirectUrl, viewerEmail),
          viewerEmail
        )
      : `${getBaseUrl()}/chat/${row.identifier || row.workflowId}?workspaceId=${row.workspaceId}`,
    arena_path: row.arenaPath?.trim() || null,
    block_names: blockNames,
    // allowedEmails: row.allowedEmails,
  }
}

type AgentListItem = ReturnType<typeof toAgentListItem>

type AgentListItemWithDisabled = AgentListItem & { disabled: boolean }

/** Maps chat rows to list items, attaching unique workflow block types in one query. */
async function toAgentListItems(
  rows: AgentChatRow[],
  departmentLabelMap: Map<string, string>,
  viewerEmail: string
): Promise<AgentListItem[]> {
  const blockNamesByWorkflowId = await getUniqueBlockNamesByWorkflowId(
    rows.map((row) => row.workflowId)
  )
  return rows.map((row) =>
    toAgentListItem(
      row,
      departmentLabelMap,
      blockNamesByWorkflowId.get(row.workflowId) ?? [],
      viewerEmail
    )
  )
}

/**
 * Returns execution log rows for the given workflowIds and userId, ordered by started_at desc.
 * Deduplicated by workflowId so each workflow appears once (most recent first).
 */
async function getRecentUsedAgentsFromLogs(
  workflowIds: string[],
  userId: string
): Promise<{ workflowId: string; startedAt: Date }[]> {
  if (workflowIds.length === 0) return []
  const rows = await db
    .select({
      workflowId: workflowExecutionLogs.workflowId,
      startedAt: workflowExecutionLogs.startedAt,
    })
    .from(workflowExecutionLogs)
    .where(
      and(
        isNotNull(workflowExecutionLogs.chatId),
        eq(workflowExecutionLogs.userId, userId),
        inArray(workflowExecutionLogs.workflowId, workflowIds)
      )
    )
    .orderBy(desc(workflowExecutionLogs.startedAt))

  const seen = new Set<string>()
  const deduped: { workflowId: string; startedAt: Date }[] = []
  for (const row of rows) {
    if (row.workflowId && !seen.has(row.workflowId)) {
      seen.add(row.workflowId)
      deduped.push({ workflowId: row.workflowId, startedAt: row.startedAt })
    }
  }
  return deduped
}

/**
 * Sorts agent list so items match the order of workflow IDs (recently used first).
 * Items whose workflow_id is not in the order list are placed last.
 */
function sortAgentListByWorkflowOrder<T extends { workflow_id: string }>(
  agentList: T[],
  orderedWorkflowIds: string[]
): T[] {
  const orderMap = new Map(orderedWorkflowIds.map((id, i) => [id, i]))
  return [...agentList].sort((a, b) => {
    const aIdx = orderMap.get(a.workflow_id) ?? Number.MAX_SAFE_INTEGER
    const bIdx = orderMap.get(b.workflow_id) ?? Number.MAX_SAFE_INTEGER
    return aIdx - bIdx
  })
}

/**
 * Builds workflow ID order: recently used first, then remaining agents in stable order.
 */
async function sortAgentListByRecentUsage<T extends { workflow_id: string }>(
  agentList: T[],
  userId: string
): Promise<T[]> {
  const workflowIds = agentList.map((row) => row.workflow_id)
  const recentUsedAgents = await getRecentUsedAgentsFromLogs(workflowIds, userId)
  const orderedWorkflowIds = recentUsedAgents.map((r) => r.workflowId)
  for (const workflowId of workflowIds) {
    if (!orderedWorkflowIds.includes(workflowId)) {
      orderedWorkflowIds.push(workflowId)
    }
  }
  return sortAgentListByWorkflowOrder(agentList, orderedWorkflowIds)
}

/** Merges agent lists by chat id; later entries replace earlier ones for the same id. */
function mergeAgentListsById(...lists: AgentListItem[][]): AgentListItem[] {
  const byId = new Map<string, AgentListItem>()
  for (const list of lists) {
    for (const item of list) {
      byId.set(item.id, item)
    }
  }
  return Array.from(byId.values())
}

const getAgentsListAllowedEmail = (chats: AgentChatRow[], emailId: string) => {
  return chats.filter((chatRecord) => {
    if (chatRecord.allowedEmails) {
      const allowedEmailsList = Array.isArray(chatRecord.allowedEmails)
        ? chatRecord.allowedEmails
        : []
      return allowedEmailsList.includes(emailId)
    }
    return false
  })
}

/**
 * Fetches active chats with their workflow and author metadata.
 *
 * Shared across tabs: joins workflow + author email. Only returns agents whose
 * workflow is deployed (`workflow.isDeployed`) and whose chat deployment is
 * active (`chat.isActive` — deployed as chat). Chat deployments remain listable
 * even when the same workflow also has an active schedule or webhook, since
 * chat runs use triggerType=chat independently of those automations.
 */
async function fetchAgentChats(whereConditions: SQL<unknown> | undefined): Promise<AgentChatRow[]> {
  /**
   * `whereConditions` is a Drizzle SQL expression assembled by the caller.
   * Keeping this typed as `SQL<unknown>` avoids leaking complex query generics throughout the file,
   * while still retaining type-safety (no `any`) at the boundary.
   *
   * Always require an active chat deployment on a deployed workflow, then AND
   * any tab-specific filters from the caller.
   */
  const deployedAsChatConditions = and(eq(chat.isActive, true), eq(workflow.isDeployed, true))
  const combinedWhere =
    whereConditions !== undefined
      ? and(deployedAsChatConditions, whereConditions)
      : deployedAsChatConditions

  return await db
    .select({
      chatId: chat.id,
      title: chat.title,
      workflowId: chat.workflowId,
      allowedEmails: chat.allowedEmails,
      specificUsers: chat.specificUsers,
      showToAllUsers: chat.showToAllUsers,
      private: chat.private,
      department: chat.department,
      createdAt: chat.createdAt,
      workflowName: workflow.name,
      workspaceId: workflow.workspaceId,
      authorEmail: user.email,
      description: chat.description,
      identifier: chat.identifier,
      deploymentType: chat.deploymentType,
      redirectUrl: chat.redirectUrl,
      arenaPath: chat.arenaPath,
    })
    .from(chat)
    .innerJoin(workflow, eq(chat.workflowId, workflow.id))
    .innerJoin(user, eq(workflow.userId, user.id))
    .where(combinedWhere)
    .orderBy(desc(chat.updatedAt))
}

/**
 * Returns agents (chats) whose workflow was created by the user with the given email.
 * Creator is determined by workflow.userId, not chat.userId.
 *
 * Generic-workspace deploys use resolveGenericAgentAccess (same as global):
 * specific + public/private only lists the agent when emailId is in specific_users —
 * the creator does not get a bypass. Show-to-all + public still lists with empty
 * allowedEmails. Non-generic agents still require an allowedEmails match.
 */
async function getMyAgentsList(emailId: string): Promise<NextResponse> {
  const userRecord = await db
    .select({ id: user.id, email: user.email })
    .from(user)
    .where(eq(user.email, emailId))
    .limit(1)

  if (userRecord.length === 0) {
    logger.warn(`User not found for myagents: ${emailId}`)
    return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
  }

  const creatorUserId = userRecord[0].id
  const genericWorkspaceIds = new Set(getGenericAgentsWorkspaceIds())

  const chats = await fetchAgentChats(eq(workflow.userId, creatorUserId))

  /**
   * accessibleChats: keep only agents this user should see on myagents.
   * - Generic-workspace: resolveGenericAgentAccess (no creator bypass for specific_users).
   * - Other workspaces: emailId must be in allowedEmails.
   */
  const disabledByChatId = new Map<string, boolean>()
  const accessibleChats = chats.filter((chatRecord) => {
    if (chatRecord.workspaceId && genericWorkspaceIds.has(chatRecord.workspaceId)) {
      const access = resolveGenericAgentAccess(chatRecord, emailId)
      if (!access) return false
      disabledByChatId.set(chatRecord.chatId, access.disabled)
      return true
    }
    return getAgentsListAllowedEmail([chatRecord], emailId).length > 0
  })

  const departmentLabelMap = await getAgentDepartmentLabelMap()
  const agentList = (
    await sortAgentListByRecentUsage(
      await toAgentListItems(accessibleChats, departmentLabelMap, emailId),
      creatorUserId
    )
  ).map((item) =>
    disabledByChatId.has(item.id)
      ? { ...item, disabled: disabledByChatId.get(item.id) ?? false }
      : item
  )

  logger.info(`agentsList (myagents): returning ${agentList.length} chats for ${emailId}`)

  return NextResponse.json({ success: true, agentList, count: agentList.length }, { status: 200 })
}

/**
 * Returns chats shared with the user via allowedEmails (exact or domain match),
 * excluding workflows created by that user.
 *
 * @param departmentValue - When set, only chats in this department are returned.
 */
async function fetchSharedWithMeChats(
  emailId: string,
  userId: string,
  departmentValue?: string
): Promise<AgentChatRow[]> {
  const sharedWhereConditions =
    departmentValue !== undefined
      ? and(eq(chat.department, departmentValue), ne(workflow.userId, userId))
      : ne(workflow.userId, userId)

  const chats = await fetchAgentChats(sharedWhereConditions)

  return getAgentsListAllowedEmail(chats, emailId)
}

/**
 * Returns agents where emailId is in allowedEmails (exact or domain match) but NOT created by this user.
 * Same allowedEmails logic as myagents; excludes workflow.userId = current user.
 */
async function getSharedWithMeAgentsList(emailId: string): Promise<NextResponse> {
  const userRecord = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, emailId))
    .limit(1)

  if (userRecord.length === 0) {
    logger.warn(`User not found for sharedwithme: ${emailId}`)
    return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
  }

  const sharedChats = await fetchSharedWithMeChats(emailId, userRecord[0].id)
  const departmentLabelMap = await getAgentDepartmentLabelMap()
  const agentList = await toAgentListItems(sharedChats, departmentLabelMap, emailId)

  logger.info(
    `agentsList (sharedwithme): returning ${agentList.length} chats for ${emailId} (in allowedEmails, not created by user)`
  )

  return NextResponse.json({ success: true, agentList, count: agentList.length }, { status: 200 })
}

/**
 * Loads deployed chat/app agents from GENERIC_AGENTS_WORKSPACE_ID workspaces and
 * applies show_to_all_users / private / specific_users visibility for emailId.
 *
 * The requesting user's own generic-workspace deployments are excluded here —
 * those belong on the myagents tab for the creator, and only appear on global
 * for everyone else.
 *
 * Access / disabled rules (see resolveGenericAgentAccess):
 * 1. show_to_all + public  → listed, disabled=false
 * 2. show_to_all + private → listed, disabled until email is in allowedEmails
 * 3. specific + public     → listed if email in specific_users; disabled=false when also in allowedEmails
 * 4. specific + private    → listed if email in specific_users; disabled until email is in allowedEmails
 */
async function getGenericWorkspaceAgentsList(
  emailId: string,
  requestingUserId: string,
  departmentValue: string | undefined,
  departmentLabelMap: Map<string, string>
): Promise<AgentListItemWithDisabled[]> {
  const genericWorkspaceIds = getGenericAgentsWorkspaceIds()
  if (genericWorkspaceIds.length === 0) return []

  // Other users' generic agents only — creator's own stay on myagents.
  const genericWhere =
    departmentValue !== undefined
      ? and(
          inArray(workflow.workspaceId, genericWorkspaceIds),
          ne(workflow.userId, requestingUserId),
          eq(chat.department, departmentValue)
        )
      : and(
          inArray(workflow.workspaceId, genericWorkspaceIds),
          ne(workflow.userId, requestingUserId)
        )

  const genericRows = await fetchAgentChats(genericWhere)
  const visibleGenericRows: AgentChatRow[] = []
  const disabledByChatId = new Map<string, boolean>()

  for (const row of genericRows) {
    const access = resolveGenericAgentAccess(row, emailId)
    if (!access) continue
    visibleGenericRows.push(row)
    disabledByChatId.set(row.chatId, access.disabled)
  }

  const genericAgentList = await toAgentListItems(visibleGenericRows, departmentLabelMap, emailId)
  return genericAgentList.map((item) => ({
    ...item,
    disabled: disabledByChatId.get(item.id) ?? false,
  }))
}

/**
 * Merges the existing global/shared agent list with generic-workspace agents.
 * Generic entries win on id conflicts so their `disabled` flag is preserved.
 */
function mergeExistingAgentsWithGenericAgents(
  existingAgents: AgentListItem[],
  genericAgents: AgentListItemWithDisabled[]
): AgentListItemWithDisabled[] {
  const disabledByChatId = new Map(genericAgents.map((item) => [item.id, item.disabled]))
  const merged = mergeAgentListsById(existingAgents, genericAgents)
  return merged.map((item) => ({
    ...item,
    disabled: disabledByChatId.get(item.id) ?? false,
  }))
}

/**
 * True when this chat row lives in a configured generic-agents workspace.
 */
function isGenericWorkspaceChatRow(row: AgentChatRow, genericWorkspaceIds: Set<string>): boolean {
  return Boolean(row.workspaceId && genericWorkspaceIds.has(row.workspaceId))
}

/**
 * Returns global agents (domain-wide allowedEmails) + shared-with-me agents,
 * then merges generic-workspace agents (for other users), sorted by recent usage.
 *
 * Creator's own GENERIC_AGENTS_WORKSPACE_ID deployments are kept off this tab
 * (they are returned from getMyAgentsList instead).
 */
async function getGlobalAgentsList(
  emailId: string,
  departmentValue: string | undefined
): Promise<NextResponse> {
  const userRecord = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, emailId))
    .limit(1)

  if (userRecord.length === 0) {
    logger.warn(`User not found for global: ${emailId}`)
    return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
  }

  const userId = userRecord[0].id
  const genericWorkspaceIds = new Set(getGenericAgentsWorkspaceIds())

  const globalWhereConditions =
    departmentValue !== undefined ? eq(chat.department, departmentValue) : undefined
  const userEmailDomain = `@${emailId.split('@')[1]}`

  const globalChats = await fetchAgentChats(globalWhereConditions)
  const departmentLabelMap = await getAgentDepartmentLabelMap()

  // Drop the viewer's own generic-workspace agents from the domain global bucket
  // so they only appear under myagents for that creator (match via author email).
  const globalAgentList = await toAgentListItems(
    globalChats.filter((row) => {
      if (
        row.authorEmail?.toLowerCase() === emailId.toLowerCase() &&
        isGenericWorkspaceChatRow(row, genericWorkspaceIds)
      ) {
        return false
      }
      return hasAllowedEmailStartingWithAtSymbol(row.allowedEmails, userEmailDomain)
    }),
    departmentLabelMap,
    emailId
  )

  const sharedChats = await fetchSharedWithMeChats(emailId, userId, departmentValue)
  const sharedAgentList = await toAgentListItems(sharedChats, departmentLabelMap, emailId)

  // existingAgents = classic global + shared; genericAgents = other users' generic-workspace list
  const existingAgents = mergeAgentListsById(globalAgentList, sharedAgentList)
  const genericAgents = await getGenericWorkspaceAgentsList(
    emailId,
    userId,
    departmentValue,
    departmentLabelMap
  )
  const mergedAgents = mergeExistingAgentsWithGenericAgents(existingAgents, genericAgents)
  const agentList = await sortAgentListByRecentUsage(mergedAgents, userId)

  logger.info(
    `agentsList (global): returning ${agentList.length} chats for ${emailId} (${globalAgentList.length} global + ${sharedAgentList.length} shared + ${genericAgents.length} generic, deduped)`
  )

  return NextResponse.json({ success: true, agentList, count: agentList.length }, { status: 200 })
}

/**
 * GET /api/chat/agentsList
 *
 * tabName=global:
 *   Classic domain/shared agents, plus GENERIC_AGENTS_WORKSPACE_ID agents for
 *   other users (audience/visibility rules + disabled). The viewer's own
 *   generic-workspace deployments are omitted (they live on myagents).
 *
 * tabName=myagents:
 *   Agents created by the user. Generic-workspace deploys use audience/visibility
 *   (specific_users can hide an agent from the creator); other workspaces still
 *   require allowedEmails membership.
 *
 * tabName=sharedwithme:
 *   Agents where emailId is in allowedEmails but workflow was not created by the user.
 *
 * Optional for global: departmentName — filters global, shared-with-me, and generic agents.
 */
export async function GET(request: NextRequest) {
  const authError = verifyCronAuth(request, 'Schedule execution')
  if (authError) {
    return authError
  }

  try {
    const parsed = await parseRequest(
      chatAgentsListContract,
      request,
      {},
      {
        validationErrorResponse: (error) =>
          NextResponse.json(
            { success: false, error: getValidationErrorMessage(error) },
            { status: 400 }
          ),
      }
    )
    if (!parsed.success) return parsed.response
    const { tabName, emailId, departmentName } = parsed.data.query

    if (tabName === 'myagents') {
      if (!emailId?.trim()) {
        return NextResponse.json(
          { success: false, error: 'emailId is required when tabName=myagents' },
          { status: 400 }
        )
      }
      return await getMyAgentsList(emailId.trim())
    }

    if (tabName === 'sharedwithme') {
      if (!emailId?.trim()) {
        return NextResponse.json(
          { success: false, error: 'emailId is required when tabName=sharedwithme' },
          { status: 400 }
        )
      }
      return await getSharedWithMeAgentsList(emailId.trim())
    }

    if (tabName === 'global') {
      if (!emailId?.trim()) {
        return NextResponse.json(
          { success: false, error: 'emailId is required when tabName=global' },
          { status: 400 }
        )
      }

      const departmentValue = await resolveAgentDepartmentValue(departmentName ?? null)

      return await getGlobalAgentsList(emailId.trim(), departmentValue)
    }

    return NextResponse.json({ success: true, agentList: [], count: 0 }, { status: 200 })
  } catch (error: unknown) {
    logger.error('Error fetching agents list:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}
