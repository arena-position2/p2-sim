import type { AgentSpec } from '@/lib/agent-builder/agent-spec'
import {
  loadActiveAgentWorkflows,
  loadActiveWorkflowByName,
} from '@/lib/agent-builder/linked-workflows'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'

export type EnsuredSpecWorkflow = {
  specName: string
  workflowId: string
  workspaceName: string
}

function namesMatch(left: string, right: string): boolean {
  return left.trim().toLowerCase() === right.trim().toLowerCase()
}

async function createNamedWorkflow(params: {
  userId: string
  workspaceId: string
  name: string
}): Promise<{ id: string; name: string }> {
  const created = await performCreateWorkflow({
    userId: params.userId,
    workspaceId: params.workspaceId,
    name: params.name,
    description: `Agent Builder execute API ${params.name}`,
    deduplicate: false,
  })
  if (created.success && created.workflow) {
    return { id: created.workflow.id, name: created.workflow.name }
  }

  throw new Error(created.error ?? `Could not create the spec workflow "${params.name}".`)
}

async function reuseLeftoverSpecWorkflow(params: {
  workspaceId: string
  name: string
  claimed: Set<string>
  existingWorkflowIds: string[]
}): Promise<{ id: string; name: string } | null> {
  const leftover = await loadActiveWorkflowByName(params.workspaceId, params.name)
  if (!leftover || params.claimed.has(leftover.id)) return null
  if (params.existingWorkflowIds.includes(leftover.id)) return leftover
  return null
}

/**
 * Makes sure every spec execute API has an owned workflow before Copilot populates graphs.
 * The primary canvas stands in for the first spec workflow even when its workspace name is the agent name.
 */
export async function ensureSpecWorkflows(params: {
  spec: AgentSpec
  workspaceId: string
  userId: string
  primaryWorkflowId: string
  existingWorkflowIds: string[]
}): Promise<EnsuredSpecWorkflow[]> {
  const owned = await loadActiveAgentWorkflows(params.workspaceId, [
    params.primaryWorkflowId,
    ...params.existingWorkflowIds,
  ])
  const primary = owned.find((workflow) => workflow.id === params.primaryWorkflowId)
  if (!primary) {
    throw new Error('The primary Agent Builder workflow is missing.')
  }

  const ensured: EnsuredSpecWorkflow[] = []
  const claimed = new Set<string>([primary.id])

  for (const [index, specWorkflow] of params.spec.workflows.entries()) {
    if (index === 0) {
      ensured.push({
        specName: specWorkflow.name,
        workflowId: primary.id,
        workspaceName: primary.name,
      })
      continue
    }

    const ownedMatch = owned.find(
      (workflow) => !claimed.has(workflow.id) && namesMatch(workflow.name, specWorkflow.name)
    )
    if (ownedMatch) {
      claimed.add(ownedMatch.id)
      ensured.push({
        specName: specWorkflow.name,
        workflowId: ownedMatch.id,
        workspaceName: ownedMatch.name,
      })
      continue
    }

    const leftover = await reuseLeftoverSpecWorkflow({
      workspaceId: params.workspaceId,
      name: specWorkflow.name,
      claimed,
      existingWorkflowIds: params.existingWorkflowIds,
    })
    const created =
      leftover ??
      (await createNamedWorkflow({
        userId: params.userId,
        workspaceId: params.workspaceId,
        name: specWorkflow.name,
      }))
    claimed.add(created.id)
    ensured.push({
      specName: specWorkflow.name,
      workflowId: created.id,
      workspaceName: created.name,
    })
  }

  return ensured
}

export function specWorkflowInventoryLines(workflows: EnsuredSpecWorkflow[]): string[] {
  if (workflows.length === 0) return []
  return [
    '\n--- Spec execute APIs (populate every listed workflow) ---',
    ...workflows.map((workflow, index) =>
      index === 0
        ? `- ${workflow.specName}: primary workflowId ${workflow.workflowId}. Build only this spec API on the primary canvas.`
        : `- ${workflow.specName}: workflowId ${workflow.workflowId}. Populate this canvas. Do not add ${workflow.specName} blocks to the primary workflow.`
    ),
    '- Each listed name is its own execute API. A different Start contract or terminal needs its own workflow.',
  ]
}
