import type {
  SemrushSubdomainOverviewAllParams,
  SemrushSubdomainOverviewAllResponse,
  SemrushSubdomainOverviewAllRow,
} from '@/tools/semrush/types'
import {
  buildSemrushUrl,
  normalizeLimit,
  readSemrushReport,
  SEMRUSH_ANALYTICS_URL,
} from '@/tools/semrush/utils'
import type { ToolConfig } from '@/tools/types'

const COLUMNS = ['Db', 'Dn', 'Rk', 'Or', 'Ot', 'Oc', 'Ad', 'At', 'Ac', 'Sh', 'Sv'] as const

export const semrushSubdomainOverviewAllTool: ToolConfig<
  SemrushSubdomainOverviewAllParams,
  SemrushSubdomainOverviewAllResponse
> = {
  id: 'semrush_subdomain_overview_all',
  name: 'Semrush Subdomain Overview (All Databases)',
  description:
    'Get organic and paid search totals for a subdomain across every regional Semrush database.',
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
      required: false,
      visibility: 'user-or-llm',
      description:
        'Optional two-letter database code to restrict the report, such as us. Not a country name.',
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
    displayDate: {
      type: 'string',
      required: false,
      visibility: 'user-or-llm',
      description: 'Historical month as YYYYMM15, for example 20231215. Omit for the latest month.',
    },
    displaySort: {
      type: 'string',
      required: false,
      visibility: 'user-or-llm',
      description: 'Sort order, for example rk_asc or ot_desc',
    },
  },

  request: {
    url: (params) =>
      buildSemrushUrl(SEMRUSH_ANALYTICS_URL, {
        apiKey: params.apiKey,
        type: 'subdomain_ranks',
        columnCodes: COLUMNS,
        extra: {
          subdomain: params.subdomain,
          database: params.database,
          display_limit: normalizeLimit(params.limit, 100),
          display_offset: params.offset,
          display_date: params.displayDate,
          display_sort: params.displaySort,
        },
      }),
    method: 'GET',
    headers: () => ({ Accept: 'text/csv' }),
  },

  transformResponse: async (response: Response) => {
    const rows = await readSemrushReport<SemrushSubdomainOverviewAllRow>(response, COLUMNS)

    return {
      success: true,
      output: { databases: rows },
    }
  },

  outputs: {
    databases: {
      type: 'array',
      description: 'One row of subdomain totals per regional database',
      items: {
        type: 'object',
        properties: {
          database: {
            type: 'string',
            description: 'Regional database the row belongs to',
            optional: true,
            nullable: true,
          },
          domain: {
            type: 'string',
            description: 'Domain name',
            optional: true,
            nullable: true,
          },
          rank: {
            type: 'number',
            description: 'Semrush popularity rating of the target, based on organic traffic',
            optional: true,
            nullable: true,
          },
          organicKeywords: {
            type: 'number',
            description: 'Keywords bringing users via the Google top 100 organic results',
            optional: true,
            nullable: true,
          },
          organicTraffic: {
            type: 'number',
            description: 'Traffic brought via the Google top 100 organic results',
            optional: true,
            nullable: true,
          },
          organicCost: {
            type: 'number',
            description: 'Estimated Google Ads price of the organic keywords',
            optional: true,
            nullable: true,
          },
          paidKeywords: {
            type: 'number',
            description: 'Keywords the target is buying in Google Ads',
            optional: true,
            nullable: true,
          },
          paidTraffic: {
            type: 'number',
            description: 'Traffic brought via paid search results',
            optional: true,
            nullable: true,
          },
          paidCost: {
            type: 'number',
            description: 'Estimated monthly Google Ads budget',
            optional: true,
            nullable: true,
          },
          plaKeywords: {
            type: 'number',
            description: 'Keywords used for product listing ads',
            optional: true,
            nullable: true,
          },
          plaUniques: {
            type: 'number',
            description: 'Number of unique product listing ads',
            optional: true,
            nullable: true,
          },
        },
      },
    },
  },
}
