import { isUsableTestLink } from '@/lib/agent-builder/test-cases'
import { EgressRefusedError } from '@/lib/core/network/transport.server'
import { secureFetchWithValidation } from '@/lib/core/security/input-validation.server'

const LINK_TIMEOUT_MS = 8_000

export async function checkTestLink(url: string): Promise<{ ok: boolean; message: string }> {
  if (!isUsableTestLink(url)) {
    return { ok: false, message: 'Enter a real http or https link.' }
  }
  try {
    const response = await secureFetchWithValidation(url.trim(), {
      method: 'GET',
      profile: 'requestTarget',
      timeout: LINK_TIMEOUT_MS,
      signal: AbortSignal.timeout(LINK_TIMEOUT_MS),
    })
    await response.body?.cancel().catch(() => undefined)
    if (response.status > 0) return { ok: true, message: '' }
    return { ok: false, message: 'The link did not answer.' }
  } catch (error) {
    if (error instanceof EgressRefusedError) {
      return { ok: false, message: 'Enter a real http or https link.' }
    }
    return { ok: false, message: 'The link did not answer.' }
  }
}
