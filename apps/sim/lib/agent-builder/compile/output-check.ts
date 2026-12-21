import type { AgentSpec, OutputSchemaNode } from '@/lib/agent-builder/spec'

const MAX_ISSUES = 20

type SpecOutput = AgentSpec['output']

function typeOf(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

function matchesType(node: OutputSchemaNode, value: unknown): boolean {
  switch (node.type) {
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value)
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
    case 'object':
      return typeOf(value) === 'object'
    default:
      return typeOf(value) === node.type
  }
}

function walk(node: OutputSchemaNode, value: unknown, path: string, issues: string[]): void {
  if (issues.length >= MAX_ISSUES) return
  const label = path || 'output'
  if (!matchesType(node, value)) {
    issues.push(`${label} should be ${node.type} but is ${typeOf(value)}`)
    return
  }
  if (node.enum && typeof value === 'string' && !node.enum.includes(value)) {
    issues.push(`${label} is "${value}", expected one of ${node.enum.join(', ')}`)
  }
  if (node.type === 'object') {
    const record = value as Record<string, unknown>
    for (const key of node.required ?? []) {
      if (record[key] === undefined || record[key] === null) {
        issues.push(`${path ? `${path}.` : ''}${key} is missing`)
      }
    }
    for (const [key, child] of Object.entries(node.properties ?? {})) {
      if (record[key] === undefined || record[key] === null) continue
      walk(child, record[key], path ? `${path}.${key}` : key, issues)
    }
  }
  if (node.type === 'array' && node.items) {
    for (const [index, item] of (value as unknown[]).entries()) {
      walk(node.items, item, `${label}[${index}]`, issues)
    }
  }
}

/** Every way `value` breaks the spec's output schema, capped so a long list stays readable. */
function checkValueAgainstSchema(node: OutputSchemaNode, value: unknown): string[] {
  const issues: string[] = []
  walk(node, value, '', issues)
  return issues
}

/**
 * The workflow output inside an execute response body: its `output` field when the body is the
 * execute envelope, otherwise the body itself (a Response block returns its data as the body).
 */
export function readExecuteOutput(responseBody: string):
  | { ok: true; output: unknown }
  | {
      ok: false
      issue: string
    } {
  const trimmed = responseBody.trim()
  if (!trimmed) return { ok: false, issue: 'The run returned an empty body' }
  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch {
    return { ok: true, output: trimmed }
  }
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>
    if (record.success === false || (typeof record.error === 'string' && record.error.trim())) {
      return { ok: false, issue: `The run failed: ${String(record.error ?? 'unknown error')}` }
    }
    if ('output' in record) return { ok: true, output: record.output }
  }
  return { ok: true, output: parsed }
}

/**
 * Checks a run's response body against the output the spec declares. A text or stream output
 * needs non-empty text (an Agent terminal returns it as `content`); a structured output must
 * match its schema.
 */
export function checkRunOutput(output: SpecOutput, responseBody: string): string[] {
  const read = readExecuteOutput(responseBody)
  if (!read.ok) return [read.issue]
  if (output.kind !== 'structured') {
    const value = read.output
    const text =
      typeof value === 'string'
        ? value
        : value && typeof value === 'object' && 'content' in value
          ? (value as { content?: unknown }).content
          : null
    return typeof text === 'string' && text.trim() ? [] : ['The run returned no text']
  }
  return checkValueAgainstSchema(output.schema, read.output)
}
