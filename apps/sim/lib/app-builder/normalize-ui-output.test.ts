import { describe, expect, it } from 'vitest'
import { normalizeUiOutput } from './normalize-ui-output'

describe('normalizeUiOutput', () => {
  it('lifts JSON object from Agent content string', () => {
    const result = normalizeUiOutput({
      content: JSON.stringify({ briefs: [{ id: '1', title: 'A' }] }),
      model: 'gpt-test',
      tokens: { total: 1 },
    })
    expect(result).toEqual({
      briefs: [{ id: '1', title: 'A' }],
      model: 'gpt-test',
      tokens: { total: 1 },
    })
  })

  it('unwraps Response { data, status, headers } to the data object', () => {
    const result = normalizeUiOutput({
      data: { briefs: [{ id: '1' }] },
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
    expect(result).toEqual({ briefs: [{ id: '1' }] })
  })

  it('leaves plain text content unchanged', () => {
    const input = { content: 'Hello world', model: 'gpt-test' }
    expect(normalizeUiOutput(input)).toEqual(input)
  })

  it('passes through flat Response body objects', () => {
    const input = { briefs: [{ id: '1' }] }
    expect(normalizeUiOutput(input)).toEqual(input)
  })
})
