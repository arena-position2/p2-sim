/**
 * @vitest-environment node
 */
import type { Spec } from '@json-render/core'
import { describe, expect, it } from 'vitest'
import {
  bindingContractForSpec,
  compileAgentUi,
  defaultAgentUiSlots,
  inputContractForSpec,
  readAgentUiSlots,
  readBackgroundScreenIssues,
  uiContractForSpec,
} from '@/lib/agent-builder/compile/ui'
import { type AgentSpec, agentSpecSchema } from '@/lib/agent-builder/spec'
import { readBindingContractIssues } from '@/lib/app-builder/binding-contract'
import { readInputContractIssues } from '@/lib/app-builder/input-contract'
import { readSpecIssues } from '@/lib/app-builder/spec-check'
import { readUiScreenIssues } from '@/lib/app-builder/ui-contract'

function makeSpec(overrides: Partial<AgentSpec>): AgentSpec {
  return agentSpecSchema.parse({
    version: 1,
    class: 'run-once',
    name: 'Lead scorer',
    goal: 'Score inbound leads.',
    successCriteria: 'Every lead gets a score.',
    primaryUser: 'Sales',
    nonGoals: [],
    inputs: [
      { key: 'company', label: 'Company', type: 'string', required: true },
      { key: 'budget', label: 'Budget', type: 'number', required: false },
    ],
    output: {
      kind: 'structured',
      schema: {
        type: 'object',
        properties: {
          total: { type: 'integer' },
          summary: { type: 'string' },
          leads: {
            type: 'array',
            items: {
              type: 'object',
              properties: { name: { type: 'string' }, score: { type: 'number' } },
            },
          },
        },
      },
      listPath: 'leads',
    },
    steps: [{ id: 'score', purpose: 'Score each lead', toolIds: [] }],
    tools: [],
    guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
    ui: { interaction: 'run-once', result: 'table' },
    examples: [{ input: { company: 'Acme' }, expectation: 'Scores Acme' }],
    workflows: [{ id: 'main', role: 'main', name: 'Main', purpose: 'Score', stepIds: ['score'] }],
    ...overrides,
  })
}

const tableSpec = makeSpec({})
const cardsSpec = makeSpec({
  ui: { interaction: 'run-once', result: 'cards' },
  output: {
    kind: 'structured',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              data: {
                type: 'object',
                properties: { title: { type: 'string' }, url: { type: 'string' } },
              },
            },
          },
        },
      },
    },
    listPath: 'items',
    lift: 'data',
  },
})
const proseSpec = makeSpec({
  output: { kind: 'text' },
  ui: { interaction: 'run-once', result: 'prose' },
})
const chatSpec = makeSpec({
  class: 'chat',
  inputs: [{ key: 'tone', label: 'Tone', type: 'string', required: false }],
  output: { kind: 'stream' },
  ui: { interaction: 'chat', result: 'prose' },
  examples: [{ input: { message: 'Hi' }, expectation: 'Greets the user' }],
})

const backgroundSpec = makeSpec({
  class: 'background',
  inputs: [{ key: 'queue', label: 'Queue', type: 'string', required: true }],
  background: {
    schedule: { kind: 'daily', time: '09:00', timezone: 'UTC' },
    settings: { queue: 'support' },
  },
  ui: { interaction: 'ops-room', result: 'summary' },
  examples: [{ input: { queue: 'support' }, expectation: 'Summarises the queue' }],
})

describe('compileAgentUi', () => {
  it.each([
    ['a structured table', tableSpec],
    ['lifted cards', cardsSpec],
    ['a text answer', proseSpec],
    ['a chat thread', chatSpec],
    ['a scheduled agent', backgroundSpec],
  ])('renders %s as written and binds only paths the agent returns', (_label, spec) => {
    const { spec: tree } = compileAgentUi(spec, defaultAgentUiSlots(spec))

    expect(readSpecIssues(tree as Spec)).toEqual([])
    expect(readBindingContractIssues(tree, bindingContractForSpec(spec))).toEqual([])
    expect(readInputContractIssues(tree, inputContractForSpec(spec))).toEqual([])
    expect(readUiScreenIssues(tree, uiContractForSpec(spec))).toEqual([])
    expect(readBackgroundScreenIssues(spec, { spec: tree, slotMap: {} })).toEqual([])
  })

  it('compiles the same spec and slots to the same tree', () => {
    const slots = defaultAgentUiSlots(tableSpec)
    expect(compileAgentUi(tableSpec, slots)).toEqual(compileAgentUi(tableSpec, slots))
  })
})

describe('readAgentUiSlots', () => {
  it('drops columns, metrics, and card titles the output schema does not have', () => {
    const slots = readAgentUiSlots(tableSpec, {
      columns: ['score', 'invented'],
      metrics: ['total', 'summary'],
      cardTitle: 'invented',
      itemLabels: { invented: 'Made up' },
    })

    expect(slots.columns).toEqual(['score'])
    expect(slots.metrics).toEqual(['total'])
    expect(slots.cardTitle).toBe('name')
    expect(slots.itemLabels).not.toHaveProperty('invented')
  })
})
