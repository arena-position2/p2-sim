import { db } from '@sim/db'
import { workflow, workflowBlocks } from '@sim/db/schema'
import { eq, inArray } from 'drizzle-orm'
import { normalizeInputFormatValue } from '@/lib/workflows/input-format'
import { isInputDefinitionTrigger } from '@/lib/workflows/triggers/input-definition-triggers'
import { START_BLOCK_RESERVED_FIELDS } from '@/lib/workflows/types'

type SubBlockMap = Record<string, { id?: string; type?: string; value?: unknown } | undefined>

const START_REF = /<start\.([A-Za-z_][\w]*)/g
const QUOTED_WORKFLOW_REF = /(['"])<([A-Za-z_][\w]*\.[\w.]+)>\1/g
const RESERVED_START_FIELDS = new Set(
  START_BLOCK_RESERVED_FIELDS.map((fieldName) => fieldName.toLowerCase())
)

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function collectStartRefs(value: unknown, refs: Set<string>): void {
  if (typeof value === 'string') {
    for (const match of value.matchAll(START_REF)) {
      refs.add(match[1].toLowerCase())
    }
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStartRefs(item, refs)
    return
  }
  if (!isRecord(value)) return
  for (const nested of Object.values(value)) collectStartRefs(nested, refs)
}

function tableSortIsUsable(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return true
    if (trimmed === '[object Object]') return false
    try {
      JSON.parse(trimmed)
      return true
    } catch {
      return false
    }
  }
  return Array.isArray(value) || isRecord(value)
}

/**
 * Repairs Copilot graphs that Agent Builder can deploy and run: stringify Table
 * Sort objects, unquote Function workflow refs, and drop unused reserved Start
 * fields.
 */
export async function sanitizeBuiltWorkflow(
  workflowId: string,
  options?: { pruneReservedStartFields?: boolean }
): Promise<boolean> {
  const pruneReservedStartFields = options?.pruneReservedStartFields !== false
  const blocks = await db
    .select({
      id: workflowBlocks.id,
      type: workflowBlocks.type,
      subBlocks: workflowBlocks.subBlocks,
    })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  const startRefs = new Set<string>()
  for (const block of blocks) collectStartRefs(block.subBlocks, startRefs)

  let graphChanged = false
  for (const block of blocks) {
    const subBlocks = (block.subBlocks ?? {}) as SubBlockMap
    let next = subBlocks
    let changed = false

    if (block.type === 'table_v2' || block.type === 'table') {
      const order = next.order
      if (order && !tableSortIsUsable(order.value)) {
        next = {
          ...next,
          order: { ...order, value: '' },
        }
        changed = true
      } else if (order && (Array.isArray(order.value) || isRecord(order.value))) {
        next = {
          ...next,
          order: { ...order, value: JSON.stringify(order.value) },
        }
        changed = true
      }
    }

    if (block.type === 'function') {
      const code = next.code
      if (typeof code?.value === 'string') {
        const unquoted = code.value.replace(QUOTED_WORKFLOW_REF, '<$2>')
        if (unquoted !== code.value) {
          next = {
            ...next,
            code: { ...code, value: unquoted },
          }
          changed = true
        }
      }
    }

    if (pruneReservedStartFields && startRefs.size > 0 && isInputDefinitionTrigger(block.type)) {
      const inputFormat = next.inputFormat
      const fields = normalizeInputFormatValue(inputFormat?.value)
      const kept = fields.filter((field) => {
        const name = field.name?.trim()
        if (!name) return false
        const lower = name.toLowerCase()
        if (!RESERVED_START_FIELDS.has(lower)) return true
        return startRefs.has(lower)
      })
      if (kept.length !== fields.length && inputFormat) {
        next = {
          ...next,
          inputFormat: { ...inputFormat, value: kept },
        }
        changed = true
      }
    }

    if (!changed) continue
    graphChanged = true
    await db.update(workflowBlocks).set({ subBlocks: next }).where(eq(workflowBlocks.id, block.id))
  }

  return graphChanged
}

function workflowSignature(blocks: Array<{ type: string; subBlocks: unknown }>): string {
  const types = blocks
    .map((block) => block.type)
    .sort()
    .join(',')
  const tables = blocks
    .flatMap((block) => {
      if (block.type !== 'table_v2' && block.type !== 'table') return []
      const subBlocks = (block.subBlocks ?? {}) as SubBlockMap
      const tableId =
        (typeof subBlocks.tableSelector?.value === 'string' && subBlocks.tableSelector.value) ||
        (typeof subBlocks.manualTableId?.value === 'string' && subBlocks.manualTableId.value) ||
        ''
      return tableId ? [tableId] : []
    })
    .sort()
    .join(',')
  const start = blocks.find((block) => isInputDefinitionTrigger(block.type))
  const startFields = normalizeInputFormatValue(
    ((start?.subBlocks ?? {}) as SubBlockMap).inputFormat?.value
  )
    .map((field) => field.name?.trim().toLowerCase() ?? '')
    .filter(Boolean)
    .sort()
    .join(',')
  return `${types}|${tables}|${startFields}`
}

function workflowHasUsableTableSorts(blocks: Array<{ type: string; subBlocks: unknown }>): boolean {
  return blocks.every((block) => {
    if (block.type !== 'table_v2' && block.type !== 'table') return true
    const order = ((block.subBlocks ?? {}) as SubBlockMap).order?.value
    return tableSortIsUsable(order)
  })
}

const SPEC_WORKFLOW_DESCRIPTION_PREFIX = 'agent builder execute api '

function specApiKey(description: string | null): string | null {
  const trimmed = description?.trim().toLowerCase() ?? ''
  if (!trimmed.startsWith(SPEC_WORKFLOW_DESCRIPTION_PREFIX)) return null
  const specName = trimmed.slice(SPEC_WORKFLOW_DESCRIPTION_PREFIX.length).trim()
  return specName || null
}

/**
 * Drops a later linked workflow that repeats the same Start fields, tables, and
 * block types as an earlier one. Distinct spec execute APIs stay even when both
 * are still Start-only shells. Keeps the copy whose Table Sort values can run.
 */
export async function dedupeLinkedWorkflowIds(
  primaryWorkflowId: string,
  workflowIds: string[]
): Promise<string[]> {
  const linkedIds = workflowIds.filter((id) => id !== primaryWorkflowId)
  if (linkedIds.length < 2) return workflowIds

  const graphs = new Map<string, Array<{ type: string; subBlocks: unknown }>>()
  for (const workflowId of linkedIds) {
    graphs.set(
      workflowId,
      await db
        .select({
          type: workflowBlocks.type,
          subBlocks: workflowBlocks.subBlocks,
        })
        .from(workflowBlocks)
        .where(eq(workflowBlocks.workflowId, workflowId))
    )
  }

  const metaRows = await db
    .select({ id: workflow.id, description: workflow.description })
    .from(workflow)
    .where(inArray(workflow.id, linkedIds))
  const specApiById = new Map(metaRows.map((row) => [row.id, specApiKey(row.description)]))

  const keptIds = new Set<string>()
  const keptBySignature = new Map<string, string>()
  for (const workflowId of linkedIds) {
    const blocks = graphs.get(workflowId) ?? []
    const signature = workflowSignature(blocks)
    const specApi = specApiById.get(workflowId) ?? null
    const existingId = keptBySignature.get(signature)
    if (!existingId) {
      keptBySignature.set(signature, workflowId)
      keptIds.add(workflowId)
      continue
    }
    const existingSpecApi = specApiById.get(existingId) ?? null
    if (specApi && existingSpecApi && specApi !== existingSpecApi) {
      keptIds.add(workflowId)
      continue
    }
    if (existingSpecApi && existingSpecApi !== specApi) {
      continue
    }
    const existingOk = workflowHasUsableTableSorts(graphs.get(existingId) ?? [])
    const candidateOk = workflowHasUsableTableSorts(blocks)
    const preferCandidate = Boolean(specApi && !existingSpecApi)
    if (preferCandidate || (!existingOk && candidateOk)) {
      keptIds.delete(existingId)
      keptBySignature.set(signature, workflowId)
      keptIds.add(workflowId)
    } else if (existingOk === candidateOk) {
      keptIds.delete(existingId)
      keptBySignature.set(signature, workflowId)
      keptIds.add(workflowId)
    }
  }

  return workflowIds.filter((id) => id === primaryWorkflowId || keptIds.has(id))
}

export async function finalizeAgentBuilderWorkflows(params: {
  primaryWorkflowId: string
  workflowIds: Iterable<string>
}): Promise<string[]> {
  const workflowIds = Array.from(new Set(params.workflowIds))
  for (const workflowId of workflowIds) {
    await sanitizeBuiltWorkflow(workflowId, {
      pruneReservedStartFields: workflowId !== params.primaryWorkflowId,
    })
  }
  return dedupeLinkedWorkflowIds(params.primaryWorkflowId, workflowIds)
}
