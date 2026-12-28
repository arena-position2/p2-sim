import type { Spec } from '@json-render/core'
import { isRecordLike } from '@sim/utils/object'
import {
  bindingContractForSpec,
  type CompiledAgentUi,
  inputContractForSpec,
  readBackgroundScreenIssues,
  uiContractForSpec,
} from '@/lib/agent-builder/compile/ui'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import type { AgentUiRevisionTier } from '@/lib/api/contracts/agent-builder'
import { readBindingContractIssues } from '@/lib/app-builder/binding-contract'
import { readInputContractIssues } from '@/lib/app-builder/input-contract'
import { readSpecIssues } from '@/lib/app-builder/spec-check'
import { readUiScreenIssues } from '@/lib/app-builder/ui-contract'

export interface UiRevisionCheck {
  issues: string[]
  /** Slots the previous screen rendered that the revised screen no longer has a place for. */
  droppedSlots: string[]
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (isRecordLike(value)) {
    const keys = Object.keys(value).sort()
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'undefined'
}

function collectWrites(value: unknown, writes: Set<string>): void {
  if (Array.isArray(value)) {
    for (const item of value) collectWrites(item, writes)
    return
  }
  if (!isRecordLike(value)) return
  if (typeof value.$bindState === 'string') writes.add(`bind ${value.$bindState}`)
  if (typeof value.action === 'string' && isRecordLike(value.params)) {
    const params = value.params
    const path = params.target ?? params.statePath ?? ''
    const inputKeys = isRecordLike(params.input) ? Object.keys(params.input).sort().join(',') : ''
    writes.add(`${value.action} ${String(path)} ${inputKeys}`)
  }
  for (const child of Object.values(value)) collectWrites(child, writes)
}

/**
 * Every state write and endpoint call the screen can make. A revision that is not a data change
 * must leave this unchanged, so an edit cannot post new fields or write somewhere new.
 */
function writeSignature(ui: CompiledAgentUi): string[] {
  const writes = new Set<string>()
  collectWrites(ui.spec.elements, writes)
  return [...writes].sort()
}

/** Validation the catalog and the agent's contracts apply to any compiled screen. */
export function readCompiledUiIssues(agentSpec: AgentSpec, ui: CompiledAgentUi): string[] {
  return [
    ...readSpecIssues(ui.spec as Spec),
    ...readBindingContractIssues(ui.spec, bindingContractForSpec(agentSpec)),
    ...readInputContractIssues(ui.spec, inputContractForSpec(agentSpec)),
    ...readUiScreenIssues(ui.spec, uiContractForSpec(agentSpec)),
    ...readBackgroundScreenIssues(agentSpec, ui),
  ]
}

/**
 * Checks a UI revision touched only what its tier allows. A theme edit leaves the tree as it was;
 * a slot edit changes only the elements those slots render into; a layout switch keeps every
 * write. Every revised screen must also pass {@link readCompiledUiIssues}.
 */
export function checkUiRevision(params: {
  tier: AgentUiRevisionTier
  agentSpec: AgentSpec
  before: CompiledAgentUi
  after: CompiledAgentUi
  changedSlots: string[]
}): UiRevisionCheck {
  const { tier, agentSpec, before, after, changedSlots } = params
  const issues: string[] = []

  if (tier === 'theme' || tier === 'none') {
    if (stableJson(before.spec) !== stableJson(after.spec)) {
      issues.push(`A ${tier} revision changed the screen.`)
    }
  }

  if (tier === 'slots') {
    const allowed = new Set(changedSlots.flatMap((slotId) => before.slotMap[slotId] ?? []))
    const ids = new Set([...Object.keys(before.spec.elements), ...Object.keys(after.spec.elements)])
    for (const id of ids) {
      if (allowed.has(id)) continue
      if (stableJson(before.spec.elements[id]) !== stableJson(after.spec.elements[id])) {
        issues.push(`Element "${id}" changed outside the edited slots.`)
      }
    }
    if (before.spec.root !== after.spec.root) issues.push('The screen root changed.')
    if (stableJson(before.spec.state) !== stableJson(after.spec.state)) {
      issues.push('The initial screen state changed.')
    }
  }

  if (tier !== 'data') {
    const beforeWrites = writeSignature(before)
    const afterWrites = writeSignature(after)
    // A table/cards switch changes how a row is selected; the endpoint calls must stay.
    const comparable = (writes: string[]) =>
      tier === 'layout' || tier === 'template'
        ? writes.filter((write) => write.startsWith('runEndpoint '))
        : writes
    const beforeComparable = comparable(beforeWrites)
    const afterComparable = comparable(afterWrites)
    const added = afterComparable.filter((write) => !beforeComparable.includes(write))
    const removed = beforeComparable.filter((write) => !afterComparable.includes(write))
    for (const write of added) issues.push(`The revision adds a write: ${write}.`)
    for (const write of removed) issues.push(`The revision removes a write: ${write}.`)
  }

  issues.push(...readCompiledUiIssues(agentSpec, after))

  const droppedSlots =
    tier === 'layout' || tier === 'template' || tier === 'data'
      ? Object.keys(before.slotMap).filter((slotId) => !(slotId in after.slotMap))
      : []
  return { issues, droppedSlots }
}
