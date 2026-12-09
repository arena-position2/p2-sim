/**
 * @vitest-environment node
 */
import { resetDbChainMock } from '@sim/testing'
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { GET } from '@/app/api/tools/arena/overall-client-summary/route'

describe('GET /api/tools/arena/overall-client-summary', () => {
  beforeEach(() => {
    resetDbChainMock()
  })

  it('returns an empty summary when the client has no stored run', async () => {
    const response = await GET(
      new NextRequest(
        'http://localhost/api/tools/arena/overall-client-summary?cid=client-1&type=daily'
      )
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      success: true,
      data: {
        client_id: 'client-1',
        message: 'No overall client summary data found for this client and type',
        summaries: [],
      },
    })
  })
})
