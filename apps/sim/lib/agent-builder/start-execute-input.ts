import { db } from '@sim/db'
import { workflowBlocks } from '@sim/db/schema'
import { eq } from 'drizzle-orm'
import { normalizeInputFormatValue } from '@/lib/workflows/input-format'
import { canonicalInputFormatFieldType } from '@/lib/workflows/input-format-schema'
import { isInputDefinitionTrigger } from '@/lib/workflows/triggers/input-definition-triggers'
import type { InputFormatField } from '@/lib/workflows/types'

const START_REF = /<start\.([A-Za-z_][\w]*)/g
const RESERVED_START_FIELDS = new Set(['input', 'conversationId', 'files'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function compactName(value: string): string {
  return value.replace(/[_-]/g, '').toLowerCase()
}

function specStartNameByCompact(startInputs: Array<{ name: string }>): Map<string, string> {
  const names = new Map<string, string>()
  for (const field of startInputs) {
    const name = field.name.trim()
    if (!name) continue
    names.set(compactName(name), name)
  }
  return names
}

function rewriteStartRefs(
  value: unknown,
  names: Map<string, string>,
  interiorFallback: string | null
): unknown {
  if (typeof value === 'string') {
    return value.replace(START_REF, (match, field: string) => {
      if (RESERVED_START_FIELDS.has(field)) return match
      const specName = names.get(compactName(field))
      if (specName) return specName !== field ? `<start.${specName}` : match
      if (interiorFallback) {
        return interiorFallback.endsWith('>') ? interiorFallback.slice(0, -1) : interiorFallback
      }
      return match
    })
  }
  if (Array.isArray(value)) {
    return value.map((item) => rewriteStartRefs(item, names, interiorFallback))
  }
  if (!isRecord(value)) return value
  const next: Record<string, unknown> = {}
  for (const [key, nested] of Object.entries(value)) {
    next[key] = rewriteStartRefs(nested, names, interiorFallback)
  }
  return next
}

/** Collects `<start.field>` names used anywhere in the workflow graph. */
export function collectStartFieldRefs(blocks: Array<{ subBlocks: unknown }>): string[] {
  const refs = new Set<string>()
  const walk = (value: unknown) => {
    if (typeof value === 'string') {
      for (const match of value.matchAll(START_REF)) refs.add(match[1])
      return
    }
    if (Array.isArray(value)) {
      for (const item of value) walk(item)
      return
    }
    if (!isRecord(value)) return
    for (const nested of Object.values(value)) walk(nested)
  }
  for (const block of blocks) walk(block.subBlocks)
  return [...refs]
}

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

/** Named Start fields the graph gate uses to match the compiled spec. */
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

/**
 * Writes this workflow's Start fields from the compiled spec. Later builder
 * steps must not scrape markdown for Start inputs.
 */
export async function syncStartInputFormatFromSpec(
  workflowId: string,
  startInputs: Array<{
    name: string
    type: string
    required: boolean
    example: unknown
    kind?: string
  }>
): Promise<void> {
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
  const nextFields: InputFormatField[] = startInputs.map((field) => ({
    name: field.name,
    type: field.type === 'files' ? 'file[]' : field.type,
    required: field.required,
    ...(field.kind ? { description: field.kind } : {}),
    ...(!field.required && field.type !== 'files' && field.example !== undefined
      ? { value: field.example }
      : {}),
  }))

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

/**
 * Rewrites `<start.thread_id>` onto the spec Start name `threadId` after freeze
 * restores the spec inputFormat. Runtime lookup is exact, so the alias fails.
 */
export async function alignStartRefsToSpec(
  workflowId: string,
  startInputs: Array<{ name: string }>,
  interiorFallback?: string | null
): Promise<void> {
  const names = specStartNameByCompact(startInputs)
  const fallback = interiorFallback ?? null

  const blocks = await db
    .select({
      id: workflowBlocks.id,
      subBlocks: workflowBlocks.subBlocks,
    })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  for (const block of blocks) {
    const next = rewriteStartRefs(block.subBlocks, names, fallback)
    if (JSON.stringify(next) === JSON.stringify(block.subBlocks)) continue
    await db.update(workflowBlocks).set({ subBlocks: next }).where(eq(workflowBlocks.id, block.id))
  }
}
