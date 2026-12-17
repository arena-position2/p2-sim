import type {
  SemrushDomainPlaCopiesParams,
  SemrushDomainPlaCopiesResponse,
  SemrushDomainPlaCopiesRow,
} from '@/tools/semrush/types'
import {
  buildSemrushUrl,
  normalizeLimit,
  readSemrushReport,
  SEMRUSH_ANALYTICS_URL,
} from '@/tools/semrush/utils'
import type { ToolConfig } from '@/tools/types'

const COLUMNS = ['Tt', 'Pr', 'Sn', 'Ur'] as const

export const semrushDomainPlaCopiesTool: ToolConfig<
  SemrushDomainPlaCopiesParams,
  SemrushDomainPlaCopiesResponse
> = {
  id: 'semrush_domain_pla_copies',
  name: 'Semrush Domain PLA Copies',
  description:
    'List the unique product listing ads a domain runs, with product title, price, and shop name.',
  version: '1.0.0',

  params: {
    apiKey: {
      type: 'string',
      required: true,
      visibility: 'user-only',
      description: 'Semrush API key',
    },
    domain: {
      type: 'string',
      required: true,
      visibility: 'user-or-llm',
      description: 'Domain name, such as example.com.',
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
  },

  request: {
    url: (params) =>
      buildSemrushUrl(SEMRUSH_ANALYTICS_URL, {
        apiKey: params.apiKey,
        type: 'domain_shopping_unique',
        columnCodes: COLUMNS,
        extra: {
          domain: params.domain,
          database: params.database,
          display_limit: normalizeLimit(params.limit, 50),
          display_offset: params.offset,
        },
      }),
    method: 'GET',
    headers: () => ({ Accept: 'text/csv' }),
  },

  transformResponse: async (response: Response) => {
    const rows = await readSemrushReport<SemrushDomainPlaCopiesRow>(response, COLUMNS)

    return {
      success: true,
      output: { ads: rows },
    }
  },

  outputs: {
    ads: {
      type: 'array',
      description: 'Unique product listing ads the domain runs',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Ad or product title',
            optional: true,
            nullable: true,
          },
          productPrice: {
            type: 'number',
            description: 'Price of the promoted product',
            optional: true,
            nullable: true,
          },
          shopName: {
            type: 'string',
            description: 'Name of the shop running the product listing ad',
            optional: true,
            nullable: true,
          },
          url: {
            type: 'string',
            description: 'URL of the ranking or advertised page',
            optional: true,
            nullable: true,
          },
        },
      },
    },
  },
}
