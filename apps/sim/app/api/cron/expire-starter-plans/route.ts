import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { type NextRequest, NextResponse } from 'next/server'
import { verifyCronAuth } from '@/lib/auth/internal'
import { expireStarterSubscriptions } from '@/lib/billing/arena/expire-starter'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'

const logger = createLogger('ExpireStarterPlansCron')

export const dynamic = 'force-dynamic'

/**
 * Cancels entitled Arena Starter subscriptions past `period_end` and zeroes
 * the org usage limit when no other entitled plan remains.
 *
 * Soft expiry already blocks product access via `period_end`; this job makes
 * the durable rows match so leftover `org_usage_limit` and admin SQL stay
 * consistent. Idempotent — re-runs skip already-canceled rows.
 *
 * Auth: `Authorization: Bearer $CRON_SECRET`
 * Schedule externally (e.g. AWS Lambda daily ~10:00).
 */
export const GET = withRouteHandler(async (request: NextRequest) => {
  const authError = verifyCronAuth(request, 'Expire Starter plans')
  if (authError) {
    return authError
  }

  try {
    const summary = await expireStarterSubscriptions()
    logger.info('Expire Starter plans sweep completed', { ...summary })
    return NextResponse.json({ success: true, ...summary })
  } catch (error) {
    logger.error('Expire Starter plans sweep failed', {
      error: getErrorMessage(error, 'Unknown error'),
    })
    return NextResponse.json(
      { success: false, error: getErrorMessage(error, 'Expire Starter plans failed') },
      { status: 500 }
    )
  }
})
