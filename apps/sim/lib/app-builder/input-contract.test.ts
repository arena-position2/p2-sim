import { describe, expect, it } from 'vitest'
import { buildInputContract, readInputContractIssues } from './input-contract'

const prd = `
## 3. Inputs & Outputs
| Field Name | Arena Type | Kind / Format | Required | Source | Example Value |
| --- | --- | --- | --- | --- | --- |
| query | string | text | yes | user | shoes |
| topic | string | text | no | user | hats |
`

describe('buildInputContract', () => {
  it('keeps curl keys, enriches them from the PRD table, and forbids unknown columns', () => {
    const contract = buildInputContract({
      prdText: prd,
      inputFields: [{ key: 'query', type: 'string' }],
    })
    expect(contract?.fromCurl).toBe(true)
    expect(contract?.fields).toEqual([
      {
        key: 'query',
        control: 'text',
        required: true,
        kind: 'text',
        example: 'shoes',
      },
    ])
    expect(contract?.forbiddenKeys).toEqual(['topic'])
  })

  it('uses the PRD table when the execute body has no input', () => {
    const contract = buildInputContract({ prdText: prd, inputFields: [] })
    expect(contract?.fromCurl).toBe(false)
    expect(contract?.fields.map((field) => field.key)).toEqual(['query', 'topic'])
    expect(contract?.forbiddenKeys).toEqual([])
  })
})

describe('readInputContractIssues', () => {
  const contract = buildInputContract({
    prdText: prd,
    inputFields: [{ key: 'query', type: 'string' }],
  })

  it('rejects a form bound to a name the execute input does not accept', () => {
    const issues = readInputContractIssues(
      {
        elements: {
          topic: {
            type: 'form_input',
            props: { value: { $bindState: '/form/topic' } },
          },
        },
      },
      contract
    )
    expect(issues.some((issue) => issue.includes('/form/topic'))).toBe(true)
    expect(issues.some((issue) => issue.includes('Required input "query"'))).toBe(true)
  })

  it('accepts the curl key and rejects an extra runEndpoint input', () => {
    expect(
      readInputContractIssues(
        {
          elements: {
            query: {
              type: 'form_input',
              props: { value: { $bindState: '/form/query' } },
            },
          },
        },
        contract
      )
    ).toEqual([])

    const extra = readInputContractIssues(
      {
        elements: {
          query: {
            type: 'form_input',
            props: { value: { $bindState: '/form/query' } },
            on: {
              press: {
                action: 'runEndpoint',
                params: { endpoint: 'run', input: { topic: 'hats' } },
              },
            },
          },
        },
      },
      contract
    )
    expect(extra.some((issue) => issue.includes('Form key "topic"'))).toBe(true)
  })
})
