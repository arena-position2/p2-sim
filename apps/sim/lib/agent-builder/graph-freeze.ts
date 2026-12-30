import type { AgentSpec } from '@/lib/agent-builder/agent-spec'
import { coerceWorkflowResponseBlocksToEditor } from '@/lib/agent-builder/coerce-response-editor-mode'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { collectSpecGraphIssues, type GraphGateIssue } from '@/lib/agent-builder/graph-gate'
import { stampAgentGraphs } from '@/lib/agent-builder/graph-stamp'
import {
  assignOwnedWorkflowsToSpecApis,
  loadActiveAgentWorkflows,
} from '@/lib/agent-builder/linked-workflows'
import {
  finalizeAgentBuilderWorkflows,
  sanitizeBuiltWorkflow,
} from '@/lib/agent-builder/sanitize-built-workflow'
import {
  alignStartRefsToSpec,
  syncStartInputFormatFromSpec,
} from '@/lib/agent-builder/start-execute-input'

function interiorFallbackFor(workflowName: string): string | null {
  if (workflowName === 'create_thread') return '<buildthread.result.title>'
  return null
}

export async function freezeAgentGraphs(params: {
  spec: AgentSpec
  workspaceId: string
  userId: string
  sessionId?: string
  agentId: string
  primaryWorkflowId: string
  workflowIds: string[]
}): Promise<{ workflowIds: string[]; issues: GraphGateIssue[] }> {
  const initialIds = Array.from(new Set([params.primaryWorkflowId, ...params.workflowIds]))
  const ownedBeforeFinalize = await loadActiveAgentWorkflows(params.workspaceId, initialIds)

  for (const workflow of ownedBeforeFinalize) {
    await sanitizeBuiltWorkflow(workflow.id, {
      pruneReservedStartFields: workflow.id !== params.primaryWorkflowId,
    })
  }

  const finalized = await finalizeAgentBuilderWorkflows({
    primaryWorkflowId: params.primaryWorkflowId,
    workflowIds: initialIds,
  })
  const owned = await loadActiveAgentWorkflows(params.workspaceId, finalized)
  const assigned = assignOwnedWorkflowsToSpecApis(
    params.spec.workflows.map((workflow) => workflow.name),
    owned,
    params.primaryWorkflowId
  )

  for (const workflow of owned) {
    const specName = assigned.find((entry) => entry.workflowId === workflow.id)?.specName
    const specWorkflow = params.spec.workflows.find((entry) => entry.name === specName)
    await fillEmptyOAuthCredentials({
      workflowId: workflow.id,
      workspaceId: params.workspaceId,
      userId: params.userId,
    })
    if (specWorkflow) {
      await syncStartInputFormatFromSpec(workflow.id, specWorkflow.startInputs)
      await alignStartRefsToSpec(
        workflow.id,
        specWorkflow.startInputs,
        interiorFallbackFor(specWorkflow.name)
      )
      await coerceWorkflowResponseBlocksToEditor(workflow.id, specWorkflow.outputSchema)
    } else {
      await coerceWorkflowResponseBlocksToEditor(workflow.id)
    }
  }

  await stampAgentGraphs({
    spec: params.spec,
    workspaceId: params.workspaceId,
    userId: params.userId,
    sessionId: params.sessionId ?? params.userId,
    agentId: params.agentId,
    primaryWorkflowId: params.primaryWorkflowId,
    workflowIds: finalized,
  })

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
