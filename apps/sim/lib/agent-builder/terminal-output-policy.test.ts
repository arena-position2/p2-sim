import { describe, expect, it } from 'vitest'
import {
  evaluateTerminalOutputPolicy,
  inferTerminalOutputKind,
  responseBlockEditorPreferenceIssues,
  responseBlockHasConfiguredBody,
} from './terminal-output-policy'

describe('inferTerminalOutputKind', () => {
  it('reads explicit structured kind', () => {
    expect(
      inferTerminalOutputKind('**Output kind:** structured\n**Workflow terminal:** Response')
    ).toBe('structured')
  })

  it('reads explicit text kind', () => {
    expect(inferTerminalOutputKind('**Output kind:** text\n**Workflow terminal:** Agent')).toBe(
      'text'
    )
  })

  it('infers structured from list keys and example json', () => {
    expect(
      inferTerminalOutputKind(`## 3. Inputs & Outputs
List location: briefs
\`\`\`json
{"briefs":[{"title":"a"}]}
\`\`\`
`)
    ).toBe('structured')
  })
})

describe('responseBlockHasConfiguredBody', () => {
  it('accepts non-empty JSON data', () => {
    expect(
      responseBlockHasConfiguredBody({
        dataMode: { value: 'json' },
        data: { value: '{"briefs":[]}' },
      })
    ).toBe(true)
  })

  it('rejects empty body', () => {
    expect(
      responseBlockHasConfiguredBody({
        dataMode: { value: 'json' },
        data: { value: '' },
        builderData: { value: [] },
      })
    ).toBe(false)
  })
})

describe('responseBlockEditorPreferenceIssues', () => {
  it('flags empty Editor body', () => {
    const issues = responseBlockEditorPreferenceIssues('Response', {
      dataMode: { value: 'json' },
      data: { value: '' },
      builderData: { value: [] },
    })
    expect(issues[0]).toMatch(/empty body|Editor/i)
  })

  it('soft-warns when only Builder mode is configured', () => {
    const issues = responseBlockEditorPreferenceIssues('Response', {
      dataMode: { value: 'structured' },
      builderData: { value: [{ name: 'briefs', type: 'array' }] },
      data: { value: '' },
    })
    expect(issues.some((issue) => /Editor|dataMode: json/i.test(issue))).toBe(true)
  })

  it('accepts Editor mode with JSON data', () => {
    expect(
      responseBlockEditorPreferenceIssues('Response', {
        dataMode: { value: 'json' },
        data: { value: '{"briefs":[]}' },
      })
    ).toEqual([])
  })
})

describe('evaluateTerminalOutputPolicy', () => {
  it('fails structured when the only sink is Agent', () => {
    const result = evaluateTerminalOutputPolicy(
      [
        { id: 'start', type: 'starter', name: 'Start', enabled: true, subBlocks: {} },
        { id: 'agent', type: 'agent', name: 'Agent', enabled: true, subBlocks: {} },
      ],
      [{ sourceBlockId: 'start', targetBlockId: 'agent' }],
      'structured'
    )
    expect(result.ok).toBe(false)
    expect(result.responseSinkIds).toEqual([])
    expect(result.issues[0]).toContain('Response')
  })

  it('fails structured when the only sink is Function', () => {
    const result = evaluateTerminalOutputPolicy(
      [
        { id: 'start', type: 'starter', name: 'Start', enabled: true, subBlocks: {} },
        { id: 'fn', type: 'function', name: 'Code', enabled: true, subBlocks: {} },
      ],
      [{ sourceBlockId: 'start', targetBlockId: 'fn' }],
      'structured'
    )
    expect(result.ok).toBe(false)
    expect(result.functionSinkIds).toEqual(['fn'])
  })

  it('passes structured with a Response sink in Editor mode', () => {
    const result = evaluateTerminalOutputPolicy(
      [
        { id: 'start', type: 'starter', name: 'Start', enabled: true, subBlocks: {} },
        { id: 'agent', type: 'agent', name: 'Agent', enabled: true, subBlocks: {} },
        {
          id: 'resp',
          type: 'response',
          name: 'Response',
          enabled: true,
          subBlocks: {
            dataMode: { value: 'json' },
            data: { value: '{"briefs":[]}' },
          },
        },
      ],
      [
        { sourceBlockId: 'start', targetBlockId: 'agent' },
        { sourceBlockId: 'agent', targetBlockId: 'resp' },
      ],
      'structured'
    )
    expect(result.ok).toBe(true)
    expect(result.responseSinkIds).toEqual(['resp'])
    expect(result.issues).toEqual([])
  })

  it('keeps structured ok but soft-warns Builder-only Response sinks', () => {
    const result = evaluateTerminalOutputPolicy(
      [
        { id: 'start', type: 'starter', name: 'Start', enabled: true, subBlocks: {} },
        {
          id: 'resp',
          type: 'response',
          name: 'Response',
          enabled: true,
          subBlocks: {
            dataMode: { value: 'structured' },
            builderData: { value: [{ name: 'title', type: 'string' }] },
          },
        },
      ],
      [{ sourceBlockId: 'start', targetBlockId: 'resp' }],
      'structured'
    )
    expect(result.ok).toBe(true)
    expect(result.issues.some((issue) => /Editor|dataMode: json/i.test(issue))).toBe(true)
  })

  it('passes text with an Agent sink', () => {
    const result = evaluateTerminalOutputPolicy(
      [
        { id: 'start', type: 'starter', name: 'Start', enabled: true, subBlocks: {} },
        { id: 'agent', type: 'agent', name: 'Agent', enabled: true, subBlocks: {} },
      ],
      [{ sourceBlockId: 'start', targetBlockId: 'agent' }],
      'text'
    )
    expect(result.ok).toBe(true)
    expect(result.agentSinkIds).toEqual(['agent'])
  })

  it('fails unknown when Function is the only sink', () => {
    const result = evaluateTerminalOutputPolicy(
      [
        { id: 'start', type: 'starter', name: 'Start', enabled: true, subBlocks: {} },
        { id: 'fn', type: 'function', name: 'Code', enabled: true, subBlocks: {} },
      ],
      [{ sourceBlockId: 'start', targetBlockId: 'fn' }],
      'unknown'
    )
    expect(result.ok).toBe(false)
    expect(result.issues[0]).toContain('Function')
  })
})
