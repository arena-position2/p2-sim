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
import { useWorkspaceUsageGate } from '@/hooks/queries/workspace-usage'
import { useChatPlanModalStore } from '@/stores/modals/chat-plan/store'

const USAGE_LIMIT_FALLBACK =
  "You've reached your usage limit. Please upgrade your plan to continue."

/**
 * Answers a send the workspace refuses: a plan that does not include Chat, or an allowance
 * that is used up. Render it once per workspace shell; leaving the shell closes it, so a
 * refusal never reopens in the next workspace or organization.
 */
export function ChatPlanModal() {
  const host = useOptionalWorkspaceHostContext()
  const workspaceId = host?.workspace.id
  const isOpen = useChatPlanModalStore((state) => state.workspaceId === workspaceId)
  const close = useChatPlanModalStore((state) => state.close)
  const usageGate = useWorkspaceUsageGate(workspaceId)
  const creditsExceeded = usageGate.data?.isExceeded === true
  const title = creditsExceeded ? 'Usage limit reached' : 'Paid Plan Required'

  useEffect(() => close, [close])

  return (
    <ChipModal open={isOpen} onOpenChange={(open) => !open && close()} srTitle={title} size='sm'>
      <ChatPlanModalContent
        onClose={close}
        title={title}
        creditsExceeded={creditsExceeded}
        message={usageGate.data?.message ?? null}
        paid={host?.ownerBilling.isPaid === true}
      />
    </ChipModal>
  )
}

interface ChatPlanModalContentProps {
  onClose: () => void
  title: string
  creditsExceeded: boolean
  message: string | null
  paid: boolean
}

/** The upgrade action for the refusal this shell is showing. */
function ChatPlanModalContent({
  onClose,
  title,
  creditsExceeded,
  message,
  paid,
}: ChatPlanModalContentProps) {
  const router = useRouter()
  const upgradeInput = creditsExceeded
    ? {
        reason: 'usage_limit' as const,
        action: paid ? ('increase_limit' as const) : ('upgrade_plan' as const),
      }
    : CHAT_PLAN_REQUIRED_UPGRADE
  const { href, opensInNewTab, buttonLabel, canManageBilling, unavailableMessage } =
    usePlanUpgradeLink(upgradeInput)
  const body = creditsExceeded
    ? (message ?? USAGE_LIMIT_FALLBACK)
    : CHAT_PLAN_REQUIRED_UPGRADE.message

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
      <ChipModalHeader onClose={onClose}>{title}</ChipModalHeader>
      <ChipModalBody>
        <ChipModalDescription>
          {body}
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
