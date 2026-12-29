import { type AgentSpec, compileAgentSpec } from '@/lib/agent-builder/agent-spec'

export const CLARIFY_STATE_START = '<CLARIFY_STATE>'
export const CLARIFY_STATE_END = '</CLARIFY_STATE>'

export type ClarifyState = {
  outcome: string
  successCriterion: string
  primaryUser: string
  useCases: Array<{ title: string; description: string }>
  workflows: Array<{
    name: string
    startInputs: unknown[]
    outputKind: string
    responseStyle: string
    outputs: unknown
  }>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function extractClarifyState(raw: string): {
  cleanText: string
  state: unknown
} {
  const startIdx = raw.indexOf(CLARIFY_STATE_START)
  if (startIdx === -1) return { cleanText: raw.trim(), state: null }
  const endIdx = raw.indexOf(CLARIFY_STATE_END, startIdx + CLARIFY_STATE_START.length)
  const jsonRaw =
    endIdx === -1
      ? raw.slice(startIdx + CLARIFY_STATE_START.length).trim()
      : raw.slice(startIdx + CLARIFY_STATE_START.length, endIdx).trim()
  const before = raw.slice(0, startIdx).trim()
  const after = endIdx === -1 ? '' : raw.slice(endIdx + CLARIFY_STATE_END.length).trim()
  let state: unknown = null
  try {
    state = JSON.parse(jsonRaw) as unknown
  } catch {
    state = null
  }
  return { cleanText: [before, after].filter(Boolean).join('\n\n'), state }
}

export function mergeClarifyState(previous: unknown, next: unknown): unknown {
  if (!isRecord(next)) return previous
  if (!isRecord(previous)) return next
  return {
    ...previous,
    ...next,
    useCases: Array.isArray(next.useCases) ? next.useCases : previous.useCases,
    workflows: Array.isArray(next.workflows) ? next.workflows : previous.workflows,
  }
}

function clarifySpecInput(value: unknown, tools: string[] = []): unknown {
  if (!isRecord(value)) return value
  return {
    ...value,
    tools: Array.isArray(value.tools) ? value.tools : tools,
  }
}

/** True when stored Clarify JSON compiles to a fail-closed spec. */
export function clarifyStateReady(value: unknown): boolean {
  return compileAgentSpec(value).ok
}

/** True when the assistant reply is still waiting on a user answer. */
export function clarifyReplyAsksFollowUp(text: string): boolean {
  return /[?？]/.test(text)
}

/**
 * Generate PRD is available only after the spec compiles and the latest
 * assistant turn is not still asking a follow-up.
 */
export function clarifyConversationReady(state: unknown, lastAssistantText: string): boolean {
  return clarifyStateReady(state) && !clarifyReplyAsksFollowUp(lastAssistantText)
}

export function specFromClarifyState(value: unknown, tools: string[] = []): AgentSpec | null {
  const compiled = compileAgentSpec(clarifySpecInput(value, tools))
  return compiled.ok ? compiled.spec : null
}
