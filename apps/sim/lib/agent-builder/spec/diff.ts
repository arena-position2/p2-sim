import { compareStrings } from '@sim/utils/string'
import type { AgentSpec } from '@/lib/agent-builder/spec/schema'
import {
  AGENT_BUILDER_STALE_STEPS,
  type AgentBuilderStaleStep,
} from '@/lib/agent-builder/stale-step'

/**
 * The first builder step each spec field feeds. A field mapped to null changes only the PRD
 * text (or, for `name`, the folder and workflow names), so no built artifact goes stale.
 */
const FIELD_STALE_STEP: Record<keyof AgentSpec, AgentBuilderStaleStep | null> = {
  version: null,
  name: null,
  primaryUser: null,
  nonGoals: null,
  tools: 'tools',
  class: 'workflow',
  goal: 'workflow',
  inputs: 'workflow',
  output: 'workflow',
  steps: 'workflow',
  records: null,
  stages: 'workflow',
  background: 'workflow',
  guardrails: 'workflow',
  workflows: 'workflow',
  successCriteria: 'test',
  examples: 'test',
  ui: 'ui',
}

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue)
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    const next: Record<string, unknown> = {}
    for (const key of Object.keys(record).sort(compareStrings)) {
      next[key] = stableValue(record[key])
    }
    return next
  }
  return value
}

function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(stableValue(a)) === JSON.stringify(stableValue(b))
}

function earlierStep(
  a: AgentBuilderStaleStep | null,
  b: AgentBuilderStaleStep | null
): AgentBuilderStaleStep | null {
  if (!a) return b
  if (!b) return a
  return AGENT_BUILDER_STALE_STEPS.indexOf(a) <= AGENT_BUILDER_STALE_STEPS.indexOf(b) ? a : b
}

function recordsWorkflowShape(records: AgentSpec['records']) {
  if (!records) return null
  return {
    fields: records.fields.map((field) => ({
      key: field.key,
      type: field.type,
      options: field.options,
      required: field.required,
      editable: field.editable,
      searchable: field.searchable,
    })),
    operations: records.operations,
    actions: records.actions,
    bulk: records.bulk === true,
    import: records.import === true,
    userSort: records.userSort === true,
    filters: records.filters ?? [],
    defaultSort: records.defaultSort ?? null,
  }
}

function staleStepForRecords(
  previous: AgentSpec['records'],
  next: AgentSpec['records']
): AgentBuilderStaleStep | null {
  if (sameValue(previous, next)) return null
  if (!sameValue(recordsWorkflowShape(previous), recordsWorkflowShape(next))) {
    return 'workflow'
  }
  return 'ui'
}

/**
 * The earliest step a spec edit invalidates, combined with the step already stale. Every step
 * after the returned one is stale too. A first spec (no previous one) invalidates nothing that
 * was built from it, so the existing stale step is kept.
 */
export function staleStepAfterSpecEdit(
  previous: AgentSpec | null,
  next: AgentSpec,
  currentStale: AgentBuilderStaleStep | null
): AgentBuilderStaleStep | null {
  if (!previous) return currentStale
  let stale = currentStale
  for (const field of Object.keys(FIELD_STALE_STEP) as (keyof AgentSpec)[]) {
    if (!sameValue(previous[field], next[field])) {
      stale = earlierStep(stale, FIELD_STALE_STEP[field])
    }
  }
  stale = earlierStep(stale, staleStepForRecords(previous.records, next.records))
  return stale
}
