import type { AgentSpec } from '@/lib/agent-builder/agent-spec'
import { applyAgentBuilderPatch } from '@/lib/agent-builder/apply-patch'
import type { EnsuredSpecWorkflow } from '@/lib/agent-builder/ensure-spec-workflows'
import { collectSpecGraphIssues } from '@/lib/agent-builder/graph-gate'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import {
  BUILD_DISABLED_TOOLS,
  MULTI_WORKFLOW_BUILD_LINES,
  responseAndTerminalInstructionLines,
  specApiContractLines,
} from '@/lib/agent-builder/workflow-build-prompts'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { LocalCopilotCatalogId } from '@/local-copilot/lib/model-catalog'
import type { LocalCopilotConfig, LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

export type PopulateSpecWorkflowParams = {
  specName: string
  workflowId: string
  primaryWorkflowId: string
  userId: string
  workspaceId: string
  userPermission: string
  specJson: string
  specWorkflowInventory: string
  prdContent: string | null
  issues: string[]
  catalogId?: LocalCopilotCatalogId
  config?: LocalCopilotConfig
  onEvent?: (event: LocalCopilotStreamEvent) => void
  restrictWorkflowIds?: string[]
  signal?: AbortSignal
}

/**
 * Populates one spec execute API on its own canvas. Copilot is pinned to that
 * workflowId so edits do not land on the primary agent workflow.
 */
export async function populateSpecWorkflow(params: PopulateSpecWorkflowParams): Promise<void> {
  const patches: Array<{ patchId: string; workflowId: string }> = []
  const prompt = [
    `Populate the Arena workflow for spec API "${params.specName}" (workflowId: ${params.workflowId}).`,
    `The primary workflowId is ${params.primaryWorkflowId}. Edit only workflowId ${params.workflowId}.`,
    params.issues.length > 0
      ? `Graph issues:\n${params.issues.map((issue) => `- ${issue}`).join('\n')}`
      : '',
    'Add every block this spec API needs and wire Start through the correct terminal.',
    `Pass workflowId ${params.workflowId} on every edit_workflow, get_workflow_context, and validate_workflow call.`,
    params.specWorkflowInventory,
    ...specApiContractLines(params.specJson, params.specName),
    `\n--- Agent spec JSON ---\n${params.specJson}`,
    params.prdContent ? `\n--- Agent PRD ---\n${params.prdContent}` : '',
    '\nInstructions:',
    ...responseAndTerminalInstructionLines('populate'),
    ...MULTI_WORKFLOW_BUILD_LINES,
    '- If a graph issue names a Start field that is not on Start, stop reading that field. Do not add it to Start.',
    '- Call validate_workflow once, then stop. Do NOT call run_workflow here.',
  ]
    .filter(Boolean)
    .join('\n')

  for await (const event of runLocalCopilotAgent({
    userId: params.userId,
    workspaceId: params.workspaceId,
    workflowId: params.workflowId,
    message: prompt,
    userPermission: params.userPermission,
    ...(params.catalogId
      ? { catalogId: params.catalogId }
      : { config: params.config ?? getAgentBuilderModelConfig() }),
    disabledTools: ['create_workflow', ...BUILD_DISABLED_TOOLS],
    restrictWorkflowIds: params.restrictWorkflowIds ?? [
      params.primaryWorkflowId,
      params.workflowId,
    ],
    signal: params.signal,
  })) {
    params.onEvent?.(event)
    if (event.type === 'patch_proposed' && event.patchId) {
      patches.push({
        patchId: event.patchId,
        workflowId: event.workflowId || params.workflowId,
      })
    }
  }

  for (const patch of patches) {
    await applyAgentBuilderPatch({
      patchId: patch.patchId,
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId: patch.workflowId,
      allowedWorkflowIds: params.restrictWorkflowIds ?? [
        params.primaryWorkflowId,
        params.workflowId,
      ],
    })
  }
}

/** Populates every extra spec execute API that still fails the graph gate. */
export async function populateExtraSpecWorkflows(params: {
  specWorkflows: EnsuredSpecWorkflow[]
  spec: AgentSpec
  workspaceId: string
  userId: string
  userPermission: string
  primaryWorkflowId: string
  specJson: string
  specWorkflowInventory: string
  prdContent: string | null
  catalogId?: LocalCopilotCatalogId
  config?: LocalCopilotConfig
  onEvent?: (event: LocalCopilotStreamEvent) => void
  sendStep?: (label: string) => void
}): Promise<void> {
  const restrictWorkflowIds = params.specWorkflows.map((workflow) => workflow.workflowId)
  const issues = await collectSpecGraphIssues({
    spec: params.spec,
    workspaceId: params.workspaceId,
    primaryWorkflowId: params.primaryWorkflowId,
    workflowIds: params.specWorkflows.map((workflow) => workflow.workflowId),
  })
  for (const specWorkflow of params.specWorkflows.slice(1)) {
    const workflowIssues = issues
      .filter(
        (item) => item.workflowId === specWorkflow.workflowId || item.name === specWorkflow.specName
      )
      .flatMap((item) => item.issues)
    if (workflowIssues.length === 0) continue
    params.sendStep?.(`Populating spec workflow "${specWorkflow.specName}"...`)
    await populateSpecWorkflow({
      specName: specWorkflow.specName,
      workflowId: specWorkflow.workflowId,
      primaryWorkflowId: params.primaryWorkflowId,
      userId: params.userId,
      workspaceId: params.workspaceId,
      userPermission: params.userPermission,
      specJson: params.specJson,
      specWorkflowInventory: params.specWorkflowInventory,
      prdContent: params.prdContent,
      issues: workflowIssues,
      catalogId: params.catalogId,
      config: params.config,
      onEvent: params.onEvent,
      restrictWorkflowIds,
    })
  }
}
