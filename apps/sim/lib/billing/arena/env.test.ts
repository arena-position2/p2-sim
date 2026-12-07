/**
 * @vitest-environment node
 */
import { resetEnvFlagsMock, resetEnvMock, setEnv, setEnvFlags } from '@sim/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { isArenaBilling } from '@/lib/billing/arena/env'

describe('isArenaBilling', () => {
  afterEach(() => {
    resetEnvFlagsMock()
    resetEnvMock()
  })

  it('stays off when billing is disabled', () => {
    setEnvFlags({ isBillingEnabled: false })
    setEnv({ ARENA_BILLING_ENABLED: true })
    expect(isArenaBilling()).toBe(false)
  })

  it('follows an explicit Arena billing flag when billing is on', () => {
    setEnvFlags({ isBillingEnabled: true })
    setEnv({ ARENA_BILLING_ENABLED: undefined })
    expect(isArenaBilling()).toBe(true)
    setEnv({ ARENA_BILLING_ENABLED: false })
    expect(isArenaBilling()).toBe(false)
    setEnv({ ARENA_BILLING_ENABLED: true })
    expect(isArenaBilling()).toBe(true)
  })
})
