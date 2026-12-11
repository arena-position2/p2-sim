import type { OrganizationSubscriptionPresentationState } from '@/lib/billing/arena/billing-presenter'
import { getBaseUrl } from '@/lib/core/utils/urls'

export type CreditsBannerReason = 'none' | 'credits_exhausted' | 'starter_expired' | 'plan_lapsed'

export interface CreditsBannerAction {
  label: string
  href: string
}

export interface CreditsBannerPresentation {
  showBanner: boolean
  reason: CreditsBannerReason
  message: string | null
  action: CreditsBannerAction | null
}

/**
 * Picks the org shared workspace for a Billing deep link.
 * Callers must pass non-personal, non-archived rows already sorted oldest-first.
 * When several match, prefer a name that contains the organization name.
 */
export function pickOrgBillingWorkspaceId(
  workspaces: ReadonlyArray<{ id: string; name: string }>,
  organizationName: string
): string | null {
  if (workspaces.length === 0) return null
  if (workspaces.length === 1) return workspaces[0].id

  const needle = organizationName.trim().toLowerCase()
  if (needle.length > 0) {
    const named = workspaces.find((workspace) => workspace.name.toLowerCase().includes(needle))
    if (named) return named.id
  }

  return workspaces[0].id
}

/**
 * Classifies the Arena Agent Stack banner. Starter / paid plan end beats
 * a zero usage limit that soft-expiry also produces.
 */
export function classifyCreditsBannerReason(params: {
  subscriptionState: OrganizationSubscriptionPresentationState
  usageExceeded: boolean
}): CreditsBannerReason {
  if (params.subscriptionState === 'starter_expired') return 'starter_expired'
  if (params.subscriptionState === 'lapsed') return 'plan_lapsed'
  if (params.usageExceeded) return 'credits_exhausted'
  return 'none'
}

export function buildArenaBillingHref(workspaceId: string): string {
  return `${getBaseUrl()}/workspace/${workspaceId}/settings/arena-billing`
}

/**
 * Builds viewer-facing copy and optional Billing CTA for the credits banner.
 */
export function buildCreditsBannerPresentation(params: {
  reason: CreditsBannerReason
  canManageBilling: boolean
  billingHref: string | null
}): CreditsBannerPresentation {
  const { reason, canManageBilling, billingHref } = params
  if (reason === 'none') {
    return { showBanner: false, reason, message: null, action: null }
  }

  const message = bannerMessage(reason, canManageBilling)
  const action =
    canManageBilling && billingHref ? { label: 'Go to Billing', href: billingHref } : null

  return { showBanner: true, reason, message, action }
}

function bannerMessage(reason: Exclude<CreditsBannerReason, 'none'>, canManageBilling: boolean) {
  if (reason === 'credits_exhausted') {
    return canManageBilling
      ? 'Your credits have expired. Agents are paused until you add more credits.'
      : 'Your credits have expired. Please contact your admin to add more credits.'
  }

  if (reason === 'starter_expired') {
    return canManageBilling
      ? 'Your Starter plan has ended. Agents are paused until you upgrade.'
      : 'Your Starter plan has ended. Please contact your admin to upgrade.'
  }

  return canManageBilling
    ? 'Your plan has ended. Agents are paused until you upgrade.'
    : 'Your plan has ended. Please contact your admin to upgrade.'
}
