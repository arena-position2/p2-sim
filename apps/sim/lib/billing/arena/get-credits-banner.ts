import { db } from '@sim/db'
import {
  member,
  organization,
  subscription as subscriptionTable,
  user,
  workspace,
} from '@sim/db/schema'
import { isOrgAdminRole } from '@sim/platform-authz/workspace'
import { normalizeEmail } from '@sim/utils/string'
import { and, asc, desc, eq, isNull, or } from 'drizzle-orm'
import type { ArenaCreditsBannerResponse } from '@/lib/api/contracts/arena-credits-banner'
import { presentOrganizationSubscription } from '@/lib/billing/arena/billing-presenter'
import {
  buildArenaBillingHref,
  buildCreditsBannerPresentation,
  classifyCreditsBannerReason,
  pickOrgBillingWorkspaceId,
} from '@/lib/billing/arena/credits-banner'
import { isArenaBilling } from '@/lib/billing/arena/env'
import { checkUsageStatus } from '@/lib/billing/calculations/usage-monitor'
import { getOrganizationSubscription } from '@/lib/billing/core/billing'
import type { UsageLimitSubscription } from '@/lib/billing/core/usage'
import { isBillingEnabled } from '@/lib/core/config/env-flags'

const emptyBanner = (): ArenaCreditsBannerResponse => ({
  showBanner: false,
  reason: 'none',
  message: null,
  canManageBilling: false,
  action: null,
  workspaceId: null,
  organizationId: null,
})

/**
 * Resolves the Arena Agent Stack credits / plan banner for a user email.
 * Soft-fails to a hidden banner when the email or org membership is missing.
 */
export async function getArenaCreditsBanner(emailId: string): Promise<ArenaCreditsBannerResponse> {
  if (!isBillingEnabled || !isArenaBilling()) {
    return emptyBanner()
  }

  const normalizedEmail = normalizeEmail(emailId)
  const [userRow] = await db
    .select({ id: user.id })
    .from(user)
    .where(or(eq(user.email, normalizedEmail), eq(user.normalizedEmail, normalizedEmail)))
    .limit(1)

  if (!userRow) {
    return emptyBanner()
  }

  const [membership] = await db
    .select({
      organizationId: member.organizationId,
      role: member.role,
    })
    .from(member)
    .where(eq(member.userId, userRow.id))
    .limit(1)

  if (!membership) {
    return emptyBanner()
  }

  const { organizationId } = membership
  const canManageBilling = isOrgAdminRole(membership.role)

  const [orgRow] = await db
    .select({ id: organization.id, name: organization.name })
    .from(organization)
    .where(eq(organization.id, organizationId))
    .limit(1)

  if (!orgRow) {
    return emptyBanner()
  }

  const [entitledSubscription, latestSubscriptionRows, sharedWorkspaces] = await Promise.all([
    getOrganizationSubscription(organizationId, { executor: db, onError: 'return-null' }),
    db
      .select({
        plan: subscriptionTable.plan,
        status: subscriptionTable.status,
      })
      .from(subscriptionTable)
      .where(eq(subscriptionTable.referenceId, organizationId))
      .orderBy(desc(subscriptionTable.periodStart), desc(subscriptionTable.id))
      .limit(1),
    db
      .select({ id: workspace.id, name: workspace.name })
      .from(workspace)
      .where(
        and(
          eq(workspace.organizationId, organizationId),
          eq(workspace.isPersonal, false),
          isNull(workspace.archivedAt)
        )
      )
      .orderBy(asc(workspace.createdAt), asc(workspace.id)),
  ])

  const latestSubscription = latestSubscriptionRows[0] ?? null
  const { subscriptionState } = presentOrganizationSubscription({
    entitledSubscription: entitledSubscription
      ? { plan: entitledSubscription.plan, status: entitledSubscription.status }
      : null,
    latestSubscription: latestSubscription
      ? { plan: latestSubscription.plan, status: latestSubscription.status }
      : null,
  })

  const usageExceeded = await isOrganizationUsageExceeded(userRow.id, entitledSubscription)

  const reason = classifyCreditsBannerReason({ subscriptionState, usageExceeded })
  const workspaceId = pickOrgBillingWorkspaceId(sharedWorkspaces, orgRow.name)
  const billingHref = workspaceId ? buildArenaBillingHref(workspaceId) : null
  const presentation = buildCreditsBannerPresentation({
    reason,
    canManageBilling,
    billingHref,
  })

  return {
    ...presentation,
    canManageBilling,
    workspaceId,
    organizationId,
  }
}

async function isOrganizationUsageExceeded(
  actorUserId: string,
  entitledSubscription: {
    referenceId: string
    plan: string
    status: string | null
    seats: number | null
    periodStart: Date | null
    periodEnd: Date | null
  } | null
): Promise<boolean> {
  if (!entitledSubscription) return false

  const usageSubscription: UsageLimitSubscription = {
    referenceId: entitledSubscription.referenceId,
    plan: entitledSubscription.plan,
    status: entitledSubscription.status,
    seats: entitledSubscription.seats,
    periodStart: entitledSubscription.periodStart,
    periodEnd: entitledSubscription.periodEnd,
  }

  const usage = await checkUsageStatus(actorUserId, usageSubscription)
  return usage.isExceeded
}
