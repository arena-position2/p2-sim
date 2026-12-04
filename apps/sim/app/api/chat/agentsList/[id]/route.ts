import { db } from '@sim/db'
import { chat, user, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { chatAgentDetailContract } from '@/lib/api/contracts/arena-chat'
import { getValidationErrorMessage, parseRequest } from '@/lib/api/server'
import { verifyCronAuth } from '@/lib/auth/internal'
import { isAdCreativeAgentUrl, withLoggedInEmailOnAdAgentUrl } from '@/lib/chat/ad-agent-redirect'
import { hasAgentEmailAccess } from '@/lib/chat/agent-email-access'
import { getAgentDepartmentLabel } from '@/lib/chat/arena-departments'
import { resolveGenericAgentAccess } from '@/lib/chat/generic-agent-access'
import {
  isVideoBuilderAgentUrl,
  withLoggedInEmailOnVideoAgentUrl,
} from '@/lib/chat/video-agent-redirect'
import { getUniqueBlockNamesByWorkflowId } from '@/lib/chat/workflow-block-names'
import { getBaseUrl } from '@/lib/core/utils/urls'
import { isGenericAgentsWorkspace } from '@/lib/workspaces/is-generic-agents-workspace'

const logger = createLogger('DeployedChatAgentDetailAPI')

/**
 * GET /api/chat/agentsList/[id]
 * Returns a single agent (chat deployment) by id, using the same response shape
 * as one item from GET /api/chat/agentsList. Auth matches the list endpoint.
 * `emailId` is required, except for the video builder app. When the saved redirect
 * host is video-builder-agent.vercel.app and emailId is missing, the agent is still
 * returned and the saved URL is unchanged so Arena can add the logged-in email.
 * When emailId is present, `disabled` matches list behavior. Generic-workspace
 * agents use show_to_all_users / private / specific_users; others use allowedEmails.
 * Chat deployments remain fetchable even when the workflow also has an active
 * schedule or webhook.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authError = verifyCronAuth(request, 'Schedule execution')
  if (authError) {
    return authError
  }

  try {
    const parsed = await parseRequest(
      chatAgentDetailContract,
      request,
      { params },
      {
        validationErrorResponse: (error) =>
          NextResponse.json(
            { success: false, error: getValidationErrorMessage(error) },
            { status: 400 }
          ),
      }
    )
    if (!parsed.success) return parsed.response
    const agentId = parsed.data.params.id.trim()
    const emailId = parsed.data.query.emailId?.trim()

    const rows = await db
      .select({
        chatId: chat.id,
        title: chat.title,
        workflowId: chat.workflowId,
        department: chat.department,
        createdAt: chat.createdAt,
        allowedEmails: chat.allowedEmails,
        specificUsers: chat.specificUsers,
        showToAllUsers: chat.showToAllUsers,
        private: chat.private,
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
      .where(and(eq(chat.id, agentId), eq(chat.isActive, true), isNull(chat.archivedAt)))
      .limit(1)

    if (rows.length === 0) {
      if (!emailId) {
        return NextResponse.json({ success: false, error: 'emailId is required' }, { status: 400 })
      }
      logger.warn(`Agent not found for id: ${agentId}`)
      return NextResponse.json({ success: false, error: 'Agent not found' }, { status: 404 })
    }

    const row = rows[0]
    const appRedirectUrl = row.deploymentType === 'app' && row.redirectUrl ? row.redirectUrl : null
    if (
      !emailId &&
      !isVideoBuilderAgentUrl(appRedirectUrl) &&
      !isAdCreativeAgentUrl(appRedirectUrl)
    ) {
      return NextResponse.json({ success: false, error: 'emailId is required' }, { status: 400 })
    }
    const blockNamesByWorkflowId = await getUniqueBlockNamesByWorkflowId([row.workflowId])

    let disabled = !hasAgentEmailAccess(row.allowedEmails, emailId ?? '')
    if (isGenericAgentsWorkspace(row.workspaceId) && emailId) {
      const access = resolveGenericAgentAccess(row, emailId)
      if (!access) {
        return NextResponse.json({ success: false, error: 'Agent not found' }, { status: 404 })
      }
      disabled = access.disabled
    }

    const agent = {
      id: row.chatId,
      title: row.title,
      author_email: row.authorEmail,
      workflow_id: row.workflowId,
      workflow_name: row.workflowName,
      workspace_id: row.workspaceId,
      department: await getAgentDepartmentLabel(row.department),
      created_at: row.createdAt.toISOString(),
      workflow_description: row.description,
      status: 'published',
      identifier: row.identifier,
      deployment_type: row.deploymentType === 'app' ? 'app' : 'chat',
      redirect_url: appRedirectUrl
        ? withLoggedInEmailOnAdAgentUrl(
            withLoggedInEmailOnVideoAgentUrl(appRedirectUrl, emailId),
            emailId
          )
        : `${getBaseUrl()}/chat/${row.identifier || row.workflowId}?workspaceId=${row.workspaceId}`,
      arena_path: row.arenaPath?.trim() || null,
      block_names: blockNamesByWorkflowId.get(row.workflowId) ?? [],
      disabled,
    }

    return NextResponse.json({ success: true, agent }, { status: 200 })
  } catch (error: unknown) {
    logger.error('Error fetching agent detail:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}
