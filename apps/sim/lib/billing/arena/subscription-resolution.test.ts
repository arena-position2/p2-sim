/**
 * @vitest-environment node
 */
import { resetEnvFlagsMock, resetEnvMock, setEnv, setEnvFlags } from '@sim/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { STARTER_PLAN } from '@/lib/billing/arena/constants'
import {
  applyArenaOrganizationSubscriptionPolicy,
  checkArenaStarterPlan,
} from '@/lib/billing/arena/subscription-resolution'

const expiredStarter = {
  plan: STARTER_PLAN,
  status: 'active',
  periodEnd: new Date(Date.now() - 86_400_000),
}

const activeStarter = {
  plan: STARTER_PLAN,
  status: 'active',
  periodEnd: new Date(Date.now() + 86_400_000 * 30),
}

describe('applyArenaOrganizationSubscriptionPolicy', () => {
  afterEach(() => {
    resetEnvFlagsMock()
    resetEnvMock()
  })

  it('leaves subscriptions unchanged when Arena billing is off', () => {
    setEnvFlags({ isBillingEnabled: false })
    expect(applyArenaOrganizationSubscriptionPolicy(expiredStarter)).toEqual(expiredStarter)
    expect(checkArenaStarterPlan(activeStarter)).toBe(false)
  })

  it('hides an expired Starter and keeps every other plan', () => {
    setEnvFlags({ isBillingEnabled: true })
    setEnv({ ARENA_BILLING_ENABLED: undefined })
    expect(applyArenaOrganizationSubscriptionPolicy(expiredStarter)).toBeNull()
    expect(applyArenaOrganizationSubscriptionPolicy(activeStarter)).toEqual(activeStarter)
    const pro = { plan: 'pro', status: 'active', periodEnd: expiredStarter.periodEnd }
    expect(applyArenaOrganizationSubscriptionPolicy(pro)).toEqual(pro)
    expect(checkArenaStarterPlan(activeStarter)).toBe(true)
    expect(checkArenaStarterPlan(expiredStarter)).toBe(false)
  })
})
