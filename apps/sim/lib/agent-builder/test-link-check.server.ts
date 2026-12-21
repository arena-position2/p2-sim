import { createLogger } from '@sim/logger'
import { toError } from '@sim/utils/errors'
import { EgressRefusedError } from '@/lib/core/network/transport.server'
import {
  type SecureFetchResponse,
  secureFetchWithPinnedIP,
  validateUrlWithDNS,
} from '@/lib/core/security/input-validation.server'

const logger = createLogger('AgentBuilderTestLinkCheck')

const LINK_CHECK_TIMEOUT_MS = 8_000
const LINK_CHECK_MAX_REDIRECTS = 5
/** The check only reads the status; a server that ignores `Range` is cut off at this many bytes. */
const LINK_CHECK_MAX_BYTES = 64 * 1024

type TestLinkFailureReason = 'invalid' | 'blocked' | 'dns' | 'timeout' | 'http' | 'unreachable'

export type TestLinkCheck =
  | { ok: true; status: number }
  | { ok: false; reason: TestLinkFailureReason; status?: number; message: string }

function failure(reason: TestLinkFailureReason, message: string, status?: number): TestLinkCheck {
  return { ok: false, reason, message, ...(status !== undefined ? { status } : {}) }
}

function httpFailure(status: number): TestLinkCheck {
  if (status === 401 || status === 403) {
    return failure('http', 'This page needs a login, so the agent cannot read it.', status)
  }
  return failure('http', `This page returned ${status}.`, status)
}

async function discard(response: SecureFetchResponse): Promise<void> {
  await response.body?.cancel().catch(() => {})
}

/**
 * Whether a link the user gave a test case answers. The request goes through the SSRF guard with
 * the `requestTarget` profile the HTTP block uses: a metadata address, or a private one the
 * operator has not allowlisted, is refused before it is dialed (loopback too on the hosted
 * platform), and every redirect hop is checked the same way. Call it inside the workspace's
 * outbound scope so an organization's egress gateway is used, the same as the real run.
 */
export async function checkTestLink(url: string, signal?: AbortSignal): Promise<TestLinkCheck> {
  try {
    new URL(url)
  } catch {
    return failure('invalid', 'This is not a valid link.')
  }

  const validation = await validateUrlWithDNS(url, 'link', 'requestTarget', {
    logDetails: false,
    signal,
  })
  if (!validation.isValid) {
    return validation.refusal === 'dns'
      ? failure('dns', 'The site for this link could not be found.')
      : failure('blocked', 'This link points to an address the agent is not allowed to reach.')
  }

  const request = (method: 'HEAD' | 'GET') =>
    secureFetchWithPinnedIP(url, validation.resolvedIP, {
      profile: 'requestTarget',
      method,
      headers: method === 'GET' ? { Range: 'bytes=0-0' } : {},
      timeout: LINK_CHECK_TIMEOUT_MS,
      maxRedirects: LINK_CHECK_MAX_REDIRECTS,
      maxResponseBytes: LINK_CHECK_MAX_BYTES,
      logUrlValidationDetails: false,
      signal,
    })

  try {
    let response = await request('HEAD')
    if (response.status === 405 || response.status === 501) {
      await discard(response)
      response = await request('GET')
    }
    await discard(response)
    if (response.status >= 400) return httpFailure(response.status)
    return { ok: true, status: response.status }
  } catch (error) {
    signal?.throwIfAborted()
    if (
      error instanceof EgressRefusedError ||
      toError(error).message.startsWith('Redirect blocked')
    ) {
      return failure(
        'blocked',
        'This link redirects to an address the agent is not allowed to reach.'
      )
    }
    const code = (error as { code?: unknown }).code
    if (code === 'ETIMEDOUT') {
      return failure('timeout', 'This page did not answer within 8 seconds.')
    }
    logger.info('Test link did not answer', { error: toError(error).message })
    return failure('unreachable', 'This page could not be reached.')
  }
}
