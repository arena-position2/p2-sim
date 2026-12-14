import { createLogger } from '@sim/logger'
import { toError } from '@sim/utils/errors'
import { adminUpdateLlmProviderDefaultModelContract } from '@/lib/api/contracts/llm-catalog'
import { parseRequest } from '@/lib/api/server'
import { generateRequestId } from '@/lib/core/utils/request'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { authenticateLlmCatalogRequest } from '@/lib/llm-catalog/auth'
import {
  LlmDefaultModelInvalidError,
  LlmProviderNotFoundError,
  updateLlmProviderDefaultModel,
} from '@/lib/llm-catalog/update-provider-default-model'
import {
  adminBadRequestResponse,
  adminInternalErrorResponse,
  adminNotFoundResponse,
  singleResponse,
} from '@/app/api/v1/admin/responses'

const logger = createLogger('AdminUpdateLlmProviderDefaultModelAPI')

/**
 * PATCH /api/v1/admin/llm-catalog/providers/default-model
 *
 * Set one provider's `default_model` without re-syncing from
 * PROVIDER_DEFINITIONS. The model must belong to that provider and be
 * `model_status = 'active'`. Clears the catalog cache, updates the row, then
 * reloads the full catalog into cache so GET /api/v1/admin/llm-catalog and the
 * client hydrate see the change.
 *
 * Body: `{ "providerId": "openai", "defaultModel": "gpt-5" }`
 *
 * Auth: signed-in session cookie OR x-admin-key: $CRON_SECRET
 */
export const PATCH = withRouteHandler(async (request) => {
  const requestId = generateRequestId()

  try {
    const authResponse = await authenticateLlmCatalogRequest(request)
    if (authResponse) return authResponse

    const parsed = await parseRequest(adminUpdateLlmProviderDefaultModelContract, request, {})
    if (!parsed.success) return parsed.response

    const { providerId, defaultModel } = parsed.data.body
    const result = await updateLlmProviderDefaultModel(providerId, defaultModel)

    logger.info('Admin API: Updated LLM provider default model', { requestId, ...result })
    return singleResponse(result)
  } catch (error) {
    if (error instanceof LlmProviderNotFoundError) {
      return adminNotFoundResponse('LLM provider')
    }
    if (error instanceof LlmDefaultModelInvalidError) {
      return adminBadRequestResponse(error.message)
    }

    const err = toError(error)
    const cause =
      error instanceof Error && error.cause instanceof Error ? error.cause.message : undefined
    logger.error('Admin API: Failed to update LLM provider default model', {
      requestId,
      error: err,
      cause,
    })
    const detail = cause ? `${err.message}: ${cause}` : err.message
    return adminInternalErrorResponse(`Failed to update LLM provider default model: ${detail}`)
  }
})
