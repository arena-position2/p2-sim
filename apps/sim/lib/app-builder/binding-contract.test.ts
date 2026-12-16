import { describe, expect, it } from 'vitest'
import {
  buildBindingContract,
  formatBindingContractInstruction,
  readBindingContractIssues,
  resolveResponseSample,
} from './binding-contract'

const agentSample = JSON.stringify({
  success: true,
  output: {
    content: JSON.stringify({
      briefs: [{ id: 'brief-1', title: 'Dock guide', heading: 'Keep desk', brief: 'Check dock.' }],
      competitors_found: ['hp.com', 'asus.com'],
    }),
    model: 'gpt-test',
    tokens: { total: 10 },
  },
})

const responseEnvelopeSample = JSON.stringify({
  success: true,
  output: {
    data: {
      briefs: [{ id: 'b1', title: 'One' }],
      summary: 'ok',
    },
    status: 200,
    headers: {},
  },
})

const agentProseSample = JSON.stringify({
  success: true,
  executionId: '7da661fc-a2fa-4928-854c-01c6c335253a',
  output: {
    content:
      'A **stock** is ownership in a company. A **bond** is a loan that pays interest.',
    model: 'gpt-6-luna',
    tokens: { input: 743, output: 50, total: 793 },
    toolCalls: { list: [], count: 0 },
    providerTiming: { duration: 783 },
    cost: { total: 0.0000993 },
  },
  metadata: { duration: 845 },
})

describe('buildBindingContract', () => {
  it('ranks object-row briefs as primary and demotes string arrays from card lists', () => {
    const contract = buildBindingContract(agentSample)
    expect(contract).not.toBeNull()
    expect(contract?.defaultTarget).toBe('/data/result')
    expect(contract?.unwrappedJsonStrings).toBe(true)
    expect(contract?.primaryList?.statePath).toBe('/data/result/briefs')
    expect(contract?.lists).toEqual([
      {
        key: 'briefs',
        statePath: '/data/result/briefs',
        itemKeys: ['brief', 'heading', 'id', 'title'],
        objectRows: true,
      },
    ])
    expect(contract?.fields.some((field) => field.key === 'competitors_found')).toBe(true)
    expect(contract?.forbiddenSiblingPaths).toEqual(
      expect.arrayContaining(['/data/briefs', '/data/competitors_found'])
    )
  })

  it('binds agent prose at output.content and skips model metadata', () => {
    const contract = buildBindingContract(agentProseSample)
    expect(contract?.primaryList).toBeNull()
    expect(contract?.fields).toEqual([
      { key: 'content', statePath: '/data/result/content', kind: 'scalar' },
    ])
    expect(contract?.rules.some((rule) => rule.includes('pick path "content"'))).toBe(true)
    expect(contract?.rules.some((rule) => rule.includes('Do not render this object as cards'))).toBe(
      true
    )
    expect(contract?.fields.some((field) => field.key === 'model' || field.key === 'tokens')).toBe(
      false
    )
  })

  it('builds paths from Response data envelope after normalize', () => {
    const contract = buildBindingContract(responseEnvelopeSample)
    expect(contract?.primaryList?.statePath).toBe('/data/result/briefs')
    expect(contract?.fields.some((field) => field.key === 'summary')).toBe(true)
  })
})

describe('formatBindingContractInstruction', () => {
  it('includes primary list and forbidden siblings for the generate LLM', () => {
    const contract = buildBindingContract(agentSample)
    expect(contract).not.toBeNull()
    const text = formatBindingContractInstruction(contract!)
    expect(text).toContain('PRIMARY list:')
    expect(text).toContain('/data/result/briefs')
    expect(text).toContain('FORBIDDEN')
    expect(text).toContain('/data/briefs')
    expect(text).toContain('string[]')
  })
})

describe('readBindingContractIssues', () => {
  it('flags invented sibling repeat paths', () => {
    const contract = buildBindingContract(agentSample)
    expect(contract).not.toBeNull()
    const issues = readBindingContractIssues(
      {
        root: 'page',
        elements: {
          page: {
            type: 'columns',
            props: {},
            children: ['cards'],
            repeat: { statePath: '/data/briefs', key: 'id' },
          },
        },
      },
      contract
    )
    expect(issues.some((issue) => issue.includes('/data/briefs'))).toBe(true)
  })

  it('allows primary list repeat under the target', () => {
    const contract = buildBindingContract(agentSample)
    const issues = readBindingContractIssues(
      {
        root: 'page',
        elements: {
          page: {
            type: 'columns',
            props: {},
            children: [],
            repeat: { statePath: '/data/result/briefs', key: 'id' },
          },
        },
      },
      contract
    )
    expect(issues).toEqual([])
  })

  it('flags wrong filterRows path args', () => {
    const contract = buildBindingContract(agentSample)
    const issues = readBindingContractIssues(
      {
        root: 'page',
        elements: {
          table: {
            type: 'data_table_sortable',
            props: {
              rows: {
                $computed: 'filterRows',
                args: {
                  rows: { $state: '/data/result' },
                  path: 'items',
                },
              },
            },
          },
        },
      },
      contract
    )
    expect(issues.some((issue) => issue.includes('path "items"'))).toBe(true)
  })

  it('allows filterRows path matching the primary list key', () => {
    const contract = buildBindingContract(agentSample)
    const issues = readBindingContractIssues(
      {
        root: 'page',
        elements: {
          table: {
            type: 'data_table_sortable',
            props: {
              rows: {
                $computed: 'filterRows',
                args: {
                  rows: { $state: '/data/result' },
                  path: 'briefs',
                },
              },
            },
          },
        },
      },
      contract
    )
    expect(issues).toEqual([])
  })
})

describe('resolveResponseSample', () => {
  it('prefers explicit responseSample over PRD fences', () => {
    const resolved = resolveResponseSample({
      responseSample: agentSample,
      prdText: 'Sample Response:\n```json\n{"output":{"x":1}}\n```',
    })
    expect(resolved).toBe(agentSample)
  })

  it('extracts Sample Response JSON from PRD text', () => {
    const resolved = resolveResponseSample({
      prdText: `# Workflow API\n\nSample Response (HTTP 200):\n\`\`\`json\n${agentSample}\n\`\`\`\n`,
    })
    expect(resolved).toBe(agentSample)
  })
})
