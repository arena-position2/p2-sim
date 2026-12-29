import { db } from '@sim/db'
import { workflowBlocks } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq } from 'drizzle-orm'
import type { AgentSpecWorkflow } from '@/lib/agent-builder/agent-spec'
import { convertBuilderDataToJsonString, type JSONProperty } from '@/executor/utils/builder-data'

const logger = createLogger('CoerceResponseEditorMode')

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

type SubBlockMap = Record<string, { id?: string; type?: string; value?: unknown }>

function hasNonEmptyData(data: unknown): boolean {
  if (typeof data === 'string' && data.trim().length > 0) return true
  if (isRecord(data) && Object.keys(data).length > 0) return true
  return false
}

function builderProperties(builderData: unknown): JSONProperty[] | null {
  if (Array.isArray(builderData) && builderData.length > 0) {
    return builderData as JSONProperty[]
  }
  if (typeof builderData === 'string' && builderData.trim()) {
    try {
      const parsed: unknown = JSON.parse(builderData)
      return Array.isArray(parsed) && parsed.length > 0 ? (parsed as JSONProperty[]) : null
    } catch {
      return null
    }
  }
  return null
}

const UNQUOTED_WORKFLOW_REF = /:\s*(<[^<>]+>)/g

/**
 * Parses Response Editor JSON, including bodies that use unquoted `<block.field>` refs.
 * Those refs are valid at execute time and are not valid JSON until quoted.
 */
export function parseResponseEditorObject(data: unknown): Record<string, unknown> | null {
  if (isRecord(data)) return { ...data }
  if (typeof data !== 'string' || !data.trim()) return null
  const candidates = [data, data.replace(UNQUOTED_WORKFLOW_REF, ': "$1"')]
  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate)
      if (isRecord(parsed)) return { ...parsed }
    } catch {}
  }
  return null
}

function compactName(value: string): string {
  return value.replace(/[_-]/g, '').toLowerCase()
}

function aliasKey(existing: string[], wanted: string): string | undefined {
  if (existing.includes(wanted)) return wanted
  const compactWanted = compactName(wanted)
  return existing.find((key) => compactName(key) === compactWanted)
}

/**
 * For Agent Builder structured sinks: force Response blocks onto Editor mode (`dataMode: json`).
 * When Builder has fields and Editor `data` is empty, copy those fields into `data`.
 */
export function coerceResponseSubBlocksToEditor(subBlocks: unknown): {
  next: SubBlockMap
  changed: boolean
} {
  const current: SubBlockMap = isRecord(subBlocks)
    ? (structuredClone(subBlocks) as SubBlockMap)
    : {}
  const modeEntry = current.dataMode
  const mode = modeEntry && typeof modeEntry === 'object' ? modeEntry.value : undefined
  let changed = false

  if (mode !== 'json') {
    current.dataMode = {
      id: 'dataMode',
      type: typeof modeEntry?.type === 'string' ? modeEntry.type : 'dropdown',
      value: 'json',
    }
    changed = true
  }

  const dataEntry = current.data
  const dataValue = dataEntry && typeof dataEntry === 'object' ? dataEntry.value : undefined
  const builderEntry = current.builderData
  const builderValue =
    builderEntry && typeof builderEntry === 'object' ? builderEntry.value : undefined
  const properties = builderProperties(builderValue)
  if (!hasNonEmptyData(dataValue) && properties) {
    current.data = {
      id: 'data',
      type: typeof dataEntry?.type === 'string' ? dataEntry.type : 'code',
      value: convertBuilderDataToJsonString(properties),
    }
    changed = true
  }

  return { next: current, changed }
}

/** Rename Response Editor keys onto the spec output names when they differ only by case or underscores. */
function alignResponseSubBlocksToSpec(
  subBlocks: unknown,
  outputSchema: AgentSpecWorkflow['outputSchema']
): { next: SubBlockMap; changed: boolean } {
  const { next, changed: coerced } = coerceResponseSubBlocksToEditor(subBlocks)
  const dataEntry = next.data
  const parsed = parseResponseEditorObject(
    dataEntry && typeof dataEntry === 'object' ? dataEntry.value : undefined
  )
  if (!parsed || outputSchema.length === 0) {
    return { next, changed: coerced }
  }

  const existing = Object.keys(parsed)
  const renamed: Record<string, unknown> = { ...parsed }
  let renamedAny = false
  for (const field of outputSchema) {
    const alias = aliasKey(existing, field.name)
    if (!alias || alias === field.name || Object.hasOwn(renamed, field.name)) continue
    renamed[field.name] = renamed[alias]
    delete renamed[alias]
    renamedAny = true
  }
  if (!renamedAny) return { next, changed: coerced }

  next.data = {
    id: 'data',
    type: typeof dataEntry?.type === 'string' ? dataEntry.type : 'code',
    value: JSON.stringify(renamed, null, 2),
  }
  return { next, changed: true }
}

/** Persist Editor mode on every Response block in the workflow. Returns how many blocks changed. */
export async function coerceWorkflowResponseBlocksToEditor(
  workflowId: string,
  outputSchema?: AgentSpecWorkflow['outputSchema']
): Promise<number> {
  const blocks = await db
    .select({
      id: workflowBlocks.id,
      type: workflowBlocks.type,
      subBlocks: workflowBlocks.subBlocks,
    })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  let changedCount = 0
  for (const block of blocks) {
    if (block.type !== 'response') continue
    const { next, changed } = outputSchema
      ? alignResponseSubBlocksToSpec(block.subBlocks, outputSchema)
      : coerceResponseSubBlocksToEditor(block.subBlocks)
    if (!changed) continue
    await db
      .update(workflowBlocks)
      .set({ subBlocks: next, updatedAt: new Date() })
      .where(and(eq(workflowBlocks.id, block.id), eq(workflowBlocks.workflowId, workflowId)))
    changedCount += 1
  }

  if (changedCount > 0) {
    logger.info('Coerced Response blocks to Editor mode', { workflowId, changedCount })
  }
  return changedCount
}
