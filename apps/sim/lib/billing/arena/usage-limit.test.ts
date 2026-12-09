/**
 * @vitest-environment node
 */

import { db } from '@sim/db'
import {
  queueTableRows,
  resetDbChainMock,
  resetEnvFlagsMock,
  resetEnvMock,
  schemaMock,
  setEnv,
  setEnvFlags,
} from '@sim/testing'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { STARTER_PLAN, STARTER_USAGE_LIMIT_DOLLARS } from '@/lib/billing/arena/constants'
import { resolveArenaStarterOrgUsageLimit } from '@/lib/billing/arena/usage-limit'

const activeEnd = new Date(Date.now() + 86_400_000 * 30)
const expiredEnd = new Date(Date.now() - 86_400_000)

describe('resolveArenaStarterOrgUsageLimit', () => {
  beforeEach(() => {
    resetDbChainMock()
    setEnvFlags({ isBillingEnabled: true })
    setEnv({ ARENA_BILLING_ENABLED: undefined })
  })

  afterEach(() => {
    resetEnvFlagsMock()
    resetEnvMock()
  })

  it('does not apply the Starter cap to other plans or when Arena billing is off', async () => {
    expect(await resolveArenaStarterOrgUsageLimit('org-1', 'pro', 40, db)).toBeNull()
    setEnvFlags({ isBillingEnabled: false })
    expect(await resolveArenaStarterOrgUsageLimit('org-1', STARTER_PLAN, 40, db)).toBeNull()
  })

  it('returns a zero limit when Starter is missing or expired', async () => {
    queueTableRows(schemaMock.subscription, [])
    expect(await resolveArenaStarterOrgUsageLimit('org-1', STARTER_PLAN, 40, db)).toEqual({
      limit: 0,
      minimum: 0,
    })

    queueTableRows(schemaMock.subscription, [
      { plan: STARTER_PLAN, status: 'active', periodEnd: expiredEnd },
    ])
    expect(await resolveArenaStarterOrgUsageLimit('org-1', STARTER_PLAN, 40, db)).toEqual({
      limit: 0,
      minimum: 0,
    })
  })

  it('uses the Starter cap when the stored org limit is missing or zero', async () => {
    queueTableRows(schemaMock.subscription, [
      { plan: STARTER_PLAN, status: 'active', periodEnd: activeEnd },
    ])
    queueTableRows(schemaMock.organization, [{ orgUsageLimit: null }])
    expect(await resolveArenaStarterOrgUsageLimit('org-1', STARTER_PLAN, 0, db)).toEqual({
      limit: STARTER_USAGE_LIMIT_DOLLARS,
      minimum: STARTER_USAGE_LIMIT_DOLLARS,
    })

    queueTableRows(schemaMock.subscription, [
      { plan: STARTER_PLAN, status: 'active', periodEnd: activeEnd },
    ])
    queueTableRows(schemaMock.organization, [{ orgUsageLimit: null }])
    expect(await resolveArenaStarterOrgUsageLimit('org-1', STARTER_PLAN, 40, db)).toEqual({
      limit: 40,
      minimum: 40,
    })
  })
})
