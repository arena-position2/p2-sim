import { getLocalCopilotConfig, resolveApiKey } from '@/local-copilot/lib/config'
import { createLocalCopilotProvider } from '@/local-copilot/lib/providers/registry'
import type { LocalCopilotProvider } from '@/local-copilot/lib/providers/types'
import type { LocalCopilotConfig, LocalCopilotProviderId } from '@/local-copilot/lib/types'

export const DEFAULT_AGENT_BUILDER_PROVIDER: LocalCopilotProviderId = 'anthropic'
export const DEFAULT_AGENT_BUILDER_MODEL = 'claude-sonnet-5-5'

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
    apiKey: resolveApiKey(provider),
    baseUrl: provider === base.provider ? base.baseUrl : undefined,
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
