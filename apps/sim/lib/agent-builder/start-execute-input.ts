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
  return normalizeInputFormatValue(inputFormatValue).filter(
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

function fieldValue(field: InputFormatField): unknown {
  if (!hasStoredDefault(field.value)) return sampleValue(field)
  const type = canonicalInputFormatFieldType(field.type)
  const coerceType = type === 'file[]' ? 'array' : (type ?? field.type)
  return coerceValue(coerceType, field.value)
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
  if (fields.length === 0) {
    return { input: goalSentence }
  }
  const sole = fields.length === 1 ? fields[0] : undefined
  const soleType = canonicalInputFormatFieldType(sole?.type)
  if (sole && sole.name?.trim() === 'input' && (soleType === 'string' || soleType === null)) {
    return { input: goalSentence }
  }

  const values: Record<string, unknown> = {}
  for (const field of fields) {
    const name = field.name?.trim()
    if (!name) continue
    values[name] = fieldValue(field)
  }
  return { input: values }
}

/** Named Start fields the test-case runner uses to spot links, files, and record ids. */
export function listStartFields(
  inputFormatValue: unknown
): Array<{ name: string; type: string; description: string; required?: boolean }> {
  return namedFields(inputFormatValue).flatMap((field) => {
    const name = field.name?.trim()
    if (!name) return []
    const required =
      'required' in field && typeof field.required === 'boolean' ? field.required : undefined
    return [
      {
        name,
        type: canonicalInputFormatFieldType(field.type) ?? 'string',
        description: field.description?.trim() ?? '',
        ...(required === undefined ? {} : { required }),
      },
    ]
  })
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

function cleanMarkdownCell(raw: string): string {
  return raw
    .trim()
    .replace(/^`+|`+$/g, '')
    .replace(/^\*\*|\*\*$/g, '')
    .replace(/^"|"$/g, '')
    .trim()
}

function normalizePrdSimType(raw: string): InputFormatField['type'] {
  const lower = cleanMarkdownCell(raw).toLowerCase()
  const canonical = canonicalInputFormatFieldType(lower)
  if (canonical) return canonical
  if (lower.includes('number') || lower.includes('int') || lower.includes('float')) return 'number'
  if (lower.includes('bool')) return 'boolean'
  if (lower.includes('file')) return 'files'
  if (lower.includes('array') || lower.includes('list')) return 'array'
  if (lower.includes('object') || lower.includes('json') || lower.includes('record')) {
    return 'object'
  }
  return 'string'
}

function parsePrdRequired(raw: string): boolean | undefined {
  const value = raw.trim().toLowerCase()
  if (!value) return undefined
  if (/^(no|optional|false|n)\b/.test(value)) return false
  if (/^(yes|required|true|y|mandatory)\b/.test(value)) return true
  return undefined
}

/**
 * Extracts Start trigger input fields from the Markdown table in Section 3
 * ("Inputs & Input Types") of a generated Agent PRD.
 */
export function parsePrdInputFields(prdContent: string): InputFormatField[] {
  if (!prdContent.trim()) return []
  const lines = prdContent.split('\n')
  const fields: InputFormatField[] = []
  const seen = new Set<string>()

  for (let i = 0; i < lines.length - 2; i++) {
    const headerLine = lines[i].trim()
    const sepLine = lines[i + 1].trim()
    if (!headerLine.includes('|') || !sepLine.includes('|')) continue

    const headers = headerLine
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cleanMarkdownCell(cell).toLowerCase())

    const sepCells = sepLine
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim())

    const isSeparator = sepCells.length > 0 && sepCells.every((cell) => /^:?-{3,}:?$/.test(cell))
    if (!isSeparator) continue

    const nameIdx = headers.findIndex((h) => h.includes('field') || h === 'name' || h === 'input')
    const typeIdx = headers.findIndex((h) => h.includes('type'))
    if (nameIdx === -1 || typeIdx === -1) continue

    const exampleIdx = headers.findIndex((h) => h.includes('example'))
    const kindIdx = headers.findIndex((h) => h.includes('kind') || h.includes('format'))
    const requiredIdx = headers.findIndex((h) => h.includes('required'))

    for (let r = i + 2; r < lines.length; r++) {
      const rowLine = lines[r].trim()
      if (!rowLine || !rowLine.includes('|')) break
      const cells = rowLine
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.trim())

      const rawName = cleanMarkdownCell(cells[nameIdx] ?? '')
      if (!rawName || /^[-:]+$/.test(rawName)) continue
      const normalizedName = rawName.replace(/\s+/g, '_')
      if (seen.has(normalizedName)) continue
      seen.add(normalizedName)

      const type = normalizePrdSimType(cells[typeIdx] ?? 'string')
      const example = exampleIdx >= 0 ? cleanMarkdownCell(cells[exampleIdx] ?? '') : ''
      const kind = kindIdx >= 0 ? cleanMarkdownCell(cells[kindIdx] ?? '') : ''
      const required =
        requiredIdx >= 0 ? parsePrdRequired(cleanMarkdownCell(cells[requiredIdx] ?? '')) : undefined

      fields.push({
        name: normalizedName,
        type,
        ...(example ? { value: example } : {}),
        ...(kind ? { description: kind } : {}),
        ...(required === undefined ? {} : { required }),
      })
    }

    if (fields.length > 0) break
  }

  return fields
}

/**
 * Ensures the workflow's Start trigger block has every input field defined in
 * the PRD's Inputs & Input Types table so both the canvas and generated API
 * payload include all PRD inputs.
 */
export async function syncStartInputFormatFromPrd(
  workflowId: string,
  prdContent: string
): Promise<void> {
  const prdFields = parsePrdInputFields(prdContent)
  if (prdFields.length === 0) return

  const blocks = await db
    .select({
      id: workflowBlocks.id,
      type: workflowBlocks.type,
      subBlocks: workflowBlocks.subBlocks,
    })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  const startBlock = blocks.find((block) => isInputDefinitionTrigger(block.type))
  if (!startBlock) return

  const subBlocks = (startBlock.subBlocks ?? {}) as Record<
    string,
    { id?: string; type?: string; value?: unknown } | undefined
  >
  const existingInputFormat = subBlocks.inputFormat
  const existingFields = namedFields(existingInputFormat?.value)

  const hasOnlyDefaultInput =
    existingFields.length === 0 ||
    (existingFields.length === 1 && existingFields[0].name?.trim() === 'input')

  const requiredByName = new Map(
    prdFields.flatMap((field) =>
      field.name && typeof field.required === 'boolean' ? [[field.name.trim(), field.required]] : []
    )
  )
  const withPrdRequired = (field: InputFormatField): InputFormatField => {
    const name = field.name?.trim()
    if (!name) return field
    const required = requiredByName.get(name)
    if (required === undefined) return field
    return { ...field, required }
  }

  let nextFields: InputFormatField[]
  if (hasOnlyDefaultInput) {
    nextFields = prdFields
  } else {
    const existingNames = new Set(existingFields.map((f) => f.name?.trim()).filter(Boolean))
    const missing = prdFields.filter((f) => f.name && !existingNames.has(f.name.trim()))
    const patched = existingFields.map(withPrdRequired)
    const requiredChanged = patched.some(
      (field, index) => field.required !== existingFields[index]?.required
    )
    if (missing.length === 0 && !requiredChanged) return
    nextFields = [...patched, ...missing]
  }

  await db
    .update(workflowBlocks)
    .set({
      subBlocks: {
        ...subBlocks,
        inputFormat: {
          id: existingInputFormat?.id ?? 'inputFormat',
          type: existingInputFormat?.type ?? 'input-format',
          value: nextFields,
        },
      },
    })
    .where(eq(workflowBlocks.id, startBlock.id))
}
