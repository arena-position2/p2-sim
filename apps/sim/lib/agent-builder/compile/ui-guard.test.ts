/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { compileAgentUi, defaultAgentUiSlots } from '@/lib/agent-builder/compile/ui'
import { checkUiRevision } from '@/lib/agent-builder/compile/ui-guard'
import { type AgentSpec, agentSpecSchema } from '@/lib/agent-builder/spec'

const agentSpec: AgentSpec = agentSpecSchema.parse({
  version: 1,
  class: 'run-once',
  name: 'Lead scorer',
  goal: 'Score inbound leads.',
  successCriteria: 'Every lead gets a score.',
  primaryUser: 'Sales',
  nonGoals: [],
  inputs: [{ key: 'company', label: 'Company', type: 'string', required: true }],
  output: {
    kind: 'structured',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'integer' },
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
})

const slots = defaultAgentUiSlots(agentSpec)
const before = compileAgentUi(agentSpec, slots)

describe('checkUiRevision', () => {
  it('accepts a slot edit that changes only the elements the slot renders into', () => {
    const after = compileAgentUi(agentSpec, { ...slots, runLabel: 'Score leads' })
    const check = checkUiRevision({
      tier: 'slots',
      agentSpec,
      before,
      after,
      changedSlots: ['runLabel'],
    })
    expect(check.issues).toEqual([])
  })

  it('rejects a slot edit that also changes an element outside its slots', () => {
    const after = compileAgentUi(agentSpec, { ...slots, runLabel: 'Score leads', title: 'Other' })
    const check = checkUiRevision({
      tier: 'slots',
      agentSpec,
      before,
      after,
      changedSlots: ['runLabel'],
    })
    expect(check.issues.some((issue) => issue.includes('outside the edited slots'))).toBe(true)
  })

  it('rejects a theme revision that changes the tree', () => {
    const after = compileAgentUi(agentSpec, { ...slots, title: 'Other' })
    const check = checkUiRevision({ tier: 'theme', agentSpec, before, after, changedSlots: [] })
    expect(check.issues).toContain('A theme revision changed the screen.')
  })

  it('rejects a revision that posts a field the workflow does not take', () => {
    const after = structuredClone(before)
    const run = after.spec.elements.run
    run.on = {
      press: { action: 'runEndpoint', params: { target: '/data/result', input: { extra: 'x' } } },
    }
    const check = checkUiRevision({
      tier: 'slots',
      agentSpec,
      before,
      after,
      changedSlots: ['runLabel'],
    })
    expect(check.issues.some((issue) => issue.startsWith('The revision adds a write'))).toBe(true)
  })

  it('keeps every write when the layout switches and lists the slots it drops', () => {
    const cardsSpec = {
      ...agentSpec,
      ui: { interaction: 'run-once' as const, result: 'cards' as const },
    }
    const after = compileAgentUi(cardsSpec, slots)
    const check = checkUiRevision({
      tier: 'layout',
      agentSpec: cardsSpec,
      before,
      after,
      changedSlots: [],
    })
    expect(check.issues).toEqual([])
    expect(check.droppedSlots.every((slotId) => !(slotId in after.slotMap))).toBe(true)
  })
})
