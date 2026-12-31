import type { AgentSpec, AgentSpecInput } from '@/lib/agent-builder/spec'
import {
  exampleRealValueIssues,
  normalizeExampleInput,
  readTestFileReferences,
  realValueKind,
  sourcePairKeys,
  type TestFileReference,
} from '@/lib/agent-builder/test-inputs'

export const BOOLEAN_OPTIONS = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
] as const

export type FieldErrors = Record<string, string | undefined>

const CHAT_MESSAGE_FIELD: AgentSpecInput = {
  key: 'message',
  label: 'Message',
  type: 'string',
  required: true,
}

const SUMMARY_VALUE_MAX = 80

export function editableInputs(spec: AgentSpec): AgentSpecInput[] {
  if (spec.class !== 'chat' || spec.inputs.some((input) => input.key === 'message')) {
    return spec.inputs
  }
  return [CHAT_MESSAGE_FIELD, ...spec.inputs]
}

function toText(input: AgentSpecInput, value: unknown): string {
  if (value === null || value === undefined) return ''
  if (input.type === 'object' || input.type === 'array') return JSON.stringify(value, null, 2)
  return String(value)
}

/** Reads each text field back into its input type, or returns the field errors. */
export function readValues(
  spec: AgentSpec,
  inputs: AgentSpecInput[],
  texts: Record<string, string>,
  files: Record<string, TestFileReference[]>
): { values: Record<string, unknown> } | { errors: FieldErrors } {
  const values: Record<string, unknown> = {}
  const errors: FieldErrors = {}
  const pair = new Set(sourcePairKeys(spec))
  for (const input of inputs) {
    if (input.type === 'files') {
      const chosen = files[input.key] ?? []
      if (chosen.length > 0) values[input.key] = chosen
      else if (input.required) errors[input.key] = 'Upload a file to run this case'
      else values[input.key] = null
      continue
    }
    const text = (texts[input.key] ?? '').trim()
    if (!text) {
      if (input.required && !pair.has(input.key)) {
        errors[input.key] =
          realValueKind(input, spec) === 'url'
            ? 'Paste a link to run this case'
            : realValueKind(input, spec) === 'verbatim'
              ? 'Paste the text or a link to run this case'
              : 'Required'
      } else {
        values[input.key] = input.required || pair.has(input.key) ? null : ''
      }
      continue
    }
    if (input.type === 'number') {
      const number = Number(text)
      if (Number.isFinite(number)) values[input.key] = number
      else errors[input.key] = 'Enter a number'
    } else if (input.type === 'boolean') {
      values[input.key] = text === 'true'
    } else if (input.type === 'object' || input.type === 'array') {
      try {
        const parsed: unknown = JSON.parse(text)
        const isArray = Array.isArray(parsed)
        if (
          input.type === 'array'
            ? isArray
            : parsed !== null && typeof parsed === 'object' && !isArray
        ) {
          values[input.key] = parsed
        } else {
          errors[input.key] = input.type === 'array' ? 'Enter a JSON list' : 'Enter a JSON object'
        }
      } catch {
        errors[input.key] = 'Enter valid JSON'
      }
    } else {
      values[input.key] = text
    }
  }
  if (Object.keys(errors).length > 0) return { errors }
  const normalized = normalizeExampleInput(spec, values)
  const issues = exampleRealValueIssues(spec, normalized)
  if (issues.length > 0) {
    const field = sourcePairKeys(spec)[0] ?? Object.keys(normalized)[0] ?? 'input'
    return { errors: { [field]: issues[0] ?? 'Example inputs are incomplete' } }
  }
  return { values: normalized }
}

export function seedExampleDraft(
  spec: AgentSpec,
  exampleIndex: number,
  missingInputs: string[]
): {
  texts: Record<string, string>
  files: Record<string, TestFileReference[]>
  expectation: string
} {
  const inputs = editableInputs(spec)
  const example = spec.examples[exampleIndex]
  const texts: Record<string, string> = {}
  const files: Record<string, TestFileReference[]> = {}
  const confirmed = new Set(example?.confirmedInputs ?? [])
  for (const input of inputs) {
    const value = example?.input[input.key]
    if (input.type === 'files') {
      files[input.key] = readTestFileReferences(value) ?? []
      continue
    }
    const invented =
      missingInputs.includes(input.key) &&
      realValueKind(input, spec) === 'verbatim' &&
      !confirmed.has(input.key)
    texts[input.key] = invented ? '' : toText(input, value)
  }
  return { texts, files, expectation: example?.expectation ?? '' }
}

function clipSummary(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length <= SUMMARY_VALUE_MAX) return trimmed
  return `${trimmed.slice(0, SUMMARY_VALUE_MAX)}…`
}

function summarizeValue(input: AgentSpecInput | undefined, value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (input?.type === 'files') {
    const files = readTestFileReferences(value)
    if (!files || files.length === 0) return null
    return files.map((file) => file.name).join(', ')
  }
  if (typeof value === 'string') {
    const text = clipSummary(value)
    return text.length > 0 ? text : null
  }
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return clipSummary(JSON.stringify(value))
  } catch {
    return null
  }
}

/** Short labels and values for one example input, without the request JSON. */
export function exampleInputSummary(
  spec: AgentSpec | null,
  input: Record<string, unknown>
): string {
  const inputs = spec ? editableInputs(spec) : []
  const parts: string[] = []
  const seen = new Set<string>()
  for (const field of inputs) {
    seen.add(field.key)
    const summary = summarizeValue(field, input[field.key])
    if (summary) parts.push(`${field.label}: ${summary}`)
  }
  for (const [key, value] of Object.entries(input)) {
    if (seen.has(key) || key === 'conversationId' || key === 'input') continue
    const summary = summarizeValue(undefined, value)
    if (summary) parts.push(`${key}: ${summary}`)
  }
  return parts.join(' · ')
}

export function specCoversTestCases(
  spec: AgentSpec | null,
  exampleIndexes: Array<number | undefined>
): boolean {
  if (!spec) return true
  return exampleIndexes.every((index) => index === undefined || index < spec.examples.length)
}
