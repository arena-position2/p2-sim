/**
 * @vitest-environment node
 */
import { dbChainMockFns, queueTableRows, resetDbChainMock } from '@sim/testing/mocks/database.mock'
import { schemaMock } from '@sim/testing/mocks/schema.mock'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockIsArenaBilling } = vi.hoisted(() => ({
  mockIsArenaBilling: vi.fn(() => true),
}))

vi.mock('@/lib/billing/arena/env', () => ({
  isArenaBilling: mockIsArenaBilling,
}))

import { expireStarterSubscriptions } from '@/lib/billing/arena/expire-starter'

describe('expireStarterSubscriptions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetDbChainMock()
    mockIsArenaBilling.mockReturnValue(true)
    dbChainMockFns.returning.mockResolvedValue([{ id: 'sub-1' }])
  })

  it('no-ops when Arena billing is disabled', async () => {
    mockIsArenaBilling.mockReturnValue(false)
    await expect(expireStarterSubscriptions()).resolves.toEqual({
      scanned: 0,
      canceledSubscriptions: 0,
      zeroedOrgUsageLimits: 0,
    })
  })

  it('cancels an expired Starter and zeroes leftover org usage limit', async () => {
    queueTableRows(schemaMock.subscription, [
      {
        id: 'sub-1',
        referenceId: 'org-1',
        periodEnd: new Date('2026-10-02T09:26:35.169Z'),
      },
    ])
    queueTableRows(schemaMock.subscription, [])

    await expect(expireStarterSubscriptions()).resolves.toEqual({
      scanned: 1,
      canceledSubscriptions: 1,
      zeroedOrgUsageLimits: 1,
    })
    expect(dbChainMockFns.update).toHaveBeenCalled()
    expect(dbChainMockFns.set).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'canceled',
        cancelAtPeriodEnd: false,
      })
    )
    expect(dbChainMockFns.set).toHaveBeenCalledWith(
      expect.objectContaining({
        orgUsageLimit: '0',
      })
    )
  })

  it('cancels expired Starter but keeps org usage limit when a paid entitlement remains', async () => {
    queueTableRows(schemaMock.subscription, [
      {
        id: 'sub-1',
        referenceId: 'org-1',
        periodEnd: new Date('2026-10-02T09:26:35.169Z'),
      },
    ])
    queueTableRows(schemaMock.subscription, [{ id: 'sub-paid', plan: 'team_1950' }])

    await expect(expireStarterSubscriptions()).resolves.toEqual({
      scanned: 1,
      canceledSubscriptions: 1,
      zeroedOrgUsageLimits: 0,
    })
    expect(dbChainMockFns.set).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'canceled',
      })
    )
    expect(dbChainMockFns.set).not.toHaveBeenCalledWith(
      expect.objectContaining({
        orgUsageLimit: '0',
      })
    )
  })

  it('skips a row that was canceled concurrently', async () => {
    queueTableRows(schemaMock.subscription, [
      {
        id: 'sub-1',
        referenceId: 'org-1',
        periodEnd: new Date('2026-10-02T09:26:35.169Z'),
      },
    ])
    dbChainMockFns.returning.mockResolvedValueOnce([])

    await expect(expireStarterSubscriptions()).resolves.toEqual({
      scanned: 1,
      canceledSubscriptions: 0,
      zeroedOrgUsageLimits: 0,
    })
  })
})
