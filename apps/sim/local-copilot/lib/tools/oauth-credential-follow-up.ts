/**
 * Maps credential-missing tool errors to OAuth connect follow-ups, and shapes
 * oauth_get_auth_link failures into a one-shot Integrations fallback (no fake
 * authorize URL, no endless retries).
 */

const CREDENTIAL_MISSING_PATTERNS = [
  /no connected .+ credential/i,
  /must pass credentialid/i,
  /pass the exact credentialid/i,
  /credentialid (?:is )?required/i,
  /missing (?:oauth )?credential/i,
]

/** Display / alias phrases → oauth_get_auth_link providerName. */
const PROVIDER_ALIASES: ReadonlyArray<{ pattern: RegExp; provider: string }> = [
  { pattern: /google[\s_-]*drive/i, provider: 'google-drive' },
  { pattern: /google[\s_-]*slides/i, provider: 'google-drive' },
  { pattern: /google[\s_-]*docs?/i, provider: 'google-drive' },
  { pattern: /google[\s_-]*sheets?/i, provider: 'google-drive' },
  { pattern: /gmail|google[\s_-]*(?:email|mail)/i, provider: 'google-email' },
  { pattern: /google[\s_-]*calendar/i, provider: 'google-calendar' },
  { pattern: /\bslack\b/i, provider: 'slack' },
  { pattern: /\bnotion\b/i, provider: 'notion' },
  { pattern: /\bgithub\b/i, provider: 'github' },
  { pattern: /\bgitlab\b/i, provider: 'gitlab' },
  { pattern: /\blinear\b/i, provider: 'linear' },
  { pattern: /\bjira\b/i, provider: 'jira' },
  { pattern: /microsoft[\s_-]*teams|\bteams\b/i, provider: 'microsoft-teams' },
  { pattern: /\boutlook\b/i, provider: 'outlook' },
  { pattern: /\bairtable\b/i, provider: 'airtable' },
  { pattern: /\bhubspot\b/i, provider: 'hubspot' },
]

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

/**
 * Collects human-readable error text from a tool result (nested output included).
 */
export function toolResultErrorText(result: unknown): string {
  const record = asRecord(result)
  const parts: string[] = []
  const push = (value: unknown) => {
    if (typeof value === 'string' && value.trim()) parts.push(value.trim())
  }
  push(record.error)
  push(record.message)
  const output = asRecord(record.output)
  push(output.error)
  push(output.message)
  const data = asRecord(record.data)
  push(data.error)
  push(data.message)
  return parts.join('\n')
}

/**
 * True when the error text looks like a missing / unconnected OAuth credential
 * rather than a timeout, model, or unrelated execution failure.
 */
export function looksLikeMissingOAuthCredential(message: string): boolean {
  const text = message.trim()
  if (!text) return false
  return CREDENTIAL_MISSING_PATTERNS.some((pattern) => pattern.test(text))
}

/**
 * Infers an oauth_get_auth_link providerName from a credential-missing error.
 * Returns null when the text is not a credential miss or the provider is unclear.
 */
export function inferOAuthProviderFromCredentialError(message: string): string | null {
  const text = message.trim()
  if (!text || !looksLikeMissingOAuthCredential(text)) return null

  const quotedProvider = text.match(/provider\s*[:=]?\s*["'`]([a-z0-9][a-z0-9_-]*)["'`]/i)
  if (quotedProvider?.[1]) {
    return quotedProvider[1].toLowerCase().replace(/_/g, '-')
  }

  for (const { pattern, provider } of PROVIDER_ALIASES) {
    if (pattern.test(text)) return provider
  }

  return null
}

/**
 * Workspace Integrations page URL for manual connect when authorize-link generation fails.
 */
export function buildWorkspaceIntegrationsUrl(
  workspaceId: string | undefined,
  baseUrl?: string
): string | undefined {
  const id = workspaceId?.trim()
  if (!id) return undefined
  const path = `/workspace/${id}/integrations`
  const origin = baseUrl?.trim().replace(/\/$/, '')
  return origin ? `${origin}${path}` : path
}

/**
 * Follow-up id for a missing-credential OAuth connect (provider-scoped).
 */
export function oauthConnectFollowUpId(provider: string): string {
  return `oauth:connect:${provider.trim().toLowerCase()}`
}

/**
 * True when a pending follow-up is an OAuth connect (edit lint or run/invoke).
 */
export function isOAuthConnectFollowUp(item: { id: string; resolveWith: string[] }): boolean {
  if (item.id === 'edit_workflow:oauth' || item.id.startsWith('oauth:connect:')) return true
  return (
    item.resolveWith.length > 0 &&
    item.resolveWith.every((toolName) => toolName === 'oauth_get_auth_link')
  )
}

/**
 * Mandatory-follow-up fields when a tool failed because an OAuth account is missing.
 */
export function enrichCredentialMissingToolResult(
  record: Record<string, unknown>,
  provider: string
): Record<string, unknown> {
  return {
    ...record,
    needsOAuthConnect: true,
    oauthProviderName: provider,
    followUpHint:
      `Missing ${provider} OAuth credential. Call oauth_get_auth_link({ providerName: "${provider}" }) ` +
      'once in this response, then STOP so the user can connect. Do not DIY around this until they connect or explicitly opt out.',
    userHint: `Connect ${provider} in this chat (or Workspace → Integrations), then reply Connected.`,
  }
}

/**
 * Shapes a failed oauth_get_auth_link result: no fake authorize URL, one clear
 * Integrations fallback, and an explicit do-not-retry signal for the model.
 */
export function enrichFailedOAuthGetAuthLinkResult(
  record: Record<string, unknown>,
  options?: { workspaceId?: string; baseUrl?: string; providerName?: string }
): Record<string, unknown> {
  const output = asRecord(record.output)
  const providerFromOutput =
    (typeof output.provider === 'string' && output.provider.trim()) ||
    (typeof output.providerId === 'string' && output.providerId.trim()) ||
    (typeof output.providerName === 'string' && output.providerName.trim()) ||
    ''
  const provider = (options?.providerName?.trim() ||
    (typeof record.providerName === 'string' && record.providerName.trim()) ||
    providerFromOutput ||
    'the integration') as string

  const integrationsUrl =
    (typeof output.workspaceIntegrationsUrl === 'string' &&
      output.workspaceIntegrationsUrl.trim()) ||
    (typeof record.workspaceIntegrationsUrl === 'string' &&
      record.workspaceIntegrationsUrl.trim()) ||
    buildWorkspaceIntegrationsUrl(options?.workspaceId, options?.baseUrl)

  const pathHint = integrationsUrl ? ` (${integrationsUrl})` : ' (Workspace → Integrations)'

  return {
    ...record,
    oauthLinkFailed: true,
    doNotRetryOAuthLink: true,
    ...(integrationsUrl ? { workspaceIntegrationsUrl: integrationsUrl } : {}),
    // Never invent an authorize URL on failure — Connect card requires a real oauth_url.
    oauth_url: undefined,
    followUpHint:
      `oauth_get_auth_link failed for ${provider}. Do NOT call oauth_get_auth_link again. ` +
      `Tell the user once to open Workspace → Integrations${pathHint} and connect ${provider}, ` +
      'then reply Connected. Stop — do not invent a Connect card or restate the ask.',
    userHint: `Couldn't create a ${provider} sign-in link. Open Workspace → Integrations, connect ${provider}, then reply Connected.`,
  }
}
