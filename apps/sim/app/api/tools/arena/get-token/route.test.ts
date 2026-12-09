/**
 * @vitest-environment node
 */
import { authMockFns, queueTableRows, resetDbChainMock, schemaMock } from '@sim/testing'
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getHumanArenaAccessToken = vi.hoisted(() => vi.fn())

vi.mock('@/lib/arena/tokens', () => ({
  getHumanArenaAccessToken,
}))

import { GET } from '@/app/api/tools/arena/get-token/route'

describe('GET /api/tools/arena/get-token', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetDbChainMock()
    authMockFns.mockGetSession.mockResolvedValue({ user: { id: 'user-1' } })
  })

  it('rejects a user whose email is not position2.com', async () => {
    queueTableRows(schemaMock.user, [{ email: 'person@example.com', name: 'Person' }])
    const response = await GET(new NextRequest('http://localhost/api/tools/arena/get-token'))
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({
      found: false,
      reason: 'Only @position2.com users are allowed',
    })
  })

  it('reports a missing Arena token', async () => {
    queueTableRows(schemaMock.user, [{ email: 'person@position2.com', name: 'Person' }])
    queueTableRows(schemaMock.userArenaDetails, [{ timezone: null, persona: null }])
    getHumanArenaAccessToken.mockResolvedValue(null)
    const response = await GET(new NextRequest('http://localhost/api/tools/arena/get-token'))
    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({
      found: false,
      reason: 'Arena token not found for user',
    })
  })

  it('returns the Arena token for a position2 user', async () => {
    queueTableRows(schemaMock.user, [{ email: 'person@position2.com', name: 'Person' }])
    queueTableRows(schemaMock.userArenaDetails, [{ timezone: 'Asia/Kolkata', persona: 'pm' }])
    getHumanArenaAccessToken.mockResolvedValue('arena-token')
    const response = await GET(new NextRequest('http://localhost/api/tools/arena/get-token'))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      found: true,
      userId: 'user-1',
      name: 'Person',
      email: 'person@position2.com',
      arenaToken: 'arena-token',
      timezone: 'Asia/Kolkata',
      persona: 'pm',
    })
  })
})
