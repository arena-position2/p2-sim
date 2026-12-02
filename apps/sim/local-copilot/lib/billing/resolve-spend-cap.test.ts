/**
 * @vitest-environment node
 *
 * Protects the Local Copilot spend gate from reverting to a personal-only
 * usage check that ignores workspace org attribution (expired Arena Starter
 * would keep working on free/personal headroom).
 */
import {
  billingAttributionMock,
  billingAttributionMockFns,
} from '@sim/testing/mocks/billing-attribution.mock'
import { resetEnvFlagsMock, setEnvFlags } from '@sim/testing/mocks/env-flags.mock'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/billing/core/billing-attribution', () => billingAttributionMock)

import { resolveLocalCopilotSpendCap } from '@/local-copilot/lib/billing/resolve-spend-cap'

const attribution = {
  actorUserId: 'user-1',
  workspaceId: 'ws-1',
  organizationId: 'org-1',
  billedAccountUserId: 'owner-1',
  billingEntity: { type: 'organization' as const, id: 'org-1' },
  billingPeriod: {
    start: '2026-12-01T00:00:00.000Z',
    end: '2027-01-01T00:00:00.000Z',
  },
  payerSubscription: null,
}

describe('resolveLocalCopilotSpendCap', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetEnvFlagsMock()
    setEnvFlags({ isBillingEnabled: true, isHosted: true })
    billingAttributionMockFns.mockResolveBillingAttribution.mockResolvedValue(attribution)
    billingAttributionMockFns.mockCheckAttributedUsageLimits.mockResolvedValue({
      isExceeded: false,
      payerUsage: { currentUsage: 12, limit: 100 },
    })
  })

  afterEach(() => {
    resetEnvFlagsMock()
  })

  it('refuses an exceeded attributed org limit (expired Starter / zeroed pool)', async () => {
    billingAttributionMockFns.mockCheckAttributedUsageLimits.mockResolvedValue({
      isExceeded: true,
      message: 'Organization usage limit exceeded',
      payerUsage: { currentUsage: 0, limit: 0 },
    })

    await expect(
      resolveLocalCopilotSpendCap({
        userId: 'user-1',
        workspaceId: 'ws-1',
        billingAttribution: attribution,
      })
    ).resolves.toEqual({
      isExceeded: true,
      currentUsage: 0,
      limit: 0,
      message: 'Organization usage limit exceeded',
    })

    expect(billingAttributionMockFns.mockCheckAttributedUsageLimits).toHaveBeenCalledWith(
      attribution
    )
    expect(billingAttributionMockFns.mockResolveBillingAttribution).not.toHaveBeenCalled()
  })

  it('resolves workspace attribution when mothership did not pass a snapshot', async () => {
    await expect(
      resolveLocalCopilotSpendCap({
        userId: 'user-1',
        workspaceId: 'ws-1',
      })
    ).resolves.toEqual({
      isExceeded: false,
      currentUsage: 12,
      limit: 100,
    })

    expect(billingAttributionMockFns.mockResolveBillingAttribution).toHaveBeenCalledWith({
      actorUserId: 'user-1',
      workspaceId: 'ws-1',
    })
    expect(billingAttributionMockFns.mockCheckAttributedUsageLimits).toHaveBeenCalledWith(
      attribution
    )
  })

  it('fails closed when the attributed usage check throws', async () => {
    billingAttributionMockFns.mockCheckAttributedUsageLimits.mockRejectedValue(
      new Error('usage read failed')
    )

    await expect(
      resolveLocalCopilotSpendCap({
        userId: 'user-1',
        billingAttribution: attribution,
      })
    ).resolves.toMatchObject({
      isExceeded: true,
      limit: 0,
    })
  })

  it('skips billing when billing is disabled', async () => {
    setEnvFlags({ isBillingEnabled: false })

    await expect(
      resolveLocalCopilotSpendCap({
        userId: 'user-1',
        workspaceId: 'ws-1',
      })
    ).resolves.toMatchObject({
      isExceeded: false,
      limit: Number.POSITIVE_INFINITY,
    })
    expect(billingAttributionMockFns.mockCheckAttributedUsageLimits).not.toHaveBeenCalled()
  })
})
