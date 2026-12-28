import type { agentBuilder } from '@sim/db/schema'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'

type AgentBuilderRow = typeof agentBuilder.$inferSelect

/** Wire shape of one Agent Builder record, including every owned workflow. */
export async function serializeAgentBuilderRecord(row: AgentBuilderRow) {
  const workflowIds = Array.isArray(row.workflowIds)
    ? row.workflowIds
    : row.workflowId
      ? [row.workflowId]
      : []
  const ownedIds =
    row.workflowId && !workflowIds.includes(row.workflowId)
      ? [row.workflowId, ...workflowIds]
      : workflowIds
  const workflows = await loadActiveAgentWorkflows(row.workspaceId, ownedIds)

  return {
    id: row.id,
    agentName: row.agentName,
    goals: row.goals,
    status: row.status ?? 'DRAFT',
    currentStage: row.currentStage ?? 'STAGE_1_COMPLETED',
    conversationId: row.conversationId ?? null,
    prdPath: row.prdPath ?? null,
    workflowId: row.workflowId ?? null,
    workflowIds: ownedIds.length > 0 ? ownedIds : null,
    workflows,
    needsWorkflowRepair: row.testCasesResult?.needsWorkflowRepair === true,
    requiredTools: Array.isArray(row.requiredTools) ? row.requiredTools : null,
    deployResult: row.deployResult ?? null,
    uiResult: row.uiResult ?? null,
    staleFromStep: row.staleFromStep ?? null,
    userId: row.userId,
    workspaceId: row.workspaceId,
    createdBy: row.createdBy,
    createdTs: row.createdTs.toISOString(),
  }
}
