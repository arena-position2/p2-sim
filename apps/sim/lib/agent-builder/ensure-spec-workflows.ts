import type { AgentSpec } from '@/lib/agent-builder/agent-spec'
import {
  assignOwnedWorkflowsToSpecApis,
  loadActiveAgentWorkflows,
} from '@/lib/agent-builder/linked-workflows'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'

export type EnsuredSpecWorkflow = {
  specName: string
  workflowId: string
  workspaceName: string
}

async function createOwnedWorkflow(params: {
  userId: string
  workspaceId: string
  name: string
}): Promise<{ id: string; name: string }> {
  const created = await performCreateWorkflow({
    userId: params.userId,
    workspaceId: params.workspaceId,
    name: params.name,
    description: `Agent Builder execute API ${params.name}`,
    deduplicate: true,
  })
  if (created.success && created.workflow) {
    return { id: created.workflow.id, name: created.workflow.name }
  }

  throw new Error(created.error ?? `Could not create the spec workflow "${params.name}".`)
}

/**
 * Makes sure every spec execute API has a workflow owned by this agent.
 * Coming back reuses the workflows this agent already built. A PRD that names
 * a new execute API creates a new workflow for that API only.
 */
export async function ensureSpecWorkflows(params: {
  spec: AgentSpec
  workspaceId: string
  userId: string
  primaryWorkflowId: string
  existingWorkflowIds: string[]
  onOwnedIds?: (workflowIds: string[]) => Promise<void>
}): Promise<EnsuredSpecWorkflow[]> {
  const owned = await loadActiveAgentWorkflows(params.workspaceId, [
    params.primaryWorkflowId,
    ...params.existingWorkflowIds,
  ])
  const primary = owned.find((workflow) => workflow.id === params.primaryWorkflowId)
  if (!primary) {
    throw new Error('The primary Agent Builder workflow is missing.')
  }

  const assigned = assignOwnedWorkflowsToSpecApis(
    params.spec.workflows.map((workflow) => workflow.name),
    owned,
    primary.id
  )
  const ensured: EnsuredSpecWorkflow[] = []
  const claimed = new Set<string>()

  const persist = async (workflowIds: string[]) => {
    if (!params.onOwnedIds) return
    await params.onOwnedIds(workflowIds)
  }

  const persistInProgress = async () => {
    const ensuredIds = ensured.map((workflow) => workflow.workflowId)
    await persist(
      Array.from(
        new Set([
          ...ensuredIds,
          ...params.existingWorkflowIds.filter((id) => !ensuredIds.includes(id)),
        ])
      )
    )
  }

  for (const [index, specWorkflow] of params.spec.workflows.entries()) {
    if (index === 0) {
      claimed.add(primary.id)
      ensured.push({
        specName: specWorkflow.name,
        workflowId: primary.id,
        workspaceName: primary.name,
      })
      await persistInProgress()
      continue
    }

    const ownedMatch = assigned.find(
      (entry) => entry.specName === specWorkflow.name && !claimed.has(entry.workflowId)
    )
    if (ownedMatch) {
      claimed.add(ownedMatch.workflowId)
      ensured.push(ownedMatch)
      await persistInProgress()
      continue
    }

    const created = await createOwnedWorkflow({
      userId: params.userId,
      workspaceId: params.workspaceId,
      name: specWorkflow.name,
    })
    claimed.add(created.id)
    ensured.push({
      specName: specWorkflow.name,
      workflowId: created.id,
      workspaceName: created.name,
    })
    await persistInProgress()
  }

  await persist(ensured.map((workflow) => workflow.workflowId))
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
