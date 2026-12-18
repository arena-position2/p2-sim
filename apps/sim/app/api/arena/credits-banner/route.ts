import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { type NextRequest, NextResponse } from 'next/server'
import { getArenaCreditsBannerContract } from '@/lib/api/contracts/arena-credits-banner'
import { parseRequest, validationErrorResponse } from '@/lib/api/server'
import { verifyCronAuth } from '@/lib/auth/internal'
import { getArenaCreditsBanner } from '@/lib/billing/arena/get-credits-banner'
import { generateRequestId } from '@/lib/core/utils/request'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'

const logger = createLogger('ArenaCreditsBannerAPI')

export const dynamic = 'force-dynamic'

/**
 * GET /api/arena/credits-banner?emailId=
 * Returns Agent Stack banner copy when org credits or Starter/plan access ended.
 * Auth: `Authorization: Bearer <CRON_SECRET>`
 */
export const GET = withRouteHandler(async (request: NextRequest) => {
  const requestId = generateRequestId()

  const authError = verifyCronAuth(request, 'Arena credits banner')
  if (authError) {
    return authError
  }

  try {
    const parsed = await parseRequest(
      getArenaCreditsBannerContract,
      request,
      {},
      {
        validationErrorResponse: (error) => {
          logger.warn(`[${requestId}] Invalid credits banner query`, { errors: error.issues })
          return validationErrorResponse(error, 'Invalid credits banner query')
        },
      }
    )
    if (!parsed.success) return parsed.response

    const banner = await getArenaCreditsBanner(parsed.data.query.emailId)
    return NextResponse.json(banner)
  } catch (error: unknown) {
    logger.error(`[${requestId}] Arena credits banner error`, error)
    return NextResponse.json(
      { error: getErrorMessage(error, 'Failed to resolve credits banner') },
      { status: 500 }
    )
  }
})
