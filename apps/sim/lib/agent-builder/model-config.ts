import {
  getLocalCopilotConfig,
  resolveLocalCopilotApiKey,
  resolveLocalCopilotThinkingLevel,
  resolveSpecialistModel,
} from '@/local-copilot/lib/config'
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

function defaultModelForProvider(provider: LocalCopilotProviderId): string {
  if (provider === 'gemini' || provider === 'vertex') return 'gemini-3.8-flash'
  if (provider === 'openai' || provider === 'openai-compatible') return 'gpt-6-luna'
  if (provider === 'bedrock') return 'anthropic.claude-sonnet-5-5'
  return DEFAULT_AGENT_BUILDER_MODEL
}

export function getAgentBuilderModelConfig(): LocalCopilotConfig {
  const base = getLocalCopilotConfig()
  const envProvider = process.env.AGENT_BUILDER_PROVIDER?.trim().toLowerCase() as
    | LocalCopilotProviderId
    | undefined
  const provider: LocalCopilotProviderId =
    envProvider && VALID_PROVIDERS.has(envProvider) ? envProvider : DEFAULT_AGENT_BUILDER_PROVIDER

  const model = process.env.AGENT_BUILDER_MODEL?.trim() || defaultModelForProvider(provider)

  return {
    ...base,
    provider,
    model,
    specialistModel: resolveSpecialistModel(provider, model),
    thinkingLevel: resolveLocalCopilotThinkingLevel(provider),
    apiKey: resolveLocalCopilotApiKey(provider),
    baseUrl: provider === 'openai-compatible' ? base.baseUrl : undefined,
    region: provider === 'bedrock' ? base.region : undefined,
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
