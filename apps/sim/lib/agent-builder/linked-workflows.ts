import { db } from '@sim/db'
import { workflow } from '@sim/db/schema'
import { and, eq, inArray, isNull } from 'drizzle-orm'

export type OwnedAgentWorkflow = {
  id: string
  name: string
  description?: string | null
}

const SPEC_WORKFLOW_DESCRIPTION_PREFIX = 'Agent Builder execute API '

type SpecOwnedWorkflow = {
  specName: string
  workflowId: string
  workspaceName: string
}

function normalizeWorkflowName(name: string): string {
  return name.trim().toLowerCase()
}

/** True when a workspace name is the spec API name or that name plus a folder suffix. */
function workspaceNameMatchesSpecApi(workspaceName: string, specName: string): boolean {
  const workspace = normalizeWorkflowName(workspaceName)
  const spec = normalizeWorkflowName(specName)
  if (!workspace || !spec) return false
  if (workspace === spec) return true
  if (!workspace.startsWith(`${spec} (`)) return false
  const suffix = workspace.slice(spec.length + 2)
  if (!suffix.endsWith(')')) return false
  const digits = suffix.slice(0, -1)
  return digits.length > 0 && [...digits].every((char) => char >= '0' && char <= '9')
}

function ownedWorkflowMatchesSpecApi(workflow: OwnedAgentWorkflow, specName: string): boolean {
  const description = workflow.description?.trim() ?? ''
  if (
    description.toLowerCase() === `${SPEC_WORKFLOW_DESCRIPTION_PREFIX}${specName}`.toLowerCase()
  ) {
    return true
  }
  return workspaceNameMatchesSpecApi(workflow.name, specName)
}

/**
 * Maps this agent's owned workflows onto spec execute APIs.
 * The primary canvas is always the first spec API. Extra APIs reuse only
 * workflows this agent already built. A spec API with no owned match stays
 * unassigned so the builder can create a new workflow for it.
 */
export function assignOwnedWorkflowsToSpecApis(
  specNames: string[],
  owned: OwnedAgentWorkflow[],
  primaryWorkflowId: string
): SpecOwnedWorkflow[] {
  const claimed = new Set<string>()
  const assigned: SpecOwnedWorkflow[] = []
  const primary = owned.find((workflow) => workflow.id === primaryWorkflowId)
  const firstSpecName = specNames[0]
  if (primary && firstSpecName) {
    claimed.add(primary.id)
    assigned.push({
      specName: firstSpecName,
      workflowId: primary.id,
      workspaceName: primary.name,
    })
  }

  for (const specName of specNames.slice(1)) {
    const match = owned.find(
      (workflow) => !claimed.has(workflow.id) && ownedWorkflowMatchesSpecApi(workflow, specName)
    )
    if (!match) continue
    claimed.add(match.id)
    assigned.push({
      specName,
      workflowId: match.id,
      workspaceName: match.name,
    })
  }

  return assigned
}

/**
 * Loads the active workflows an agent build owns, keeping the order given. Ids that were
 * archived, deleted, or moved out of the workspace are dropped, so a stale id never gets
 * deployed or saved again.
 */
export async function loadActiveAgentWorkflows(
  workspaceId: string,
  workflowIds: string[]
): Promise<OwnedAgentWorkflow[]> {
  const uniqueIds = Array.from(new Set(workflowIds))
  if (uniqueIds.length === 0) return []

  const rows = await db
    .select({ id: workflow.id, name: workflow.name, description: workflow.description })
    .from(workflow)
    .where(
      and(
        eq(workflow.workspaceId, workspaceId),
        inArray(workflow.id, uniqueIds),
        isNull(workflow.archivedAt)
      )
    )

  const rowsById = new Map(rows.map((row) => [row.id, row]))
  return uniqueIds.flatMap((id) => {
    const row = rowsById.get(id)
    return row ? [row] : []
  })
}
