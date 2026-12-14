/**
 * Helper functions for subscription-related computations
 * These are pure functions that compute values from subscription data
 */

import {
  hasArenaMaxProductAccess,
  hasArenaTeamProductAccess,
  isArenaStarterProductAccess,
} from '@/lib/billing/arena/access'
import { hasUsableSubscriptionAccess } from '@/lib/billing/subscriptions/utils'
import type { SubscriptionData } from './types'

/**
 * Get subscription status flags from subscription data
 */
function getSubscriptionStatus(subscriptionData: Partial<SubscriptionData> | null | undefined) {
  return {
    isPaid: subscriptionData?.isPaid ?? false,
    isPro: subscriptionData?.isPro ?? false,
    isTeam: subscriptionData?.isTeam ?? false,
    isEnterprise: subscriptionData?.isEnterprise ?? false,
    isOrgScoped: subscriptionData?.isOrgScoped ?? false,
    organizationId: subscriptionData?.organizationId ?? null,
    isFree: !(subscriptionData?.isPaid ?? false),
    plan: subscriptionData?.plan ?? 'free',
    status: subscriptionData?.status ?? null,
    seats: subscriptionData?.seats ?? null,
    metadata: subscriptionData?.metadata ?? null,
  }
}

export function getSubscriptionAccessState(
  subscriptionData: Partial<SubscriptionData> | null | undefined
) {
  const status = getSubscriptionStatus(subscriptionData)
  const billingBlocked = Boolean(subscriptionData?.billingBlocked)
  const hasUsablePaidAccess =
    hasUsableSubscriptionAccess(status.status, billingBlocked) ||
    isArenaStarterProductAccess({
      plan: status.plan,
      status: status.status,
      periodEnd: subscriptionData?.periodEnd ?? null,
      billingBlocked,
    })
  const arenaAccessInput = {
    plan: status.plan,
    status: status.status,
    periodEnd: subscriptionData?.periodEnd ?? null,
    billingBlocked,
    isOrgScoped: status.isOrgScoped,
    hasPaidEntitlement: hasUsableSubscriptionAccess(status.status, billingBlocked),
  }
  const hasUsableTeamAccess = hasArenaTeamProductAccess(arenaAccessInput)
  const hasUsableMaxAccess = hasArenaMaxProductAccess(arenaAccessInput)
  const hasUsableEnterpriseAccess =
    hasUsablePaidAccess && (status.isEnterprise || (status.isTeam && hasUsableMaxAccess))

  return {
    ...status,
    billingBlocked,
    hasUsablePaidAccess,
    hasUsableTeamAccess,
    hasUsableEnterpriseAccess,
    hasUsableMaxAccess,
  }
}
