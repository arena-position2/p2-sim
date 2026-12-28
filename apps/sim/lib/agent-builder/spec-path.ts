import { isFeatureEnabled } from '@/lib/core/config/feature-flags'

/**
 * An agent stays on the path it started on. A stored spec keeps the spec path
 * even after the flag is turned off. A PRD with no spec stays on the markdown
 * path even after the flag is turned on. The flag decides only for an agent
 * that has neither.
 */
export async function agentUsesSpecPath(params: {
  spec: unknown
  prdPath: string | null
  workspaceId: string
  userId: string
}): Promise<boolean> {
  if (params.spec !== null && params.spec !== undefined) return true
  if (params.prdPath) return false
  return isFeatureEnabled('agent-builder-spec', {
    workspaceId: params.workspaceId,
    userId: params.userId,
  })
}
