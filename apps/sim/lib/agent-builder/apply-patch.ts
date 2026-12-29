import { db } from '@sim/db'
import { localCopilotPatches, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import type { WorkflowState } from '@sim/workflow-types/workflow'
import { eq } from 'drizzle-orm'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { applyWorkflowPatch } from '@/local-copilot/lib/patches/apply'

const logger = createLogger('AgentBuilderApplyPatch')

/** Applies a Local Copilot patch onto the workflow that patch belongs to. */
export async function applyAgentBuilderPatch(params: {
  patchId: string
  userId: string
  workspaceId: string
  workflowId: string
  allowedWorkflowIds?: string[]
}): Promise<void> {
  const [patchRow] = await db
    .select({ workflowId: localCopilotPatches.workflowId })
    .from(localCopilotPatches)
    .where(eq(localCopilotPatches.id, params.patchId))
    .limit(1)

  const workflowId = patchRow?.workflowId ?? params.workflowId
  if (params.allowedWorkflowIds && !params.allowedWorkflowIds.includes(workflowId)) {
    logger.warn('Skipped an Agent Builder patch for a workflow this agent does not own', {
      patchId: params.patchId,
      workflowId,
    })
    return
  }
  const currentState = await loadWorkflowFromNormalizedTables(workflowId)
  if (!currentState) return

  const [workflowMeta] = await db
    .select({ variables: workflow.variables })
    .from(workflow)
    .where(eq(workflow.id, workflowId))
    .limit(1)

  const workflowState: WorkflowState = {
    blocks: currentState.blocks,
    edges: currentState.edges,
    loops: currentState.loops,
    parallels: currentState.parallels,
    variables: (workflowMeta?.variables ?? {}) as WorkflowState['variables'],
  }

  const result = await applyWorkflowPatch({
    patchId: params.patchId,
    userId: params.userId,
    workflowId,
    workspaceId: params.workspaceId,
    currentState: workflowState,
  })

  logger.info('Auto-applied copilot patch for agent builder workflow', {
    patchId: params.patchId,
    workflowId,
    success: result.success,
    errors: result.errors,
  })
}
