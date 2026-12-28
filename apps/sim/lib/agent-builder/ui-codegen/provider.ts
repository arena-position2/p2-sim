import { DEFAULT_MODEL } from '@/lib/app-builder/defaults'

export type UiAgentProvider = 'gemini' | 'claude'

/** Gemini CLI model for agent-builder Code UIs. */
export const DEFAULT_GEMINI_UI_MODEL = 'gemini-3.8-flash'

/** Used when `UI_AGENT_PROVIDER` is unset. Gemini avoids Anthropic org IP allowlists in E2B. */
export const DEFAULT_UI_AGENT_PROVIDER: UiAgentProvider = 'gemini'

/**
 * Thrown when a coding CLI cannot run in the current environment (missing CLI, sandbox, or provider
 * access). Generation and build failures stay ordinary errors so a bad app is not retried elsewhere.
 */
export class UiAgentCapabilityError extends Error {
  readonly capability = true as const

  constructor(message: string) {
    super(message)
    this.name = 'UiAgentCapabilityError'
  }
}

export function isUiAgentProvider(value: unknown): value is UiAgentProvider {
  return value === 'gemini' || value === 'claude'
}

/** Resolves the requested provider, then `UI_AGENT_PROVIDER`, then {@link DEFAULT_UI_AGENT_PROVIDER}. */
export function resolveUiAgentProvider(
  requested?: string | null,
  configured?: string | null
): UiAgentProvider {
  const fromRequest = requested?.trim().toLowerCase()
  if (isUiAgentProvider(fromRequest)) return fromRequest
  const fromEnv = configured?.trim().toLowerCase()
  if (isUiAgentProvider(fromEnv)) return fromEnv
  return DEFAULT_UI_AGENT_PROVIDER
}

export function resolveUiAgentModel(
  provider: UiAgentProvider,
  claudeModel?: string | null,
  geminiModel?: string | null
): string {
  if (provider === 'gemini') return geminiModel?.trim() || DEFAULT_GEMINI_UI_MODEL
  return claudeModel?.trim() || DEFAULT_MODEL
}

export function uiAgentProviderLabel(provider: UiAgentProvider): string {
  return provider === 'gemini' ? 'Gemini CLI' : 'Claude Code'
}

export function isUiAgentCapabilityError(error: unknown): boolean {
  return error instanceof UiAgentCapabilityError
}

/** Provider auth, allowlist, and missing-CLI failures that mean this environment cannot run the CLI. */
export function isUiAgentAccessFailure(text: string): boolean {
  const lower = text.toLowerCase()
  return (
    lower.includes('403') ||
    lower.includes('401') ||
    lower.includes('ip address') ||
    lower.includes('allowed range') ||
    lower.includes('invalid api key') ||
    lower.includes('api key not valid') ||
    lower.includes('authentication') ||
    lower.includes('unauthorized') ||
    lower.includes('permission denied') ||
    lower.includes('command not found') ||
    lower.includes('claude: not found') ||
    lower.includes('gemini: not found')
  )
}
