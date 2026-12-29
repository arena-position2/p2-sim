import { db } from '@sim/db'
import { workflow } from '@sim/db/schema'
import { and, eq, inArray, isNull } from 'drizzle-orm'

/**
 * Loads the active workflows an agent build owns, keeping the order given. Ids that were
 * archived, deleted, or moved out of the workspace are dropped, so a stale id never gets
 * deployed or saved again.
 */
export async function loadActiveAgentWorkflows(
  workspaceId: string,
  workflowIds: string[]
): Promise<Array<{ id: string; name: string }>> {
  const uniqueIds = Array.from(new Set(workflowIds))
  if (uniqueIds.length === 0) return []

  const rows = await db
    .select({ id: workflow.id, name: workflow.name })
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

/** Active workspace workflow with this exact name, if one exists. */
export async function loadActiveWorkflowByName(
  workspaceId: string,
  name: string
): Promise<{ id: string; name: string } | null> {
  const trimmed = name.trim()
  if (!trimmed) return null
  const [row] = await db
    .select({ id: workflow.id, name: workflow.name })
    .from(workflow)
    .where(
      and(
        eq(workflow.workspaceId, workspaceId),
        eq(workflow.name, trimmed),
        isNull(workflow.archivedAt)
      )
    )
    .limit(1)
  return row ?? null
}
