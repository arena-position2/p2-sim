import { env, getEnv } from '@/lib/core/config/env'
import { parseAdminWorkspaceIds } from '@/lib/workspaces/is-admin-workspace'

/**
 * Arena seam — workspace IDs that enable generic-agents audience/visibility
 * (`NEXT_PUBLIC_GENERIC_AGENTS_WORKSPACE_ID` client + `GENERIC_AGENTS_WORKSPACE_ID` server).
 * Exclusive Arena helper; keep on upstream sync.
 */
export function getGenericAgentsWorkspaceIds(): string[] {
  const publicIds = parseAdminWorkspaceIds(getEnv('NEXT_PUBLIC_GENERIC_AGENTS_WORKSPACE_ID'))
  const serverIds = parseAdminWorkspaceIds(env.GENERIC_AGENTS_WORKSPACE_ID)
  if (publicIds.length === 0) return serverIds
  if (serverIds.length === 0) return publicIds
  return [...new Set([...publicIds, ...serverIds])]
}

/**
 * Arena: true when this workspace shows Audience/Visibility in the deploy modal
 * and uses resolveGenericAgentAccess in agentsList.
 */
export function isGenericAgentsWorkspace(workspaceId: string | null | undefined): boolean {
  if (!workspaceId || typeof workspaceId !== 'string') return false

  const genericWorkspaceIds = getGenericAgentsWorkspaceIds()
  if (genericWorkspaceIds.length === 0) return false

  const normalized = workspaceId.trim()
  if (!normalized) return false

  return genericWorkspaceIds.includes(normalized)
}
