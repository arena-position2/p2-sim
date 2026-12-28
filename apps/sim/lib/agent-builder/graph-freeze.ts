import type { AgentSpec } from '@/lib/agent-builder/agent-spec'
import { coerceWorkflowResponseBlocksToEditor } from '@/lib/agent-builder/coerce-response-editor-mode'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import {
  collectSpecGraphIssues,
  type GraphGateIssue,
} from '@/lib/agent-builder/graph-gate'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import {
  finalizeAgentBuilderWorkflows,
  sanitizeBuiltWorkflow,
} from '@/lib/agent-builder/sanitize-built-workflow'
import { syncStartInputFormatFromSpec } from '@/lib/agent-builder/start-execute-input'

export async function freezeAgentGraphs(params: {
  spec: AgentSpec
  workspaceId: string
  userId: string
  agentId: string
  primaryWorkflowId: string
  workflowIds: string[]
}): Promise<{ workflowIds: string[]; issues: GraphGateIssue[] }> {
  const finalized = await finalizeAgentBuilderWorkflows({
    primaryWorkflowId: params.primaryWorkflowId,
    workflowIds: [params.primaryWorkflowId, ...params.workflowIds],
  })
  const owned = await loadActiveAgentWorkflows(params.workspaceId, finalized)

  for (const workflow of owned) {
    const specWorkflow =
      params.spec.workflows.find(
        (entry) => entry.name.trim().toLowerCase() === workflow.name.trim().toLowerCase()
      ) ?? (workflow.id === params.primaryWorkflowId ? params.spec.workflows[0] : undefined)
    await sanitizeBuiltWorkflow(workflow.id, {
      pruneReservedStartFields: workflow.id !== params.primaryWorkflowId,
    })
    if (specWorkflow) {
      await syncStartInputFormatFromSpec(workflow.id, specWorkflow.startInputs)
    }
    await fillEmptyOAuthCredentials({
      workflowId: workflow.id,
      workspaceId: params.workspaceId,
      userId: params.userId,
    })
    await coerceWorkflowResponseBlocksToEditor(workflow.id)
  }

  await applyHeldInlineToolSecrets({
    agentId: params.agentId,
    workflowIds: new Set(finalized),
  })

  const issues = await collectSpecGraphIssues({
    spec: params.spec,
    workspaceId: params.workspaceId,
    primaryWorkflowId: params.primaryWorkflowId,
    workflowIds: finalized,
  })
  return { workflowIds: finalized, issues }
}
