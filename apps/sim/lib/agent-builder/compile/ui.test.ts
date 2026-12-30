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
import {
  type AgentSpec,
  agentSpecSchema,
  deriveMultiStepWorkflows,
  deriveRecordsWorkflows,
  recordListInputs,
  recordListOutput,
} from '@/lib/agent-builder/spec'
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
  ui: {
    interaction: 'chat',
    result: 'prose',
    features: { copy: true, feedback: 'thumbs' },
  },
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

const recordsConfig = {
  entity: { singular: 'Lead', plural: 'Leads' },
  fields: [
    {
      key: 'name',
      label: 'Name',
      type: 'string' as const,
      required: true,
      editable: true,
      showInList: true,
      searchable: true,
    },
    {
      key: 'stage',
      label: 'Stage',
      type: 'select' as const,
      options: ['New', 'Won'],
      required: false,
      editable: true,
      showInList: true,
      searchable: false,
    },
  ],
  operations: ['list', 'create', 'update', 'delete'] as const,
  actions: [],
  filters: ['stage'],
}

function recordsSpec(result: 'table' | 'cards'): AgentSpec {
  return agentSpecSchema.parse({
    version: 1,
    class: 'records',
    name: 'Leads',
    goal: 'Track leads.',
    successCriteria: 'Every lead can be created, found, edited, and deleted.',
    primaryUser: 'Sales',
    nonGoals: [],
    inputs: recordListInputs(recordsConfig),
    output: recordListOutput(recordsConfig),
    steps: [],
    tools: [],
    records: recordsConfig,
    guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
    ui: { interaction: 'records', result },
    examples: [
      { input: {}, expectation: 'Lists leads' },
      { input: { search: 'Acme' }, expectation: 'Finds Acme' },
    ],
    workflows: deriveRecordsWorkflows(recordsConfig),
  })
}

const recordsTableSpec = recordsSpec('table')
const recordsCardsSpec = recordsSpec('cards')

const wizardStages = [
  {
    id: 'outline',
    title: 'Outline',
    purpose: 'Outline the post',
    inputs: [{ key: 'topic', label: 'Topic', type: 'string' as const, required: true }],
    output: {
      kind: 'structured' as const,
      schema: {
        type: 'object' as const,
        required: ['outline'],
        properties: { outline: { type: 'string' as const } },
      },
    },
    stepIds: ['outline_post'],
  },
  {
    id: 'draft',
    title: 'Draft',
    purpose: 'Write the post',
    inputs: [{ key: 'tone', label: 'Tone', type: 'string' as const, required: true }],
    output: {
      kind: 'structured' as const,
      schema: {
        type: 'object' as const,
        required: ['draft'],
        properties: { draft: { type: 'string' as const } },
      },
    },
    stepIds: ['draft_post'],
  },
]

const wizardSpec = agentSpecSchema.parse({
  version: 1,
  class: 'multi-step',
  name: 'Post wizard',
  goal: 'Outline a post, then write it.',
  successCriteria: 'The draft follows the outline.',
  primaryUser: 'Writer',
  nonGoals: [],
  inputs: wizardStages[0].inputs,
  output: wizardStages[0].output,
  steps: [
    { id: 'outline_post', purpose: 'Outline the post', toolIds: [] },
    { id: 'draft_post', purpose: 'Write the post', toolIds: [] },
  ],
  tools: [],
  stages: wizardStages,
  guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
  ui: { interaction: 'wizard', result: 'summary' },
  examples: [
    { input: { topic: 'Weekly reports' }, expectation: 'Outlines the post' },
    { input: { topic: 'Hiring' }, expectation: 'Outlines the post' },
  ],
  workflows: deriveMultiStepWorkflows(wizardStages),
})

describe('compileAgentUi', () => {
  it.each([
    ['a structured table', tableSpec],
    ['lifted cards', cardsSpec],
    ['a text answer', proseSpec],
    ['a chat thread', chatSpec],
    ['a scheduled agent', backgroundSpec],
    ['a records table', recordsTableSpec],
    ['records cards', recordsCardsSpec],
    ['a wizard', wizardSpec],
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

  it('waits on a chat reply with dots and streams the live text', () => {
    const { spec: tree } = compileAgentUi(chatSpec, defaultAgentUiSlots(chatSpec))
    const types = Object.values(tree.elements).map((element) => element.type)
    const bound = JSON.stringify(tree.elements)

    expect(types).toContain('loading_dots')
    expect(types).not.toContain('loading_skeleton')
    expect(bound).toContain('/run/live/content')
    expect(bound).not.toContain('/run/steps')
  })

  it('shows records as cards when the spec asks for cards', () => {
    const { spec: tree } = compileAgentUi(recordsCardsSpec, defaultAgentUiSlots(recordsCardsSpec))
    const types = Object.values(tree.elements).map((element) => element.type)

    expect(types).not.toContain('data_table_sortable')
    expect(tree.elements.records?.repeat).toEqual({
      statePath: '/data/records_list/rows',
      key: 'id',
    })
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
