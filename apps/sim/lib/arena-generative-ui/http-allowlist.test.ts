import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockResolveHostAddresses = vi.hoisted(() =>
  vi.fn(async () => ({ addresses: ['93.184.216.34'], preferred: '93.184.216.34' }))
)

vi.mock('@sim/security/dns', () => ({
  resolveHostAddresses: (...args: unknown[]) => mockResolveHostAddresses(...args),
}))

import {
  assertHttpBindingResolvesPublic,
  buildHttpAllowlist,
  inspectHttpBindingUrl,
  isHttpUrlAllowlisted,
} from '@/lib/arena-generative-ui/http-allowlist'

describe('http-allowlist', () => {
  beforeEach(() => {
    mockResolveHostAddresses.mockReset()
    mockResolveHostAddresses.mockResolvedValue({
      addresses: ['93.184.216.34'],
      preferred: '93.184.216.34',
    })
  })

  it('rejects private, loopback, link-local, and metadata hosts', () => {
    expect(inspectHttpBindingUrl('https://127.0.0.1/hook').ok).toBe(false)
    expect(inspectHttpBindingUrl('https://localhost/hook').ok).toBe(false)
    expect(inspectHttpBindingUrl('https://10.0.0.4/hook').ok).toBe(false)
    expect(inspectHttpBindingUrl('https://192.168.1.9/hook').ok).toBe(false)
    expect(inspectHttpBindingUrl('https://169.254.169.254/latest/meta-data').ok).toBe(false)
    expect(inspectHttpBindingUrl('https://metadata.google.internal/computeMetadata/v1/').ok).toBe(
      false
    )
  })

  it('rejects a public name that resolves to a private address', async () => {
    mockResolveHostAddresses.mockResolvedValue({
      addresses: ['93.184.216.34', '10.0.0.8'],
      preferred: '93.184.216.34',
    })
    const result = await assertHttpBindingResolvesPublic('https://api.example.com/v1')
    expect(result.ok).toBe(false)
  })

  it('accepts a host whose addresses are all public', async () => {
    const result = await assertHttpBindingResolvesPublic('https://api.example.com/v1')
    expect(result.ok).toBe(true)
  })

  it('requires https unless allowHttp is set', () => {
    expect(inspectHttpBindingUrl('http://example.com/hook').ok).toBe(false)
    expect(inspectHttpBindingUrl('http://example.com/hook', { allowHttp: true }).ok).toBe(true)
  })

  it('builds a host allowlist from HTTP bindings', () => {
    const result = buildHttpAllowlist([
      { kind: 'http', http: { url: 'https://api.example.com/v1' } },
      { kind: 'workflow' },
    ])
    expect(result).toEqual({ ok: true, hosts: ['api.example.com'] })
  })

  it('rejects requests whose host is not in the published allowlist', () => {
    expect(isHttpUrlAllowlisted('https://evil.example/path', ['api.example.com']).ok).toBe(false)
    expect(isHttpUrlAllowlisted('https://api.example.com/v1', ['api.example.com']).ok).toBe(true)
  })
})
