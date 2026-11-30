import { resolveHostAddresses } from '@sim/security/dns'
import { isIpLiteral, isPrivateIp, unwrapIpv6Brackets } from '@sim/security/ssrf'

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^169\.254\./,
  /^\[::1\]$/,
  /^\[?::ffff:(127\.|10\.|192\.168\.|169\.254\.|0\.)/i,
]

const METADATA_HOSTS = new Set(['metadata.google.internal', 'metadata'])

export interface HttpAllowlistCheck {
  ok: boolean
  host?: string
  error?: string
}

function normalizedHost(hostname: string): string {
  return hostname.toLowerCase().replace(/\.$/, '')
}

function isBlockedHost(hostname: string): boolean {
  const host = normalizedHost(hostname)
  if (METADATA_HOSTS.has(host) || host.endsWith('.metadata.google.internal')) {
    return true
  }
  if (PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(host))) {
    return true
  }
  const bare = unwrapIpv6Brackets(host)
  return isIpLiteral(bare) && isPrivateIp(bare)
}

/**
 * Parses a URL and rejects private, link-local, loopback, and metadata hosts.
 * Production requires https.
 */
export function inspectHttpBindingUrl(
  rawUrl: string,
  options?: { allowHttp?: boolean }
): HttpAllowlistCheck {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return { ok: false, error: `Invalid URL: ${rawUrl}` }
  }

  const allowHttp = options?.allowHttp === true
  if (parsed.protocol !== 'https:' && !(allowHttp && parsed.protocol === 'http:')) {
    return { ok: false, error: 'HTTP bindings must use https' }
  }

  const host = normalizedHost(parsed.hostname)
  if (!host) {
    return { ok: false, error: 'URL is missing a host' }
  }
  if (isBlockedHost(host)) {
    return { ok: false, error: `Host "${host}" is not allowed` }
  }

  return { ok: true, host }
}

/**
 * Builds the publish-time host allowlist from HTTP API bindings.
 */
export function buildHttpAllowlist(
  bindings: Array<{ kind: string; http?: { url?: string } }>,
  options?: { allowHttp?: boolean }
): { ok: true; hosts: string[] } | { ok: false; error: string } {
  const hosts = new Set<string>()
  for (const binding of bindings) {
    if (binding.kind !== 'http') continue
    const url = binding.http?.url?.trim()
    if (!url) {
      return { ok: false, error: 'HTTP binding is missing a URL' }
    }
    const inspected = inspectHttpBindingUrl(url, options)
    if (!inspected.ok || !inspected.host) {
      return { ok: false, error: inspected.error ?? 'Invalid HTTP binding URL' }
    }
    hosts.add(inspected.host)
  }
  return { ok: true, hosts: [...hosts] }
}

/**
 * Returns true when the request URL host is in the published allowlist.
 */
export function isHttpUrlAllowlisted(
  rawUrl: string,
  allowlist: string[],
  options?: { allowHttp?: boolean }
): HttpAllowlistCheck {
  const inspected = inspectHttpBindingUrl(rawUrl, options)
  if (!inspected.ok || !inspected.host) {
    return inspected
  }
  if (!allowlist.includes(inspected.host)) {
    return { ok: false, host: inspected.host, error: `Host "${inspected.host}" is not allowlisted` }
  }
  return inspected
}

/**
 * Resolves a binding URL and rejects it when any address is loopback, private,
 * link-local, or otherwise not a public unicast address. IP literals are
 * classified without a lookup. DNS failure fails closed.
 */
export async function assertHttpBindingResolvesPublic(rawUrl: string): Promise<HttpAllowlistCheck> {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return { ok: false, error: `Invalid URL: ${rawUrl}` }
  }
  const host = normalizedHost(parsed.hostname)
  const bare = unwrapIpv6Brackets(host)
  if (isIpLiteral(bare)) {
    if (isPrivateIp(bare)) {
      return { ok: false, host, error: `Host "${host}" is not allowed` }
    }
    return { ok: true, host }
  }

  try {
    const resolved = await resolveHostAddresses(bare)
    const blocked = resolved.addresses.find((address) => isPrivateIp(address))
    if (blocked) {
      return {
        ok: false,
        host,
        error: `Host "${host}" resolves to a blocked address`,
      }
    }
    return { ok: true, host }
  } catch {
    return { ok: false, host, error: `Could not resolve host "${host}"` }
  }
}
