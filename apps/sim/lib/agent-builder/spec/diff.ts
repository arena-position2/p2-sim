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
  guardrails: 'workflow',
  workflows: 'workflow',
  successCriteria: 'test',
  examples: 'test',
  ui: 'ui',
}

function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function earlierStep(
  a: AgentBuilderStaleStep | null,
  b: AgentBuilderStaleStep | null
): AgentBuilderStaleStep | null {
  if (!a) return b
  if (!b) return a
  return AGENT_BUILDER_STALE_STEPS.indexOf(a) <= AGENT_BUILDER_STALE_STEPS.indexOf(b) ? a : b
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
  return stale
}
