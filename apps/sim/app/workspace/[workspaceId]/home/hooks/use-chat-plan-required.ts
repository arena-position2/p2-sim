'use client'

import { useOptionalWorkspaceHostContext } from '@/app/workspace/[workspaceId]/providers/workspace-host-provider'
import { useWorkspaceUsageGate } from '@/hooks/queries/workspace-usage'

/**
 * Whether a send should be held and answered with the Chat plan modal.
 *
 * `features.chat === false` is the plan gate. A loaded usage gate that reports the allowance
 * is used up holds the send too. A gate that is still loading or failed does not; admission
 * still checks usage. A surface without a workspace host is not held here.
 */
export function useChatPlanRequired(): boolean {
  const host = useOptionalWorkspaceHostContext()
  const usageGate = useWorkspaceUsageGate(host?.workspace.id)
  if (host?.features?.chat === false) return true
  return usageGate.data?.isExceeded === true
}
