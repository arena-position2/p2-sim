import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import {
  type BillingAttributionSnapshot,
  checkAttributedUsageLimits,
  resolveBillingAttribution,
} from '@/lib/billing/core/billing-attribution'
import { isBillingEnabled } from '@/lib/core/config/env-flags'
import type { SpendCapSnapshot } from '@/local-copilot/lib/billing/spend-cap'

const logger = createLogger('LocalCopilotSpendCap')

const UNLIMITED_SPEND_CAP: SpendCapSnapshot = {
  isExceeded: false,
  currentUsage: 0,
  limit: Number.POSITIVE_INFINITY,
}

const BLOCKED_SPEND_CAP: SpendCapSnapshot = {
  isExceeded: true,
  currentUsage: 0,
  limit: 0,
  message:
    'Unable to determine usage limits. Arena Copilot blocked for security. Please contact support.',
}

/**
 * Resolves the spend-cap snapshot for a Local Copilot turn.
 *
 * Uses the same attributed org/personal payer gate as workflow runs
 * ({@link checkAttributedUsageLimits}), including synthetic free-org handling
 * after Arena Starter expiry. When mothership already passed attribution, that
 * snapshot is reused; otherwise attribution is resolved from the workspace.
 * Failures refuse the turn (fail closed).
 */
export async function resolveLocalCopilotSpendCap(params: {
  userId: string
  workspaceId?: string
  billingAttribution?: BillingAttributionSnapshot
}): Promise<SpendCapSnapshot> {
  if (!isBillingEnabled) return UNLIMITED_SPEND_CAP

  try {
    const attribution =
      params.billingAttribution ??
      (params.workspaceId
        ? await resolveBillingAttribution({
            actorUserId: params.userId,
            workspaceId: params.workspaceId,
          })
        : null)

    if (!attribution) {
      logger.error('Arena Copilot spend cap missing billing attribution', {
        userId: params.userId,
        workspaceId: params.workspaceId ?? null,
      })
      return BLOCKED_SPEND_CAP
    }

    if (
      attribution.actorUserId !== params.userId ||
      (params.workspaceId && attribution.workspaceId !== params.workspaceId)
    ) {
      logger.error('Arena Copilot spend cap attribution mismatch', {
        userId: params.userId,
        workspaceId: params.workspaceId ?? null,
        attributionActorUserId: attribution.actorUserId,
        attributionWorkspaceId: attribution.workspaceId,
      })
      return BLOCKED_SPEND_CAP
    }

    const usage = await checkAttributedUsageLimits(attribution)
    if (usage.isExceeded) {
      return {
        isExceeded: true,
        currentUsage: usage.payerUsage?.currentUsage ?? usage.memberUsage?.currentUsage ?? 0,
        limit: usage.payerUsage?.limit ?? usage.memberUsage?.limit ?? 0,
        ...(usage.message ? { message: usage.message } : {}),
      }
    }

    return {
      isExceeded: false,
      currentUsage: usage.payerUsage?.currentUsage ?? 0,
      limit: usage.payerUsage?.limit ?? Number.POSITIVE_INFINITY,
    }
  } catch (error) {
    logger.error('Arena Copilot spend cap check failed; blocking turn', {
      userId: params.userId,
      workspaceId: params.workspaceId ?? null,
      error: getErrorMessage(error),
    })
    return BLOCKED_SPEND_CAP
  }
}
