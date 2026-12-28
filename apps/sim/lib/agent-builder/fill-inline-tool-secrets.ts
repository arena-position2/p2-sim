import { db } from '@sim/db'
import { agentBuilder, workflowBlocks } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { classifyToolBlock } from '@/lib/agent-builder/tool-auth'
import { decryptSecret } from '@/lib/core/security/encryption'

const logger = createLogger('AgentBuilderFillInlineToolSecrets')

function asSubBlocks(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return { ...(value as Record<string, unknown>) }
  }
  return {}
}

/**
 * Writes one inline API key onto every block of `blockType` in the workflow.
 * Returns whether at least one block was updated.
 */
export async function writeInlineSecretOntoWorkflow(params: {
  workflowId: string
  blockType: string
  fieldId: string
  secret: string
}): Promise<boolean> {
  let blocks: Array<{ id: string; type: string; subBlocks: unknown }>
  try {
    blocks = await db
      .select({
        id: workflowBlocks.id,
        type: workflowBlocks.type,
        subBlocks: workflowBlocks.subBlocks,
      })
      .from(workflowBlocks)
      .where(eq(workflowBlocks.workflowId, params.workflowId))
  } catch (error) {
    logger.warn('Could not read workflow blocks to fill an API key', {
      workflowId: params.workflowId,
      blockType: params.blockType,
      error: getErrorMessage(error),
    })
    throw new Error('Could not save the API key onto its tool.')
  }

  let wrote = false
  for (const block of blocks) {
    const subBlocks = asSubBlocks(block.subBlocks)
    let changed = false

    const classified = classifyToolBlock(block.type)
    if (classified?.blockType === params.blockType && classified.secretFieldId) {
      const fieldId = classified.secretFieldId
      const current = subBlocks[fieldId]
      const base: Record<string, unknown> =
        current && typeof current === 'object' && !Array.isArray(current)
          ? { ...(current as Record<string, unknown>) }
          : {}
      subBlocks[fieldId] = {
        id: fieldId,
        type: 'short-input',
        ...base,
        value: params.secret,
      }
      changed = true
    }

    const toolsEntry = subBlocks.tools
    const toolsValue =
      toolsEntry && typeof toolsEntry === 'object' && !Array.isArray(toolsEntry)
        ? (toolsEntry as { value?: unknown }).value
        : undefined
    if (Array.isArray(toolsValue)) {
      let toolsChanged = false
      const nextTools = toolsValue.map((raw) => {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw
        const item = raw as Record<string, unknown>
        const nestedType = typeof item.type === 'string' ? item.type : ''
        const nested = nestedType ? classifyToolBlock(nestedType) : null
        if (!nested || nested.blockType !== params.blockType || !nested.secretFieldId) return raw
        const nestedParams =
          item.params && typeof item.params === 'object' && !Array.isArray(item.params)
            ? { ...(item.params as Record<string, unknown>) }
            : {}
        nestedParams[nested.secretFieldId] = params.secret
        toolsChanged = true
        return { ...item, params: nestedParams }
      })
      if (toolsChanged) {
        const base: Record<string, unknown> =
          toolsEntry && typeof toolsEntry === 'object' && !Array.isArray(toolsEntry)
            ? { ...(toolsEntry as Record<string, unknown>) }
            : {}
        subBlocks.tools = { id: 'tools', type: 'tool-input', ...base, value: nextTools }
        changed = true
      }
    }

    if (!changed) continue
    try {
      await db
        .update(workflowBlocks)
        .set({ subBlocks, updatedAt: new Date() })
        .where(eq(workflowBlocks.id, block.id))
      wrote = true
    } catch (error) {
      logger.warn('Could not save an API key onto a workflow block', {
        workflowId: params.workflowId,
        blockId: block.id,
        error: getErrorMessage(error),
      })
      throw new Error('Could not save the API key onto its tool.')
    }
  }
  return wrote
}

/**
 * Copies held inline keys onto the built workflows, then drops the copies that landed.
 * A key with no matching block stays on the agent until a later build.
 */
export async function applyHeldInlineToolSecrets(params: {
  agentId: string
  workflowIds: Iterable<string>
  /**
   * Leave the ciphertext on the agent. Verify edits can replace a block and drop the key;
   * a later apply in the same build writes it back. The last apply of the build omits this.
   */
  retainHold?: boolean
}): Promise<void> {
  const workflowIds = [...new Set(params.workflowIds)].filter((id) => id.length > 0)
  if (workflowIds.length === 0) return

  let secrets: Record<string, string> | null
  try {
    const [agent] = await db
      .select({ toolSecrets: agentBuilder.toolSecrets })
      .from(agentBuilder)
      .where(eq(agentBuilder.id, params.agentId))
      .limit(1)
    secrets = agent?.toolSecrets ?? null
  } catch (error) {
    logger.warn('Could not read held API keys for the built workflow', {
      agentId: params.agentId,
      error: getErrorMessage(error),
    })
    throw new Error('Could not save the API key onto its tool.')
  }
  if (!secrets || Object.keys(secrets).length === 0) return

  const remaining = { ...secrets }
  for (const [blockType, encrypted] of Object.entries(secrets)) {
    const classified = classifyToolBlock(blockType)
    if (!classified || classified.authType !== 'api_key' || !classified.secretFieldId) continue
    let decrypted: string
    try {
      decrypted = (await decryptSecret(encrypted)).decrypted
    } catch (error) {
      logger.warn('Could not decrypt a held API key', {
        agentId: params.agentId,
        blockType,
        error: getErrorMessage(error),
      })
      throw new Error('Could not save the API key onto its tool.')
    }
    let wrote = false
    for (const workflowId of workflowIds) {
      const updated = await writeInlineSecretOntoWorkflow({
        workflowId,
        blockType: classified.blockType,
        fieldId: classified.secretFieldId,
        secret: decrypted,
      })
      wrote = wrote || updated
    }
    if (wrote) delete remaining[blockType]
  }

  if (params.retainHold) return

  try {
    await db
      .update(agentBuilder)
      .set({ toolSecrets: Object.keys(remaining).length > 0 ? remaining : null })
      .where(eq(agentBuilder.id, params.agentId))
  } catch (error) {
    logger.warn('Could not clear held API keys after copying them onto the workflow', {
      agentId: params.agentId,
      error: getErrorMessage(error),
    })
  }
}

export async function holdOrWriteInlineToolSecret(params: {
  agentId: string
  workspaceId: string
  blockType: string
  secret: string
  encrypted: string
  workflowIds: Iterable<string>
}): Promise<void> {
  const classified = classifyToolBlock(params.blockType)
  if (!classified || classified.authType !== 'api_key' || !classified.secretFieldId) {
    throw new Error('This tool does not take an API key here.')
  }

  let wrote = false
  for (const workflowId of new Set(params.workflowIds)) {
    const updated = await writeInlineSecretOntoWorkflow({
      workflowId,
      blockType: classified.blockType,
      fieldId: classified.secretFieldId,
      secret: params.secret,
    })
    wrote = wrote || updated
  }

  const [agent] = await db
    .select({ toolSecrets: agentBuilder.toolSecrets })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  const secrets = { ...(agent?.toolSecrets ?? {}) }
  if (wrote) delete secrets[classified.blockType]
  else secrets[classified.blockType] = params.encrypted

  await db
    .update(agentBuilder)
    .set({ toolSecrets: Object.keys(secrets).length > 0 ? secrets : null })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
}
