export interface OAuthConnectControl {
  type: 'credential_link'
  provider: string
  url: string
}

export interface OAuthConnectBatchControl {
  type: 'credential_links'
  links: OAuthConnectControl[]
}

/**
 * Builds validated structured control data after oauth_get_auth_link succeeds.
 */
export function buildOAuthConnectControl(result: unknown): OAuthConnectControl | null {
  const record = result && typeof result === 'object' ? (result as Record<string, unknown>) : null
  if (!record) return null

  const url =
    (typeof record.oauth_url === 'string' && record.oauth_url.trim()) ||
    (typeof record.url === 'string' && record.url.trim()) ||
    (typeof record.authorizationUrl === 'string' && record.authorizationUrl.trim()) ||
    ''
  if (!url) return null

  try {
    if (new URL(url).protocol !== 'https:') return null
  } catch {
    return null
  }

  const provider =
    (typeof record.provider === 'string' && record.provider.trim()) ||
    (typeof record.providerName === 'string' && record.providerName.trim()) ||
    (typeof record.serviceName === 'string' && record.serviceName.trim()) ||
    'account'

  return {
    type: 'credential_link',
    provider,
    url,
  }
}

function workspaceIdFromAuthorizeUrl(url: string): string | undefined {
  try {
    const workspaceId = new URL(url).searchParams.get('workspaceId')?.trim()
    return workspaceId || undefined
  } catch {
    return undefined
  }
}

/**
 * One credential tag for every authorize link gathered in the turn.
 * A single link stays an object; several links are one array so the card has one continue control.
 * The card owns the "connect, then continue" instruction — repeating it here glues a second copy onto the summary.
 */
export function formatOAuthConnectBatch(controls: readonly OAuthConnectControl[]): string {
  const links = controls.map((control) => {
    const workspaceId = workspaceIdFromAuthorizeUrl(control.url)
    return {
      type: 'link' as const,
      provider: control.provider,
      value: control.url,
      ...(workspaceId ? { workspaceId } : {}),
    }
  })
  const body = links.length === 1 ? links[0] : links
  return `<credential>${JSON.stringify(body)}</credential>`
}

/**
 * Converts trusted OAuth control data into the legacy chat tag representation.
 */
export function formatOAuthConnectCredentialTag(control: OAuthConnectControl): string {
  return formatOAuthConnectBatch([control])
}
