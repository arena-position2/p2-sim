import { organization, subscription as subscriptionTable } from '@sim/db/schema'
import { desc, eq } from 'drizzle-orm'
import { isArenaBilling } from '@/lib/billing/arena/env'
import {
  getStarterUsageLimitDollars,
  isStarterActive,
  isStarterPlan,
} from '@/lib/billing/arena/starter-plan'
import type { OrgUsageLimitResult } from '@/lib/billing/core/usage'
import { isFree } from '@/lib/billing/plan-helpers'
import { toDecimal, toNumber } from '@/lib/billing/utils/decimal'
import type { DbClient } from '@/lib/db/types'

/**
 * Resolves org usage limit for Arena Starter.
 *
 * Active Starter uses the configured org limit (default $100). Expired or
 * missing Starter yields zero — including when the usage gate synthesizes
 * `plan: 'free'` after {@link applyArenaOrganizationSubscriptionPolicy}
 * filters the expired row out of entitlement. Without that branch, leftover
 * `organization.orgUsageLimit` would keep granting the Starter budget.
 */
export async function resolveArenaStarterOrgUsageLimit(
  organizationId: string,
  plan: string,
  configuredLimit: number | null,
  executor: DbClient
): Promise<OrgUsageLimitResult | null> {
  if (!isArenaBilling()) return null
  if (!isStarterPlan(plan) && !isFree(plan)) return null

  const [subRow] = await executor
    .select({
      plan: subscriptionTable.plan,
      status: subscriptionTable.status,
      periodEnd: subscriptionTable.periodEnd,
    })
    .from(subscriptionTable)
    .where(eq(subscriptionTable.referenceId, organizationId))
    .orderBy(desc(subscriptionTable.periodStart), desc(subscriptionTable.id))
    .limit(1)

  if (isStarterPlan(plan)) {
    if (!subRow || !isStarterActive(subRow)) {
      return { limit: 0, minimum: 0 }
    }
    return resolveActiveStarterLimit(organizationId, configuredLimit, executor)
  }

  // Synthetic free org payer after an expired Starter was filtered from entitlement.
  if (subRow && isStarterPlan(subRow.plan) && !isStarterActive(subRow)) {
    return { limit: 0, minimum: 0 }
  }

  return null
}

async function resolveActiveStarterLimit(
  organizationId: string,
  configuredLimit: number | null,
  executor: DbClient
): Promise<OrgUsageLimitResult> {
  const [orgRow] = await executor
    .select({ orgUsageLimit: organization.orgUsageLimit })
    .from(organization)
    .where(eq(organization.id, organizationId))
    .limit(1)

  const configured =
    orgRow?.orgUsageLimit != null
      ? toNumber(toDecimal(orgRow.orgUsageLimit))
      : (configuredLimit ?? getStarterUsageLimitDollars())

  const limit = configured > 0 ? configured : getStarterUsageLimitDollars()
  return { limit, minimum: limit }
}
