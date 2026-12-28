import { checkWorkspaceAccess } from '@/lib/workspaces/permissions/utils'

/**
 * Workspace role for a builder route. `read` may view. `write` is required to
 * create, edit, chat, save tools, or save a screen.
 */
export async function agentBuilderAccess(
  userId: string,
  workspaceId: string,
  minimum: 'read' | 'write'
): Promise<boolean> {
  const access = await checkWorkspaceAccess(workspaceId, userId)
  if (!access.hasAccess) return false
  if (minimum === 'read') return true
  return access.canWrite || access.canAdmin
}
