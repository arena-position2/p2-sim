import { isAllowedAgentBuilderTool } from '@/lib/agent-builder/available-tools'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { getAllBlocks } from '@/blocks/registry'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Block types named in the PRD tools section. Matches the tools-step scan:
 * toolbar tool blocks whose type or display name appears in that section.
 */
export function blockTypesNamedInPrdSection(section: string | null): string[] {
  if (!section?.trim()) return []
  const found: string[] = []
  for (const block of getAllBlocks()) {
    if (block.hideFromToolbar || block.category !== 'tools') continue
    if (!isAllowedAgentBuilderTool(block.type)) continue
    const typeToken = block.type.toLowerCase()
    const typePattern = new RegExp(`(?<![a-z0-9_])${escapeRegExp(typeToken)}(?![a-z0-9_])`, 'i')
    const nameToken = block.name.toLowerCase()
    const namePattern =
      nameToken.length >= 3 ? new RegExp(`\\b${escapeRegExp(nameToken)}\\b`, 'i') : null
    if (!typePattern.test(section) && !namePattern?.test(section)) continue
    found.push(block.type)
  }
  return found
}

/** Block types on the canvas, including tools nested on an Agent block. */
export async function presentWorkflowBlockTypes(workflowId: string): Promise<Set<string>> {
  const state = await loadWorkflowFromNormalizedTables(workflowId)
  const present = new Set<string>()
  if (!state) return present
  for (const block of Object.values(state.blocks)) {
    present.add(block.type)
    const nested = block.subBlocks?.tools?.value
    if (!Array.isArray(nested)) continue
    for (const item of nested) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue
      const type = 'type' in item && typeof item.type === 'string' ? item.type : null
      if (type) present.add(type)
    }
  }
  return present
}

/** Required types that are not yet a block or an Agent tool. */
export async function missingRequiredBlockTypes(
  workflowId: string,
  required: readonly string[]
): Promise<string[]> {
  if (required.length === 0) return []
  const present = await presentWorkflowBlockTypes(workflowId)
  return required.filter((type) => !present.has(type))
}
