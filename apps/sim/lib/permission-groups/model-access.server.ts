import { isHosted } from '@/lib/core/config/env-flags'
import type { PermissionGroupConfig } from '@/lib/permission-groups/fields'
import { resolveAgentDefaultModel } from '@/lib/permission-groups/model-access'
import { findProviderFromModel, getPlatformDefaultAgentModel } from '@/providers/models'
import { filterBlacklistedModels, isProviderBlacklisted } from '@/providers/utils'

function isAgentDefaultAvailable(model: string): boolean {
  const provider = findProviderFromModel(model)
  const modelIds = provider === 'ollama' ? [model, model.replace(/^ollama\//i, '')] : [model]
  return (
    (!provider || !isProviderBlacklisted(provider)) &&
    filterBlacklistedModels(modelIds).length === modelIds.length
  )
}

/**
 * Resolves the group's Agent default against provider/model policy.
 *
 * Arena seam (re-apply on model-access.server sync — Agent platform default):
 * Upstream returns null when `defaultAgentModel` is unset (caller then uses the
 * block's hardcoded 'gpt-5'). Arena falls through to getPlatformDefaultAgentModel()
 * so Copilot/builders seed the LLM-catalog OpenAI default. Keep the explicit-group
 * branch separate so an invalid override is rejected, not silently replaced.
 */
export function resolveAvailableAgentDefaultModel(
  config: PermissionGroupConfig | null | undefined
) {
  const groupModel = resolveAgentDefaultModel(config, { allowAuto: isHosted })
  // Upstream shape when a group override is set — validate only that model.
  if (config?.defaultAgentModel) {
    return groupModel && isAgentDefaultAvailable(groupModel) ? groupModel : null
  }
  // Arena: platform default → catalog-backed openai.defaultModel.
  const model = groupModel ?? getPlatformDefaultAgentModel()
  return isAgentDefaultAvailable(model) ? model : null
}
