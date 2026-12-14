import { db } from '@sim/db'
import { createLogger } from '@sim/logger'
import { sql } from 'drizzle-orm'
import { clearLlmCatalogCache, setLlmCatalogCache } from '@/lib/llm-catalog/cache'
import { loadLlmCatalogFromDb } from '@/lib/llm-catalog/get-active'

const logger = createLogger('LlmCatalogUpdateModelStatus')

export type LlmModelStatus = 'active' | 'deactive'

export interface UpdateLlmModelStatusResult {
  id: string
  modelStatus: LlmModelStatus
  previousStatus: LlmModelStatus
}

export class LlmModelNotFoundError extends Error {
  readonly code = 'LLM_MODEL_NOT_FOUND' as const

  constructor(modelId: string) {
    super(`LLM model not found: ${modelId}`)
    this.name = 'LlmModelNotFoundError'
  }
}

/**
 * Ops flip for a single catalog row's `model_status`.
 *
 * Cache flow (same shape as sync):
 * 1. Clear the catalog cache
 * 2. Update `llm_model.model_status` by id
 * 3. Reload the full catalog from DB and push it into the cache
 */
export async function updateLlmModelStatus(
  modelId: string,
  modelStatus: LlmModelStatus
): Promise<UpdateLlmModelStatusResult> {
  await clearLlmCatalogCache()

  const updated = await db.execute<{
    id: string
    provider_id: string
    model_status: LlmModelStatus
    previous_status: LlmModelStatus
  }>(sql`
    WITH before AS (
      SELECT id, provider_id, model_status AS previous_status
      FROM llm_model
      WHERE id = ${modelId}
    ),
    updated AS (
      UPDATE llm_model AS m
      SET model_status = ${modelStatus}::llm_model_status, updated_at = now()
      FROM before
      WHERE m.id = before.id
      RETURNING m.id, m.provider_id, m.model_status, before.previous_status
    )
    SELECT id, provider_id, model_status, previous_status FROM updated
  `)

  const row = [...updated][0]
  if (!row) {
    // Reload cache even on miss — clear already ran above.
    const catalog = await loadLlmCatalogFromDb()
    await setLlmCatalogCache(catalog)
    throw new LlmModelNotFoundError(modelId)
  }

  // Deactivating the provider's current default would leave pickers pointing at
  // a hidden model. Move default to the next active sibling (or clear it).
  if (modelStatus === 'deactive') {
    await db.execute(sql`
      UPDATE llm_provider AS p
      SET
        default_model = COALESCE(
          (
            SELECT m.id
            FROM llm_model AS m
            WHERE m.provider_id = p.id
              AND m.model_status = 'active'::llm_model_status
            ORDER BY m.sort_order ASC, m.id ASC
            LIMIT 1
          ),
          ''
        ),
        updated_at = now()
      WHERE p.id = ${row.provider_id}
        AND p.default_model = ${modelId}
    `)
  }

  const catalog = await loadLlmCatalogFromDb()
  await setLlmCatalogCache(catalog)

  const result: UpdateLlmModelStatusResult = {
    id: row.id,
    modelStatus: row.model_status,
    previousStatus: row.previous_status,
  }
  logger.info('Updated LLM model status', result)
  return result
}
