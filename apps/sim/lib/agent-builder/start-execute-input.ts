import { db } from '@sim/db'
import { workflowBlocks } from '@sim/db/schema'
import { eq } from 'drizzle-orm'
import { normalizeInputFormatValue } from '@/lib/workflows/input-format'
import { canonicalInputFormatFieldType } from '@/lib/workflows/input-format-schema'
import { isInputDefinitionTrigger } from '@/lib/workflows/triggers/input-definition-triggers'
import type { InputFormatField } from '@/lib/workflows/types'
import { coerceValue } from '@/executor/utils/start-block'

/**
 * Reads the Start block `inputFormat` saved on the workflow.
 * Agent Builder deploy and test runs use it as the execute body.
 */
export async function loadStartInputFormat(workflowId: string): Promise<unknown> {
  const blocks = await db
    .select({ type: workflowBlocks.type, subBlocks: workflowBlocks.subBlocks })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  const starts = blocks.filter((block) => isInputDefinitionTrigger(block.type))
  const withFields = starts.find((block) => {
    const subBlocks = block.subBlocks as Record<string, { value?: unknown } | undefined> | null
    const value = subBlocks?.inputFormat?.value
    return Array.isArray(value) && value.length > 0
  })
  const start = withFields ?? starts[0]
  if (!start) return undefined

  const subBlocks = start.subBlocks as Record<string, { value?: unknown } | undefined> | null
  return subBlocks?.inputFormat?.value
}

function namedFields(inputFormatValue: unknown): InputFormatField[] {
  let value = inputFormatValue
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed)) value = parsed
    } catch {
      // Stored text that is not a field list stays unmatched.
    }
  }
  return normalizeInputFormatValue(value).filter(
    (field) => typeof field.name === 'string' && field.name.trim().length > 0
  )
}

function hasStoredDefault(value: unknown): boolean {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.keys(value).length > 0
  return true
}

function sampleString(name: string, description?: string): string {
  const hint = description?.trim()
  if (hint) return hint.length > 120 ? hint.slice(0, 120) : hint
  const label = name.replace(/[_-]+/g, ' ').trim()
  return label || 'sample'
}

function sampleValue(field: InputFormatField): unknown {
  const type = canonicalInputFormatFieldType(field.type)
  switch (type) {
    case 'number':
      return 1
    case 'boolean':
      return true
    case 'object':
      return {}
    case 'array':
    case 'file[]':
      return []
    default:
      return sampleString(field.name ?? '', field.description)
  }
}

function fieldValue(field: InputFormatField, goalSentence: string): unknown {
  if (!hasStoredDefault(field.value)) {
    if (field.name?.trim() === 'input') return goalSentence
    return sampleValue(field)
  }
  const type = canonicalInputFormatFieldType(field.type)
  const coerceType = type === 'file[]' ? 'array' : (type ?? field.type)
  return coerceValue(coerceType, field.value)
}

/**
 * A Start block whose only field is the reserved string `input` is called with
 * one sentence. Any other field list is a structured `input` object.
 */
function isSingleStringInput(fields: InputFormatField[]): boolean {
  if (fields.length !== 1) return false
  const field = fields[0]
  const type = canonicalInputFormatFieldType(field?.type)
  return field?.name?.trim() === 'input' && (type === 'string' || type === null)
}

/**
 * Execute body for a deployed workflow.
 *
 * Named Start fields become one object under `input`. A workflow whose only
 * field is the reserved string `input` keeps a single goal sentence, which is
 * what that field reads when `input` is a string.
 */
export function buildStartExecuteBody(
  inputFormatValue: unknown,
  goalSentence: string
): Record<string, unknown> {
  const fields = namedFields(inputFormatValue)
  if (fields.length === 0 || isSingleStringInput(fields)) {
    return { input: goalSentence }
  }

  const values: Record<string, unknown> = {}
  for (const field of fields) {
    const name = field.name?.trim()
    if (!name) continue
    values[name] = fieldValue(field, goalSentence)
  }
  return { input: values }
}

/** Field list the test-case model should fill, one field per line. */
export function describeStartFields(inputFormatValue: unknown): string {
  const fields = namedFields(inputFormatValue)
  if (fields.length === 0) return 'input (string)'
  return fields
    .map((field) => {
      const type = canonicalInputFormatFieldType(field.type) ?? 'string'
      const description = field.description?.trim()
      const name = field.name?.trim() ?? 'input'
      return description ? `${name} (${type}): ${description}` : `${name} (${type})`
    })
    .join('\n')
}
