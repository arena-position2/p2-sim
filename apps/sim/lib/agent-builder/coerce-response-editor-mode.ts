import { db } from '@sim/db'
import { workflowBlocks } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq } from 'drizzle-orm'

const logger = createLogger('CoerceResponseEditorMode')

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

type SubBlockMap = Record<string, { id?: string; type?: string; value?: unknown }>

/**
 * For Agent Builder structured sinks: force Response blocks onto Editor mode (`dataMode: json`).
 * If Builder has fields but `data` is empty, leave dataMode json so the model/user can fill JSON;
 * we do not invent a JSON body from builderData here.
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

  if (mode === 'json') {
    return { next: current, changed: false }
  }

  current.dataMode = {
    id: 'dataMode',
    type: typeof modeEntry?.type === 'string' ? modeEntry.type : 'dropdown',
    value: 'json',
  }
  return { next: current, changed: true }
}

/** Persist Editor mode on every Response block in the workflow. Returns how many blocks changed. */
export async function coerceWorkflowResponseBlocksToEditor(workflowId: string): Promise<number> {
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
    const { next, changed } = coerceResponseSubBlocksToEditor(block.subBlocks)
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
