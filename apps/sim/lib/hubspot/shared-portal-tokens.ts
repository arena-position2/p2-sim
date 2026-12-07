import { db } from '@sim/db'
import { accountTokens } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq } from 'drizzle-orm'
import { CredentialRevokedError } from '@/lib/oauth/credential-revoked'
import { refreshOAuthToken } from '@/lib/oauth/refresh.server'
import { isCredentialRevocationError } from '@/lib/oauth/refresh-error-codes'
import {
  clearDeadFlag,
  getRecentTerminalError,
  markCredentialDead,
} from '@/lib/oauth/terminal-errors'

const logger = createLogger('HubSpotSharedPortalTokens')

/** Match the credential-service access-token refresh headroom. */
const ACCESS_TOKEN_REFRESH_WINDOW_MS = 5 * 60 * 1000

type SharedPortalCredential = {
  id?: string
  providerId?: string
  alias?: string | null
  accessToken?: string | null
  refreshToken?: string | null
  accessTokenExpiresAt?: Date | string | null
}

function resolveAlias(credential: SharedPortalCredential): string | undefined {
  const alias = typeof credential.alias === 'string' ? credential.alias.trim() : ''
  return alias || undefined
}

function isExpiring(expiresAt: Date | string | null | undefined, now = new Date()): boolean {
  if (expiresAt == null) return true
  const at = expiresAt instanceof Date ? expiresAt : new Date(expiresAt)
  return at.getTime() <= now.getTime() + ACCESS_TOKEN_REFRESH_WINDOW_MS
}

async function isSharedPortalRow(credential: SharedPortalCredential): Promise<boolean> {
  if (credential.providerId !== 'hubspot' || typeof credential.id !== 'string' || !credential.id) {
    return false
  }
  const [row] = await db
    .select({ id: accountTokens.id })
    .from(accountTokens)
    .where(eq(accountTokens.id, credential.id))
    .limit(1)
  return Boolean(row)
}

async function rotateChain(params: {
  accountId: string
  expectedRefreshToken: string
  accessToken: string
  accessTokenExpiresAt: Date
  nextRefreshToken?: string
  refreshTokenExpiresAt?: Date
}): Promise<boolean> {
  const updateData: Record<string, unknown> = {
    accessToken: params.accessToken,
    accessTokenExpiresAt: params.accessTokenExpiresAt,
    updatedAt: new Date(),
  }
  if (params.nextRefreshToken && params.nextRefreshToken !== params.expectedRefreshToken) {
    updateData.refreshToken = params.nextRefreshToken
  }
  if (params.refreshTokenExpiresAt) {
    updateData.refreshTokenExpiresAt = params.refreshTokenExpiresAt
  }

  const rotated = await db
    .update(accountTokens)
    .set(updateData)
    .where(
      and(
        eq(accountTokens.id, params.accountId),
        eq(accountTokens.refreshToken, params.expectedRefreshToken)
      )
    )
    .returning({ id: accountTokens.id })

  return rotated.length > 0
}

/**
 * Handles Arena HubSpot shared-portal credentials (`account_tokens`) outside the
 * upstream `account` refresh path so sync merges stay small.
 *
 * @returns A token result when this credential is a shared portal; `null` to
 *   fall through to the normal credential-service refresh.
 */
export async function refreshHubSpotSharedPortalIfNeeded(
  credential: SharedPortalCredential,
  options?: { requestId?: string; organizationId?: string }
): Promise<{ accessToken: string; refreshed: boolean } | null> {
  if (!(await isSharedPortalRow(credential))) {
    return null
  }

  const requestId = options?.requestId
  const accountId = credential.id as string
  const alias = resolveAlias(credential)
  const logContext = {
    ...(requestId ? { requestId } : {}),
    accountId,
    ...(alias ? { alias } : {}),
    providerId: 'hubspot',
  }

  if (credential.accessToken && !isExpiring(credential.accessTokenExpiresAt)) {
    return { accessToken: credential.accessToken, refreshed: false }
  }

  if (!credential.refreshToken) {
    throw new Error('OAuth access token expired and cannot be refreshed; reconnect the account')
  }

  const deadCode = await getRecentTerminalError(accountId)
  if (deadCode) {
    logger.warn('Skipping HubSpot shared-portal refresh: credential recently failed', {
      ...logContext,
      errorCode: deadCode,
    })
    throw new Error('Failed to refresh token')
  }

  const result = await refreshOAuthToken(
    'hubspot',
    credential.refreshToken,
    alias,
    options?.organizationId
  )

  if (!result.ok) {
    const { errorCode } = result
    if (errorCode && isCredentialRevocationError(errorCode, 'hubspot')) {
      await markCredentialDead(accountId, errorCode)
      throw new CredentialRevokedError(
        `The hubspot credential was revoked by the provider (${errorCode}). Reconnect it to continue.`,
        { providerId: 'hubspot', errorCode }
      )
    }
    if (errorCode) {
      await markCredentialDead(accountId, errorCode)
    }
    logger.error('Failed to refresh HubSpot shared-portal token', {
      ...logContext,
      errorCode,
      message: result.message,
    })
    throw new Error('Failed to refresh token')
  }

  const accessTokenExpiresAt = new Date(Date.now() + result.expiresIn * 1000)
  const rotated = await rotateChain({
    accountId,
    expectedRefreshToken: credential.refreshToken,
    accessToken: result.accessToken,
    accessTokenExpiresAt,
    nextRefreshToken: result.refreshToken,
    refreshTokenExpiresAt: result.refreshTokenExpiresIn
      ? new Date(Date.now() + result.refreshTokenExpiresIn * 1000)
      : undefined,
  })

  if (!rotated) {
    // Another writer won the race — use whatever is stored now if still fresh.
    const [stored] = await db
      .select({
        accessToken: accountTokens.accessToken,
        accessTokenExpiresAt: accountTokens.accessTokenExpiresAt,
      })
      .from(accountTokens)
      .where(eq(accountTokens.id, accountId))
      .limit(1)
    if (stored?.accessToken && !isExpiring(stored.accessTokenExpiresAt)) {
      return { accessToken: stored.accessToken, refreshed: true }
    }
    throw new Error('Failed to refresh token')
  }

  await clearDeadFlag(accountId)
  logger.info('Refreshed HubSpot shared-portal access token', logContext)
  return { accessToken: result.accessToken, refreshed: true }
}
