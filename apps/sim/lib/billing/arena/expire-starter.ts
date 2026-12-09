import { db } from '@sim/db'
import { organization, subscription as subscriptionTable } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq, inArray, isNotNull, lte, ne } from 'drizzle-orm'
import { STARTER_PLAN } from '@/lib/billing/arena/constants'
import { isArenaBilling } from '@/lib/billing/arena/env'
import { isStarterPlan } from '@/lib/billing/arena/starter-plan'
import { ENTITLED_SUBSCRIPTION_STATUSES } from '@/lib/billing/subscriptions/utils'

const logger = createLogger('ArenaExpireStarter')

export interface ExpireStarterSubscriptionsResult {
  scanned: number
  canceledSubscriptions: number
  zeroedOrgUsageLimits: number
}

/**
 * Cancels entitled Starter rows whose one-month window has ended and zeroes
 * `organization.orgUsageLimit` when no other entitled non-Starter plan remains
 * on that billing reference.
 *
 * Soft entitlement already filters expired Starters from product access; this
 * sweep makes the durable row match that reality so admin SQL and leftover
 * usage-limit reads stay consistent. Idempotent: already-canceled rows are
 * not selected.
 */
export async function expireStarterSubscriptions(): Promise<ExpireStarterSubscriptionsResult> {
  if (!isArenaBilling()) {
    return { scanned: 0, canceledSubscriptions: 0, zeroedOrgUsageLimits: 0 }
  }

  const now = new Date()
  const expired = await db
    .select({
      id: subscriptionTable.id,
      referenceId: subscriptionTable.referenceId,
      periodEnd: subscriptionTable.periodEnd,
    })
    .from(subscriptionTable)
    .where(
      and(
        eq(subscriptionTable.plan, STARTER_PLAN),
        inArray(subscriptionTable.status, [...ENTITLED_SUBSCRIPTION_STATUSES]),
        isNotNull(subscriptionTable.periodEnd),
        lte(subscriptionTable.periodEnd, now)
      )
    )

  let canceledSubscriptions = 0
  let zeroedOrgUsageLimits = 0

  for (const row of expired) {
    const endedAt = row.periodEnd ?? now
    const result = await db.transaction(async (tx) => {
      const updated = await tx
        .update(subscriptionTable)
        .set({
          status: 'canceled',
          canceledAt: now,
          endedAt,
          cancelAtPeriodEnd: false,
        })
        .where(
          and(
            eq(subscriptionTable.id, row.id),
            inArray(subscriptionTable.status, [...ENTITLED_SUBSCRIPTION_STATUSES])
          )
        )
        .returning({ id: subscriptionTable.id })

      if (updated.length === 0) {
        return { canceled: false, zeroed: false }
      }

      const siblings = await tx
        .select({
          id: subscriptionTable.id,
          plan: subscriptionTable.plan,
        })
        .from(subscriptionTable)
        .where(
          and(
            eq(subscriptionTable.referenceId, row.referenceId),
            inArray(subscriptionTable.status, [...ENTITLED_SUBSCRIPTION_STATUSES]),
            ne(subscriptionTable.id, row.id)
          )
        )

      const hasNonStarterEntitlement = siblings.some((sibling) => !isStarterPlan(sibling.plan))
      if (hasNonStarterEntitlement) {
        return { canceled: true, zeroed: false }
      }

      await tx
        .update(organization)
        .set({
          orgUsageLimit: '0',
          updatedAt: now,
        })
        .where(eq(organization.id, row.referenceId))

      return { canceled: true, zeroed: true }
    })

    if (result.canceled) {
      canceledSubscriptions += 1
      logger.info('Canceled expired Starter subscription', {
        subscriptionId: row.id,
        referenceId: row.referenceId,
        periodEnd: endedAt.toISOString(),
        zeroedOrgUsageLimit: result.zeroed,
      })
    }
    if (result.zeroed) {
      zeroedOrgUsageLimits += 1
    }
  }

  return {
    scanned: expired.length,
    canceledSubscriptions,
    zeroedOrgUsageLimits,
  }
}
