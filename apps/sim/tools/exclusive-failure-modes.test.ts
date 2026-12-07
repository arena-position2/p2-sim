/**
 * @vitest-environment node
 */

import { resetEnvMock, setEnv } from '@sim/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { airweaveSearchTool } from '@/tools/airweave/search'
import { bingAdsQueryTool } from '@/tools/bing_ads/query'
import { facebookAdsQueryTool } from '@/tools/facebook_ads'
import { getFileTool } from '@/tools/figma/get_file'
import { executeGetP2UsersDirect } from '@/tools/p2_docs/get_p2_users'
import { semrushQueryTool } from '@/tools/semrush/query'
import { requireSkyvernApiKey } from '@/tools/skyvern/utils'
import { spyfuRequestTool } from '@/tools/spyfu/request'
import { normalizeUnipilePostPathId } from '@/tools/unipile/normalize_post_path_id'
import { parseUnipilePagedBody } from '@/tools/unipile/parse_paged_body'

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('exclusive integration failure modes', () => {
  afterEach(() => {
    resetEnvMock()
  })

  it('turns a LinkedIn activity URL into the post id Unipile accepts', () => {
    expect(
      normalizeUnipilePostPathId(
        'https://www.linkedin.com/feed/update/urn:li:activity:1234567890123/'
      )
    ).toBe('urn:li:activity:1234567890123')
  })

  it('treats a Unipile page without an item list as empty and keeps the paging cursor', () => {
    expect(
      parseUnipilePagedBody({
        items: { unexpected: true },
        paging: { cursor: 'page-2' },
      })
    ).toEqual({
      object: null,
      item_count: 0,
      items: [],
      cursor: 'page-2',
      paging: { cursor: 'page-2' },
      total_items: null,
      fetch_all: undefined,
      pages_fetched: undefined,
      truncated: undefined,
      truncation_reason: undefined,
    })
  })

  it('refuses a Skyvern call when no API key is configured', () => {
    expect(() => requireSkyvernApiKey('  ')).toThrow('Skyvern API key is required')
  })

  it('refuses a Semrush report that has no domain or URL', () => {
    const url = semrushQueryTool.request.url
    expect(typeof url).toBe('function')
    if (typeof url !== 'function') return
    expect(() => url({ apiKey: 'key', operation: 'domain_organic' })).toThrow(
      'Semrush requires a valid URL or domain'
    )
  })

  it('returns the SpyFu error body when the API rejects the request', async () => {
    setEnv({ SPYFU_API_USER_ID: 'spyfu-user', SPYFU_API_PASSWORD: 'spyfu-pass' })
    const result = await spyfuRequestTool.transformResponse?.(
      jsonResponse({ message: 'Invalid domain' }, 400),
      { operationId: 'domain_stats.get_latest_domain_stats', domain: 'example.com' }
    )

    expect(result).toMatchObject({
      success: false,
      error: 'Invalid domain',
    })
  })

  it('surfaces a Figma error status instead of an empty file', async () => {
    await expect(
      getFileTool.transformResponse?.(jsonResponse({ message: 'File not found' }, 404))
    ).rejects.toThrow('Figma API error: 404')
  })

  it('returns a failed Bing Ads result when the query is rejected', async () => {
    const result = await bingAdsQueryTool.transformResponse?.(
      new Response('account missing', { status: 403 }),
      { account: 'main', query: 'campaigns' }
    )

    expect(result).toMatchObject({
      success: false,
      error: 'Bing Ads API request failed: 403 - account missing',
    })
  })

  it('returns a failed Facebook Ads result when the query is rejected', async () => {
    const result = await facebookAdsQueryTool.transformResponse?.(
      new Response('token expired', { status: 401 }),
      { query: 'campaigns' }
    )

    expect(result).toMatchObject({
      success: false,
      error: 'Facebook Ads API request failed: 401 - token expired',
    })
  })

  it('returns the Airweave error detail when search is rejected', async () => {
    const result = await airweaveSearchTool.transformResponse?.(
      jsonResponse({ detail: 'Collection not found' }, 404)
    )

    expect(result).toEqual({
      success: false,
      output: { results: [] },
      error: 'Collection not found',
    })
  })

  it('returns no team members when the P2 filter matches nobody', async () => {
    const result = await executeGetP2UsersDirect({ filter: 'not-a-person' })
    expect(result.output.total).toBe(0)
    expect(result.output.users).toEqual([])
  })
})
