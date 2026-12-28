import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'

const STARTER_ONLY_BLOCK_TYPES = new Set([
  'starter',
  'start_trigger',
  'api_trigger',
  'chat_trigger',
  'manual_trigger',
  'input_trigger',
])

/**
 * True when the workflow still has only Start/trigger shell blocks and no
 * real PRD steps yet — the usual incomplete first-build outcome.
 */
export async function isBareWorkflowShell(workflowId: string): Promise<boolean> {
  const state = await loadWorkflowFromNormalizedTables(workflowId)
  if (!state) return true
  const blocks = Object.values(state.blocks)
  if (blocks.length === 0) return true
  return blocks.every((block) => STARTER_ONLY_BLOCK_TYPES.has(block.type))
}
