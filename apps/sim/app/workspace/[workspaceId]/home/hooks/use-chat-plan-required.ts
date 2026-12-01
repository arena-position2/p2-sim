'use client'

import { useOptionalWorkspaceHostContext } from '@/app/workspace/[workspaceId]/providers/workspace-host-provider'

/**
 * Whether a send should be held and answered with the Chat plan modal.
 *
 * `features.chat === false` is the plan gate. A used-up allowance does not hold the send:
 * the request goes out, and the API's refusal is what the chat shows. A surface without a
 * workspace host is not held here.
 */
export function useChatPlanRequired(): boolean {
  const host = useOptionalWorkspaceHostContext()
  return host?.features?.chat === false
}
