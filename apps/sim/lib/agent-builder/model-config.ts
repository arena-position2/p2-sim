import { getLocalCopilotConfig } from '@/local-copilot/lib/config'
import {
  isLocalCopilotCatalogId,
  LOCAL_COPILOT_CATALOG,
  type LocalCopilotCatalogId,
} from '@/local-copilot/lib/model-catalog'
import { createLocalCopilotProvider } from '@/local-copilot/lib/providers/registry'
import type { LocalCopilotProvider } from '@/local-copilot/lib/providers/types'
import type { LocalCopilotConfig, LocalCopilotProviderId } from '@/local-copilot/lib/types'

export const DEFAULT_AGENT_BUILDER_PROVIDER: LocalCopilotProviderId = 'anthropic'
export const DEFAULT_AGENT_BUILDER_MODEL = 'claude-sonnet-5-5'
const DEFAULT_AGENT_BUILDER_COPILOT_CATALOG_ID: LocalCopilotCatalogId = 'claude'

const VALID_PROVIDERS = new Set<LocalCopilotProviderId>([
  'vertex',
  'gemini',
  'anthropic',
  'bedrock',
  'openai',
  'openai-compatible',
])

export function getAgentBuilderModelConfig(): LocalCopilotConfig {
  const base = getLocalCopilotConfig()
  const envProvider = process.env.AGENT_BUILDER_PROVIDER?.trim().toLowerCase() as
    | LocalCopilotProviderId
    | undefined
  const provider: LocalCopilotProviderId =
    envProvider && VALID_PROVIDERS.has(envProvider) ? envProvider : DEFAULT_AGENT_BUILDER_PROVIDER

  const model = process.env.AGENT_BUILDER_MODEL?.trim() || DEFAULT_AGENT_BUILDER_MODEL

  return {
    ...base,
    provider,
    model,
  }
}

export function getAgentBuilderProvider(): {
  config: LocalCopilotConfig
  provider: LocalCopilotProvider
} {
  const config = getAgentBuilderModelConfig()
  return {
    config,
    provider: createLocalCopilotProvider(config),
  }
}

/**
 * Catalog id for Agent Builder Copilot turns: workflow fill, verify, Fix Workflow,
 * and automatic test repair. `AGENT_BUILDER_COPILOT_CATALOG_ID` wins when it is
 * allowlisted; otherwise the id follows `AGENT_BUILDER_PROVIDER` / `AGENT_BUILDER_MODEL`.
 */
export function getAgentBuilderCopilotCatalogId(): LocalCopilotCatalogId {
  const override = process.env.AGENT_BUILDER_COPILOT_CATALOG_ID?.trim()
  if (override && isLocalCopilotCatalogId(override)) return override

  const { provider, model } = getAgentBuilderModelConfig()
  const exact = LOCAL_COPILOT_CATALOG.find(
    (entry) => entry.provider === provider && entry.model === model
  )
  if (exact) return exact.id
  if (provider === 'anthropic') return 'claude'
  if (provider === 'gemini') return 'gemini-3.8-flash'
  if (provider === 'vertex') return 'vertex-gemini-3.8-flash'
  return DEFAULT_AGENT_BUILDER_COPILOT_CATALOG_ID
}
