import type {
  SemrushSubdomainAdCopiesParams,
  SemrushSubdomainAdCopiesResponse,
  SemrushSubdomainAdCopiesRow,
} from '@/tools/semrush/types'
import {
  buildSemrushUrl,
  normalizeLimit,
  readSemrushReport,
  SEMRUSH_ANALYTICS_URL,
} from '@/tools/semrush/utils'
import type { ToolConfig } from '@/tools/types'

const COLUMNS = ['Tt', 'Ds', 'Vu', 'Ur', 'Pc'] as const

export const semrushSubdomainAdCopiesTool: ToolConfig<
  SemrushSubdomainAdCopiesParams,
  SemrushSubdomainAdCopiesResponse
> = {
  id: 'semrush_subdomain_ad_copies',
  name: 'Semrush Subdomain Ad Copies',
  description: 'List the unique Google Ads creatives a subdomain runs.',
  version: '1.0.0',

  params: {
    apiKey: {
      type: 'string',
      required: true,
      visibility: 'user-only',
      description: 'Semrush API key',
    },
    subdomain: {
      type: 'string',
      required: true,
      visibility: 'user-or-llm',
      description: 'Subdomain, such as blog.example.com.',
    },
    database: {
      type: 'string',
      required: true,
      visibility: 'user-or-llm',
      description:
        'Two-letter database code: us, uk, ca, au, de, fr, es, it, nl, br, mx, in, or jp. Not a country name.',
    },
    limit: {
      type: 'number',
      required: false,
      visibility: 'user-or-llm',
      description: 'Rows to return, from 1 to 100000. One response includes at most 100000 rows.',
    },
    offset: {
      type: 'number',
      required: false,
      visibility: 'user-or-llm',
      description: 'Rows to skip before the first returned row.',
    },
    displaySort: {
      type: 'string',
      required: false,
      visibility: 'user-or-llm',
      description: 'Sort order, for example pc_desc',
    },
    displayFilter: {
      type: 'string',
      required: false,
      visibility: 'user-or-llm',
      description: 'Semrush display_filter expression, for example +|Tt|Co|sale',
    },
  },

  request: {
    url: (params) =>
      buildSemrushUrl(SEMRUSH_ANALYTICS_URL, {
        apiKey: params.apiKey,
        type: 'subdomain_adwords_unique',
        columnCodes: COLUMNS,
        extra: {
          subdomain: params.subdomain,
          database: params.database,
          display_limit: normalizeLimit(params.limit, 50),
          display_offset: params.offset,
          display_sort: params.displaySort,
          display_filter: params.displayFilter,
        },
      }),
    method: 'GET',
    headers: () => ({ Accept: 'text/csv' }),
  },

  transformResponse: async (response: Response) => {
    const rows = await readSemrushReport<SemrushSubdomainAdCopiesRow>(response, COLUMNS)

    return {
      success: true,
      output: { ads: rows },
    }
  },

  outputs: {
    ads: {
      type: 'array',
      description: 'Unique ad creatives the subdomain runs',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Ad or product title',
            optional: true,
            nullable: true,
          },
          description: {
            type: 'string',
            description: 'Ad text',
            optional: true,
            nullable: true,
          },
          visibleUrl: {
            type: 'string',
            description: 'Display URL shown in the ad',
            optional: true,
            nullable: true,
          },
          url: {
            type: 'string',
            description: 'URL of the ranking or advertised page',
            optional: true,
            nullable: true,
          },
          numberOfKeywords: {
            type: 'number',
            description: 'Number of keywords the ad runs on',
            optional: true,
            nullable: true,
          },
        },
      },
    },
  },
}
