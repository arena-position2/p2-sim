/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  buildCreditsBannerPresentation,
  classifyCreditsBannerReason,
  pickOrgBillingWorkspaceId,
} from '@/lib/billing/arena/credits-banner'

describe('pickOrgBillingWorkspaceId', () => {
  it('returns null when there are no shared workspaces', () => {
    expect(pickOrgBillingWorkspaceId([], 'Acme')).toBeNull()
  })

  it('returns the only shared workspace', () => {
    expect(pickOrgBillingWorkspaceId([{ id: 'ws-1', name: 'Other' }], 'Acme')).toBe('ws-1')
  })

  it('prefers the workspace whose name contains the organization name', () => {
    expect(
      pickOrgBillingWorkspaceId(
        [
          { id: 'ws-old', name: 'Shared Ops' },
          { id: 'ws-named', name: 'Acme Workspace' },
        ],
        'Acme'
      )
    ).toBe('ws-named')
  })

  it('falls back to the oldest shared workspace when no name matches', () => {
    expect(
      pickOrgBillingWorkspaceId(
        [
          { id: 'ws-old', name: 'Shared Ops' },
          { id: 'ws-new', name: 'Delivery' },
        ],
        'Acme'
      )
    ).toBe('ws-old')
  })
})

describe('classifyCreditsBannerReason', () => {
  it('prioritizes starter expiry over a zero usage limit', () => {
    expect(
      classifyCreditsBannerReason({
        subscriptionState: 'starter_expired',
        usageExceeded: true,
      })
    ).toBe('starter_expired')
  })

  it('prioritizes a lapsed paid plan over usage exhaustion', () => {
    expect(
      classifyCreditsBannerReason({
        subscriptionState: 'lapsed',
        usageExceeded: true,
      })
    ).toBe('plan_lapsed')
  })

  it('reports credits exhausted on an active plan', () => {
    expect(
      classifyCreditsBannerReason({
        subscriptionState: 'active',
        usageExceeded: true,
      })
    ).toBe('credits_exhausted')
  })

  it('hides the banner when the plan is fine and usage is under the limit', () => {
    expect(
      classifyCreditsBannerReason({
        subscriptionState: 'active',
        usageExceeded: false,
      })
    ).toBe('none')
  })
})

describe('buildCreditsBannerPresentation', () => {
  it('hides the banner when there is no blocking reason', () => {
    expect(
      buildCreditsBannerPresentation({
        reason: 'none',
        canManageBilling: true,
        billingHref: 'https://agent.example/workspace/ws/settings/arena-billing',
      })
    ).toEqual({
      showBanner: false,
      reason: 'none',
      message: null,
      action: null,
    })
  })

  it('gives admins a billing CTA when credits are exhausted', () => {
    expect(
      buildCreditsBannerPresentation({
        reason: 'credits_exhausted',
        canManageBilling: true,
        billingHref: 'https://agent.example/workspace/ws/settings/arena-billing',
      })
    ).toEqual({
      showBanner: true,
      reason: 'credits_exhausted',
      message: 'Your credits have expired. Agents are paused until you add more credits.',
      action: {
        label: 'Go to Billing',
        href: 'https://agent.example/workspace/ws/settings/arena-billing',
      },
    })
  })

  it('asks non-admins to contact an admin with no CTA', () => {
    expect(
      buildCreditsBannerPresentation({
        reason: 'credits_exhausted',
        canManageBilling: false,
        billingHref: 'https://agent.example/workspace/ws/settings/arena-billing',
      })
    ).toEqual({
      showBanner: true,
      reason: 'credits_exhausted',
      message: 'Your credits have expired. Please contact your admin to add more credits.',
      action: null,
    })
  })

  it('uses starter-ended copy for expired Starter', () => {
    expect(
      buildCreditsBannerPresentation({
        reason: 'starter_expired',
        canManageBilling: true,
        billingHref: 'https://agent.example/workspace/ws/settings/arena-billing',
      }).message
    ).toBe('Your Starter plan has ended. Agents are paused until you upgrade.')
  })

  it('omits the CTA when no billing workspace was resolved', () => {
    expect(
      buildCreditsBannerPresentation({
        reason: 'credits_exhausted',
        canManageBilling: true,
        billingHref: null,
      }).action
    ).toBeNull()
  })
})
