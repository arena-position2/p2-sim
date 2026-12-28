import { db } from '@sim/db'
import { workflowBlocks, workflowEdges } from '@sim/db/schema'
import { eq } from 'drizzle-orm'

const START_TYPES = new Set(['start_trigger', 'starter', 'start'])

export type TerminalOutputKind = 'text' | 'structured' | 'unknown'

export type TerminalPolicyBlock = {
  id: string
  type: string
  name: string
  enabled: boolean
  subBlocks: unknown
}

export type TerminalPolicyEdge = {
  sourceBlockId: string
  targetBlockId: string
}

export type TerminalOutputPolicyCheck = {
  ok: boolean
  expected: TerminalOutputKind
  issues: string[]
  sinkBlockIds: string[]
  responseSinkIds: string[]
  agentSinkIds: string[]
  functionSinkIds: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function subBlockValue(subBlocks: unknown, id: string): unknown {
  if (!isRecord(subBlocks)) return undefined
  const entry = subBlocks[id]
  if (!isRecord(entry)) return undefined
  return entry.value
}

function hasNonEmptyData(data: unknown): boolean {
  if (typeof data === 'string' && data.trim().length > 0) return true
  if (isRecord(data) && Object.keys(data).length > 0) return true
  return false
}

function hasNonEmptyBuilderData(builderData: unknown): boolean {
  if (Array.isArray(builderData) && builderData.length > 0) return true
  if (isRecord(builderData) && Object.keys(builderData).length > 0) return true
  if (typeof builderData === 'string' && builderData.trim().length > 0) return true
  return false
}

/** True when the Response block has builder or JSON body configuration. */
export function responseBlockHasConfiguredBody(subBlocks: unknown): boolean {
  const mode = subBlockValue(subBlocks, 'dataMode')
  const builderData = subBlockValue(subBlocks, 'builderData')
  const data = subBlockValue(subBlocks, 'data')

  if (mode === 'json' || mode === undefined || mode === null) {
    if (hasNonEmptyData(data)) return true
  }

  if (hasNonEmptyBuilderData(builderData)) return true

  return false
}

/**
 * Soft preference for Agent Builder: structured sinks should use Editor (`dataMode: json`)
 * with a non-empty `data` body rather than Builder-only configuration.
 */
export function responseBlockEditorPreferenceIssues(
  blockName: string,
  subBlocks: unknown
): string[] {
  const mode = subBlockValue(subBlocks, 'dataMode')
  const builderData = subBlockValue(subBlocks, 'builderData')
  const data = subBlockValue(subBlocks, 'data')
  const issues: string[] = []

  if (!responseBlockHasConfiguredBody(subBlocks)) {
    issues.push(
      `Response block "${blockName}" has an empty body. Set dataMode to json (Editor) and configure the JSON data object so execute output is structured.`
    )
    return issues
  }

  if (
    mode === 'structured' ||
    (mode !== 'json' && hasNonEmptyBuilderData(builderData) && !hasNonEmptyData(data))
  ) {
    issues.push(
      `Response block "${blockName}" uses Builder mode. Prefer Editor (dataMode: json) with a JSON data body and <block.field> refs for Agent Builder.`
    )
  } else if (mode === 'json' && !hasNonEmptyData(data)) {
    issues.push(
      `Response block "${blockName}" is in Editor mode but data is empty. Configure the JSON response body.`
    )
  }

  return issues
}

/**
 * Infer Section 3 output kind from PRD markdown.
 * Defaults toward structured when JSON Render list/object cues are present.
 */
export function inferTerminalOutputKind(prdText: string | null | undefined): TerminalOutputKind {
  const text = prdText?.trim() ?? ''
  if (!text) return 'unknown'

  const lower = text.toLowerCase()

  const explicitStructured =
    /output\s*kind[\s*:_\-–—]{0,12}`?structured`?/i.test(text) ||
    /workflow\s*terminal[\s*:_\-–—]{0,12}`?response`?/i.test(text)

  const explicitText =
    /output\s*kind[\s*:_\-–—]{0,12}`?text`?/i.test(text) ||
    /workflow\s*terminal[\s*:_\-–—]{0,12}`?agent`?/i.test(text)
  if (explicitText) return 'text'

  const chatAssistant =
    /\b(chat assistant|conversation thread|follow-up questions?)\b/i.test(text) ||
    (/\bchat\b/i.test(text) && /\b(thread|conversation|history|assistant)\b/i.test(text))
  if (chatAssistant) return 'text'

  if (explicitStructured) return 'structured'

  const hasListKeys =
    /\b(rows|items|results|briefs)\b/i.test(text) &&
    (/```json/i.test(text) || /example\s+(json|payload|response)/i.test(lower))
  if (hasListKeys) return 'structured'

  if (
    /"\s*(rows|items|results|briefs)\s*"\s*:/.test(text) ||
    /list location/i.test(text) ||
    /per-row fields/i.test(text)
  ) {
    return 'structured'
  }

  if (
    /\b(chat|prose|free-form|freeform|summary string|email body)\b/i.test(text) &&
    !hasListKeys &&
    !/`?structured`?/i.test(lower.split('## 3')[1]?.slice(0, 800) ?? '')
  ) {
    return 'text'
  }

  // Agent Builder JSON Render default: structured UI binds object fields.
  if (/##\s*3\.?\s*inputs?\s*&\s*outputs?/i.test(text) || /json render/i.test(lower)) {
    return 'structured'
  }

  return 'unknown'
}

/**
 * Pure gate: structured PRDs require a Response sink; text PRDs allow Agent.
 * Function is never an allowed structured terminal.
 */
export function evaluateTerminalOutputPolicy(
  blocks: TerminalPolicyBlock[],
  edges: TerminalPolicyEdge[],
  expected: TerminalOutputKind
): TerminalOutputPolicyCheck {
  const enabled = blocks.filter((block) => block.enabled)
  const sourcesWithOutgoing = new Set(edges.map((edge) => edge.sourceBlockId))
  const sinks = enabled.filter(
    (block) => !sourcesWithOutgoing.has(block.id) && !START_TYPES.has(block.type)
  )

  const responseSinks = sinks.filter((block) => block.type === 'response')
  const agentSinks = sinks.filter((block) => block.type === 'agent')
  const functionSinks = sinks.filter((block) => block.type === 'function')

  const hardIssues: string[] = []
  const softIssues: string[] = []

  if (enabled.length <= 1) {
    hardIssues.push(
      'Workflow has no runnable path beyond Start. Add blocks ending in Agent (text) or Response (structured).'
    )
  }

  const sinkNames = sinks.map((block) => `${block.name} (${block.type})`).join(', ')

  if (expected === 'structured') {
    if (responseSinks.length === 0) {
      hardIssues.push(
        sinks.length === 0
          ? 'Structured output requires a terminal Response block. Add a Response and connect the workflow into it.'
          : `Structured output requires a terminal Response block. Current terminal(s): ${sinkNames || '(none)'}. Wire Agent/tools into Response — do not end on Agent or Function.`
      )
    } else {
      for (const block of responseSinks) {
        softIssues.push(...responseBlockEditorPreferenceIssues(block.name, block.subBlocks))
      }
    }
  } else if (expected === 'text') {
    if (agentSinks.length === 0 && responseSinks.length === 0) {
      hardIssues.push(
        sinks.length === 0
          ? 'Text output requires a terminal Agent block (or Response if wrapping prose).'
          : `Text output expects a terminal Agent. Current terminal(s): ${sinkNames || '(none)'}.`
      )
    }
  } else {
    // unknown: still reject Function-only sinks; prefer Response when no Agent/Response
    if (responseSinks.length === 0 && agentSinks.length === 0 && functionSinks.length > 0) {
      hardIssues.push(
        `Function cannot be the execute terminal for JSON Render. Current terminal(s): ${sinkNames}. End on Response (structured) or Agent (text).`
      )
    }
  }

  return {
    ok: hardIssues.length === 0,
    expected,
    issues: [...hardIssues, ...softIssues],
    sinkBlockIds: sinks.map((block) => block.id),
    responseSinkIds: responseSinks.map((block) => block.id),
    agentSinkIds: agentSinks.map((block) => block.id),
    functionSinkIds: functionSinks.map((block) => block.id),
  }
}

/**
 * Load workflow graph and evaluate terminal policy against the expected output kind.
 * Agent Builder deploy defaults expected to structured when the PRD does not say text.
 */
export async function checkTerminalOutputPolicy(
  workflowId: string,
  options?: { prdText?: string | null; expected?: TerminalOutputKind }
): Promise<TerminalOutputPolicyCheck> {
  const expected =
    options?.expected ??
    (() => {
      const inferred = inferTerminalOutputKind(options?.prdText)
      // JSON Render Agent Builder: prefer structured when ambiguous.
      return inferred === 'unknown' ? 'structured' : inferred
    })()

  const [blocks, edges] = await Promise.all([
    db
      .select({
        id: workflowBlocks.id,
        type: workflowBlocks.type,
        name: workflowBlocks.name,
        enabled: workflowBlocks.enabled,
        subBlocks: workflowBlocks.subBlocks,
      })
      .from(workflowBlocks)
      .where(eq(workflowBlocks.workflowId, workflowId)),
    db
      .select({
        sourceBlockId: workflowEdges.sourceBlockId,
        targetBlockId: workflowEdges.targetBlockId,
      })
      .from(workflowEdges)
      .where(eq(workflowEdges.workflowId, workflowId)),
  ])

  return evaluateTerminalOutputPolicy(blocks, edges, expected)
}
