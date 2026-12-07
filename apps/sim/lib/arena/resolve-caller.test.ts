/**
 * @vitest-environment node
 */
import { authMockFns, queueTableRows, resetDbChainMock, schemaMock } from '@sim/testing'
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const verifyInternalToken = vi.hoisted(() => vi.fn())

vi.mock('@/lib/auth/internal', () => ({
  verifyInternalToken,
}))

import { resolveArenaCaller } from '@/lib/arena/resolve-caller'

function request(url: string, headers?: Record<string, string>): NextRequest {
  return new NextRequest(url, { headers })
}

describe('resolveArenaCaller', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetDbChainMock()
    authMockFns.mockGetSession.mockResolvedValue(null)
    verifyInternalToken.mockResolvedValue({ valid: false })
  })

  it('rejects a userId query that does not match the session', async () => {
    authMockFns.mockGetSession.mockResolvedValue({ user: { id: 'user-1' } })
    const result = await resolveArenaCaller(
      request('http://localhost/api/tools/arena/get-my-tasks?userId=other-user')
    )
    expect(result).toEqual({ found: false, reason: 'userId param must match logged-in user' })
  })

  it('rejects a session user whose email is not position2.com', async () => {
    authMockFns.mockGetSession.mockResolvedValue({ user: { id: 'user-1' } })
    queueTableRows(schemaMock.user, [{ email: 'person@example.com', name: 'Person' }])
    const result = await resolveArenaCaller(
      request('http://localhost/api/tools/arena/get-my-tasks')
    )
    expect(result).toEqual({
      found: false,
      reason: 'User not found or email domain not allowed',
    })
  })

  it('resolves a position2 session user as the human caller', async () => {
    authMockFns.mockGetSession.mockResolvedValue({ user: { id: 'user-1' } })
    queueTableRows(schemaMock.user, [{ email: 'person@position2.com', name: 'Person' }])
    queueTableRows(schemaMock.userArenaDetails, [{ timezone: 'Asia/Kolkata', persona: 'pm' }])
    const result = await resolveArenaCaller(
      request('http://localhost/api/tools/arena/get-my-tasks'),
      'wf-1'
    )
    expect(result).toEqual({
      found: true,
      caller: {
        mode: 'human',
        userId: 'user-1',
        email: 'person@position2.com',
        name: 'Person',
        timezone: 'Asia/Kolkata',
        persona: 'pm',
        workflowId: 'wf-1',
        executionId: undefined,
        triggerType: undefined,
      },
    })
  })

  it('rejects schedule runs whose workflow has no owner', async () => {
    queueTableRows(schemaMock.workflow, [])
    const result = await resolveArenaCaller(
      request('http://localhost/api/tools/arena/get-my-tasks?triggerType=schedule'),
      'wf-missing'
    )
    expect(result).toEqual({ found: false, reason: 'Workflow not found or has no owner' })
  })
})
