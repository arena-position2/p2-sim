import { env, getEnv } from '@/lib/core/config/env'
import { parseAdminWorkspaceIds } from '@/lib/workspaces/is-admin-workspace'

/**
 * Workspace IDs from `NEXT_PUBLIC_GENERIC_AGENTS_WORKSPACE_ID` (client UI)
 * and/or `GENERIC_AGENTS_WORKSPACE_ID` (server).
 */
export function getGenericAgentsWorkspaceIds(): string[] {
  const publicIds = parseAdminWorkspaceIds(getEnv('NEXT_PUBLIC_GENERIC_AGENTS_WORKSPACE_ID'))
  const serverIds = parseAdminWorkspaceIds(env.GENERIC_AGENTS_WORKSPACE_ID)
  if (publicIds.length === 0) return serverIds
  if (serverIds.length === 0) return publicIds
  return [...new Set([...publicIds, ...serverIds])]
}

/**
 * Returns whether the workspace uses the generic-agents deploy audience/visibility UI.
 */
export function isGenericAgentsWorkspace(workspaceId: string | null | undefined): boolean {
  if (!workspaceId || typeof workspaceId !== 'string') return false

  const genericWorkspaceIds = getGenericAgentsWorkspaceIds()
  if (genericWorkspaceIds.length === 0) return false

  const normalized = workspaceId.trim()
  if (!normalized) return false

  return genericWorkspaceIds.includes(normalized)
}
