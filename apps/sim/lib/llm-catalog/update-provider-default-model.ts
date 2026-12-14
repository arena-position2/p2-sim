import { db } from '@sim/db'
import { createLogger } from '@sim/logger'
import { sql } from 'drizzle-orm'
import { clearLlmCatalogCache, setLlmCatalogCache } from '@/lib/llm-catalog/cache'
import { loadLlmCatalogFromDb } from '@/lib/llm-catalog/get-active'

const logger = createLogger('LlmCatalogUpdateProviderDefaultModel')

export interface UpdateLlmProviderDefaultModelResult {
  providerId: string
  defaultModel: string
  previousDefaultModel: string
}

export class LlmProviderNotFoundError extends Error {
  readonly code = 'LLM_PROVIDER_NOT_FOUND' as const

  constructor(providerId: string) {
    super(`LLM provider not found: ${providerId}`)
    this.name = 'LlmProviderNotFoundError'
  }
}

export class LlmDefaultModelInvalidError extends Error {
  readonly code = 'LLM_DEFAULT_MODEL_INVALID' as const

  constructor(providerId: string, modelId: string, reason: string) {
    super(`Cannot set default model "${modelId}" for provider "${providerId}": ${reason}`)
    this.name = 'LlmDefaultModelInvalidError'
  }
}

/**
 * Arena sync: ops flip for `llm_provider.default_model` (not models.ts).
 *
 * Keep this file + PATCH .../providers/default-model on upstream merges.
 * Sync must continue to omit `default_model` on provider ON CONFLICT updates.
 *
 * Cache flow:
 * 1. Validate provider / model without touching cache (failed ops must not
 *    leave the catalog cache empty — do not move clearLlmCatalogCache earlier)
 * 2. Clear the catalog cache
 * 3. Update `llm_provider.default_model`
 * 4. Reload the full catalog from DB and push it into the cache
 */
export async function updateLlmProviderDefaultModel(
  providerId: string,
  defaultModel: string
): Promise<UpdateLlmProviderDefaultModelResult> {
  const provider = await db.execute<{ id: string; default_model: string }>(sql`
    SELECT id, default_model
    FROM llm_provider
    WHERE id = ${providerId}
  `)
  const providerRow = [...provider][0]
  if (!providerRow) {
    throw new LlmProviderNotFoundError(providerId)
  }

  const model = await db.execute<{ id: string; model_status: 'active' | 'deactive' }>(sql`
    SELECT id, model_status
    FROM llm_model
    WHERE id = ${defaultModel}
      AND provider_id = ${providerId}
  `)
  const modelRow = [...model][0]
  if (!modelRow) {
    throw new LlmDefaultModelInvalidError(
      providerId,
      defaultModel,
      'model is not in this provider catalog'
    )
  }
  if (modelRow.model_status !== 'active') {
    throw new LlmDefaultModelInvalidError(
      providerId,
      defaultModel,
      'model is deactive; activate it first'
    )
  }

  await clearLlmCatalogCache()

  const updated = await db.execute<{
    id: string
    default_model: string
    previous_default_model: string
  }>(sql`
    WITH before AS (
      SELECT id, default_model AS previous_default_model
      FROM llm_provider
      WHERE id = ${providerId}
    ),
    updated AS (
      UPDATE llm_provider AS p
      SET default_model = ${defaultModel}, updated_at = now()
      FROM before
      WHERE p.id = before.id
      RETURNING p.id, p.default_model, before.previous_default_model
    )
    SELECT id, default_model, previous_default_model FROM updated
  `)

  const catalog = await loadLlmCatalogFromDb()
  await setLlmCatalogCache(catalog)

  const row = [...updated][0]
  if (!row) {
    throw new LlmProviderNotFoundError(providerId)
  }

  const result: UpdateLlmProviderDefaultModelResult = {
    providerId: row.id,
    defaultModel: row.default_model,
    previousDefaultModel: row.previous_default_model,
  }
  logger.info('Updated LLM provider default model', result)
  return result
}
