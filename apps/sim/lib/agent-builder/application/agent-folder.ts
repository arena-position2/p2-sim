import type { Principal } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, folder, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq, inArray, isNull, or } from 'drizzle-orm'
import { renameAgentTable } from '@/lib/agent-builder/application/agent-table'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { deduplicateFolderName } from '@/lib/folders/naming'
import { createFolder, updateFolder } from '@/lib/folders/orchestration'
import { updateWorkflowRecord } from '@/lib/workflows/orchestration/workflow-lifecycle'

const logger = createLogger('AgentBuilderFolder')

/** Name clashes can race another create; retry the suffix pick this many times. */
const MAX_CREATE_ATTEMPTS = 3

/** Sidebar name of a compiled workflow: the agent's name, plus the sub's name for a sub. */
export function agentWorkflowName(
  agentName: string,
  entry: Pick<AgentSpec['workflows'][number], 'role' | 'name'>
): string {
  return entry.role === 'main' ? agentName : `${agentName} - ${entry.name}`
}

interface AgentFolderTarget {
  workspaceId: string
  agentId: string
  userId: string
}

async function activeWorkflowFolderId(
  workspaceId: string,
  folderId: string | null
): Promise<string | null> {
  if (!folderId) return null
  const [row] = await db
    .select({ id: folder.id })
    .from(folder)
    .where(
      and(
        eq(folder.id, folderId),
        eq(folder.workspaceId, workspaceId),
        eq(folder.resourceType, 'workflow'),
        isNull(folder.deletedAt)
      )
    )
    .limit(1)
  return row?.id ?? null
}

async function createRootFolder(params: AgentFolderTarget & { name: string }): Promise<string> {
  for (let attempt = 1; attempt <= MAX_CREATE_ATTEMPTS; attempt++) {
    const name = await deduplicateFolderName(db, params.workspaceId, null, params.name, 'workflow')
    const created = await createFolder({
      resourceType: 'workflow',
      userId: params.userId,
      workspaceId: params.workspaceId,
      name,
      parentId: null,
    })
    if (created.success && created.folder) return created.folder.id
    if (created.errorCode !== 'conflict') {
      throw new OrchestrationError(
        created.errorCode ?? 'internal',
        created.error ?? 'Failed to create the agent folder'
      )
    }
  }
  throw new OrchestrationError('conflict', 'Could not pick a free name for the agent folder')
}

/**
 * Returns the agent's sidebar folder, creating it at the workspace root when the agent has
 * none or the user deleted it. `recreated` is true when the saved folder was gone, so the caller
 * knows the agent's workflows left with it.
 */
export async function ensureAgentFolder(
  params: AgentFolderTarget
): Promise<{ folderId: string; recreated: boolean }> {
  const [agent] = await db
    .select({ agentName: agentBuilder.agentName, workflowFolderId: agentBuilder.workflowFolderId })
    .from(agentBuilder)
    .where(
      and(
        eq(agentBuilder.id, params.agentId),
        eq(agentBuilder.workspaceId, params.workspaceId),
        isNull(agentBuilder.deletedAt)
      )
    )
    .limit(1)
  if (!agent) throw new OrchestrationError('not_found', 'Agent not found')

  const existing = await activeWorkflowFolderId(params.workspaceId, agent.workflowFolderId)
  if (existing) return { folderId: existing, recreated: false }

  const folderId = await createRootFolder({ ...params, name: agent.agentName })
  const staleFolderId = agent.workflowFolderId
  const [claimed] = await db
    .update(agentBuilder)
    .set({ workflowFolderId: folderId })
    .where(
      and(
        eq(agentBuilder.id, params.agentId),
        eq(agentBuilder.workspaceId, params.workspaceId),
        staleFolderId
          ? or(
              isNull(agentBuilder.workflowFolderId),
              eq(agentBuilder.workflowFolderId, staleFolderId)
            )
          : isNull(agentBuilder.workflowFolderId)
      )
    )
    .returning({ id: agentBuilder.id })
  if (!claimed) {
    throw new OrchestrationError(
      'conflict',
      'Another build created the agent folder at the same time. Try again.'
    )
  }

  logger.info('Created agent workflow folder', {
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    folderId,
    recreated: Boolean(staleFolderId),
  })
  return { folderId, recreated: Boolean(staleFolderId) }
}

/**
 * Renames the agent's folder to follow the agent. A name another root folder already holds gets
 * a numeric suffix. A missing folder is left for the next compile to recreate.
 */
async function renameAgentFolder(params: AgentFolderTarget & { name: string }) {
  const [agent] = await db
    .select({ workflowFolderId: agentBuilder.workflowFolderId })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  const folderId = await activeWorkflowFolderId(params.workspaceId, agent?.workflowFolderId ?? null)
  if (!folderId) return
  const [current] = await db
    .select({ name: folder.name })
    .from(folder)
    .where(eq(folder.id, folderId))
    .limit(1)
  if (current?.name === params.name.trim()) return

  const name = await deduplicateFolderName(db, params.workspaceId, null, params.name, 'workflow')
  const renamed = await updateFolder({
    resourceType: 'workflow',
    folderId,
    workspaceId: params.workspaceId,
    userId: params.userId,
    name,
  })
  if (!renamed.success) {
    logger.warn('Could not rename the agent folder', {
      agentId: params.agentId,
      folderId,
      error: renamed.error,
    })
  }
}

/** Renames the agent's compiled workflows. A rename that would clash is skipped and logged. */
async function renameAgentWorkflows(params: AgentFolderTarget & { name: string; spec: AgentSpec }) {
  const [agent] = await db
    .select({ specWorkflowIds: agentBuilder.specWorkflowIds })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  const idsBySpec = agent?.specWorkflowIds ?? {}
  const ids = Object.values(idsBySpec)
  if (ids.length === 0) return

  const rows = await db
    .select({ id: workflow.id, name: workflow.name, folderId: workflow.folderId })
    .from(workflow)
    .where(
      and(
        inArray(workflow.id, ids),
        eq(workflow.workspaceId, params.workspaceId),
        isNull(workflow.archivedAt)
      )
    )
  const byId = new Map(rows.map((row) => [row.id, row]))

  for (const entry of params.spec.workflows) {
    const workflowId = idsBySpec[entry.id]
    const current = workflowId ? byId.get(workflowId) : undefined
    if (!workflowId || !current) continue
    const name = agentWorkflowName(params.name.trim(), entry)
    if (current.name === name) continue
    const renamed = await updateWorkflowRecord({
      workflowId,
      userId: params.userId,
      workspaceId: params.workspaceId,
      currentName: current.name,
      currentFolderId: current.folderId,
      name,
    })
    if (!renamed.success) {
      logger.warn('Could not rename an agent workflow', {
        agentId: params.agentId,
        workflowId,
        error: renamed.error,
      })
    }
  }
}

/** Renames the agent's folder and, when it has a spec, its compiled workflows to `name`. */
export async function renameAgentArtifacts(
  params: AgentFolderTarget & { principal: Principal; name: string; spec: AgentSpec | null }
) {
  await renameAgentFolder(params)
  if (params.spec) await renameAgentWorkflows({ ...params, spec: params.spec })
  if (params.spec?.class === 'records') {
    await renameAgentTable({
      principal: params.principal,
      workspaceId: params.workspaceId,
      agentId: params.agentId,
      nextName: params.name,
    })
  }
}
