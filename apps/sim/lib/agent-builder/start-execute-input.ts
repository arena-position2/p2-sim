import { db } from '@sim/db'
import { workflowBlocks } from '@sim/db/schema'
import { eq } from 'drizzle-orm'
import { normalizeInputFormatValue } from '@/lib/workflows/input-format'
import { canonicalInputFormatFieldType } from '@/lib/workflows/input-format-schema'
import { isInputDefinitionTrigger } from '@/lib/workflows/triggers/input-definition-triggers'
import type { InputFormatField } from '@/lib/workflows/types'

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
  if (startInputs.length === 0) return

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
    ...(!field.required && field.example !== undefined ? { value: field.example } : {}),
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
