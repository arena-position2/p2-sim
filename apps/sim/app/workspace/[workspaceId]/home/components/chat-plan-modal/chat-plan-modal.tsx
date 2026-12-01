'use client'

import { useEffect } from 'react'
import {
  ChipModal,
  ChipModalBody,
  ChipModalDescription,
  ChipModalFooter,
  ChipModalHeader,
} from '@sim/emcn'
import { useRouter } from 'next/navigation'
import { CHAT_PLAN_REQUIRED_UPGRADE } from '@/lib/billing/chat-plan'
import { rememberSettingsReturnUrl } from '@/lib/navigation/settings-return'
import { usePlanUpgradeLink } from '@/app/workspace/[workspaceId]/home/hooks/use-plan-upgrade-link'
import { useOptionalWorkspaceHostContext } from '@/app/workspace/[workspaceId]/providers/workspace-host-provider'
import { useChatPlanModalStore } from '@/stores/modals/chat-plan/store'

const TITLE = 'Paid Plan Required'

/**
 * Answers a send the workspace refuses because the plan does not include Chat.
 * A used-up allowance is not answered here: that send goes to the API, and the
 * chat shows whatever refusal comes back. Render it once per workspace shell;
 * leaving the shell closes it, so a refusal never reopens in the next workspace
 * or organization.
 */
export function ChatPlanModal() {
  const host = useOptionalWorkspaceHostContext()
  const workspaceId = host?.workspace.id
  const isOpen = useChatPlanModalStore((state) => state.workspaceId === workspaceId)
  const close = useChatPlanModalStore((state) => state.close)

  useEffect(() => close, [close])

  return (
    <ChipModal open={isOpen} onOpenChange={(open) => !open && close()} srTitle={TITLE} size='sm'>
      <ChatPlanModalContent onClose={close} />
    </ChipModal>
  )
}

/** The upgrade action for a plan that does not include Chat. */
function ChatPlanModalContent({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const { href, opensInNewTab, buttonLabel, canManageBilling, unavailableMessage } =
    usePlanUpgradeLink(CHAT_PLAN_REQUIRED_UPGRADE)

  const upgrade = () => {
    onClose()
    if (opensInNewTab) {
      window.open(href, '_blank', 'noopener,noreferrer')
      return
    }
    rememberSettingsReturnUrl(href)
    router.push(href)
  }

  return (
    <>
      <ChipModalHeader onClose={onClose}>{TITLE}</ChipModalHeader>
      <ChipModalBody>
        <ChipModalDescription>
          {CHAT_PLAN_REQUIRED_UPGRADE.message}
          {!canManageBilling && ` ${unavailableMessage}`}
        </ChipModalDescription>
      </ChipModalBody>
      {canManageBilling ? (
        <ChipModalFooter
          onCancel={onClose}
          primaryAction={{ label: buttonLabel, onClick: upgrade }}
        />
      ) : (
        <ChipModalFooter onCancel={onClose} cancelLabel='Close' defaultAction='dismiss' />
      )}
    </>
  )
}
