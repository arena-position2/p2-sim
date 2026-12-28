import { db } from '@sim/db'
import { agentBuilder, workflowBlocks } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq, isNull, or, sql } from 'drizzle-orm'
import {
  type AccessibleOAuthCredential,
  getAccessibleOAuthCredentials,
} from '@/lib/credentials/environment'
import {
  matchingProviderCredentials,
  pickPreferredOAuthCredential,
} from '@/lib/credentials/pick-oauth-credential'
import { getProviderIdFromServiceId } from '@/lib/oauth/utils'
import { getBlock } from '@/blocks/registry'

const logger = createLogger('AgentBuilderFillOAuthCredentials')

function isEmptyCredentialValue(value: unknown): boolean {
  if (value == null) return true
  if (typeof value === 'string') return value.trim().length === 0
  return false
}

function readSubBlockValue(entry: unknown): unknown {
  if (entry && typeof entry === 'object' && 'value' in entry) {
    return (entry as { value?: unknown }).value
  }
  return undefined
}

/**
 * Writes the signed-in user's OAuth credential into every empty `oauth-input`
 * on the workflow. Copilot's tool-call injection does not run for blocks it
 * places on the canvas, so a build can leave those pickers blank.
 */
export async function fillEmptyOAuthCredentials(params: {
  workflowId: string
  workspaceId: string
  userId: string
  /** Credential chosen on the Tools step, keyed by block type. */
  accountChoices?: Record<string, string>
}): Promise<number> {
  let credentials: AccessibleOAuthCredential[]
  try {
    credentials = await getAccessibleOAuthCredentials(params.workspaceId, params.userId)
  } catch (error) {
    logger.warn('Could not load OAuth credentials for the built workflow', {
      workflowId: params.workflowId,
      userId: params.userId,
      error: getErrorMessage(error),
    })
    return 0
  }
  if (credentials.length === 0) return 0
  const accessibleIds = new Set(credentials.map((cred) => cred.id))
  let accountChoices = params.accountChoices
  if (!accountChoices) {
    const [owner] = await db
      .select({ toolAccounts: agentBuilder.toolAccounts })
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.workspaceId, params.workspaceId),
          isNull(agentBuilder.deletedAt),
          or(
            eq(agentBuilder.workflowId, params.workflowId),
            sql`${agentBuilder.workflowIds} @> ${JSON.stringify([params.workflowId])}::jsonb`
          )
        )
      )
      .limit(1)
    accountChoices = owner?.toolAccounts ?? {}
  }

  let blocks: Array<{
    id: string
    type: string
    subBlocks: unknown
  }>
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
    logger.warn('Could not read workflow blocks to fill OAuth credentials', {
      workflowId: params.workflowId,
      error: getErrorMessage(error),
    })
    return 0
  }

  let filled = 0
  for (const block of blocks) {
    const config = getBlock(block.type)
    if (!config || !Array.isArray(config.subBlocks)) continue

    const subBlocks =
      block.subBlocks && typeof block.subBlocks === 'object' && !Array.isArray(block.subBlocks)
        ? { ...(block.subBlocks as Record<string, unknown>) }
        : {}

    let blockFilled = 0
    for (const subBlock of config.subBlocks) {
      if (subBlock.type !== 'oauth-input') continue
      if (typeof subBlock.serviceId !== 'string' || subBlock.serviceId.length === 0) continue
      const existingValue = readSubBlockValue(subBlocks[subBlock.id])
      const hasValidCredential =
        !isEmptyCredentialValue(existingValue) &&
        typeof existingValue === 'string' &&
        accessibleIds.has(existingValue.trim())
      if (hasValidCredential) continue

      const canonicalProviderId = getProviderIdFromServiceId(subBlock.serviceId)
      const chosenId = accountChoices?.[block.type]
      const chosen = chosenId
        ? credentials.find((credential) => credential.id === chosenId)
        : undefined
      const ownMatches = credentials.filter(
        (credential) =>
          credential.ownerUserId === params.userId || credential.type === 'service_account'
      )
      const ambiguous =
        !chosen &&
        (matchingProviderCredentials(ownMatches, canonicalProviderId).length > 1 ||
          matchingProviderCredentials(ownMatches, subBlock.serviceId).length > 1)
      const picked = ambiguous
        ? undefined
        : (chosen ??
          pickPreferredOAuthCredential(credentials, canonicalProviderId, params.userId) ??
          pickPreferredOAuthCredential(credentials, subBlock.serviceId, params.userId))
      if (!picked) continue

      const current = subBlocks[subBlock.id]
      const base: Record<string, unknown> =
        current && typeof current === 'object' && !Array.isArray(current)
          ? { ...(current as Record<string, unknown>) }
          : {}
      subBlocks[subBlock.id] = {
        id: subBlock.id,
        type: subBlock.type,
        ...base,
        value: picked.id,
      }
      blockFilled += 1
    }

    // Also fill OAuth credentials on tools attached inside an Agent block's `tools` array
    const rawToolsValue = readSubBlockValue(subBlocks.tools)
    if (Array.isArray(rawToolsValue)) {
      let toolsModified = false
      const updatedTools = rawToolsValue.map((rawTool) => {
        if (!rawTool || typeof rawTool !== 'object' || Array.isArray(rawTool)) return rawTool
        const toolEntry = rawTool as Record<string, unknown>
        const toolType = typeof toolEntry.type === 'string' ? toolEntry.type : null
        if (!toolType) return rawTool

        const toolConfig = getBlock(toolType)
        if (!toolConfig || !Array.isArray(toolConfig.subBlocks)) return rawTool

        const oauthSubBlock = toolConfig.subBlocks.find(
          (sb) =>
            sb.type === 'oauth-input' && typeof sb.serviceId === 'string' && sb.serviceId.length > 0
        )
        if (!oauthSubBlock?.serviceId) return rawTool

        const existingParams =
          toolEntry.params &&
          typeof toolEntry.params === 'object' &&
          !Array.isArray(toolEntry.params)
            ? { ...(toolEntry.params as Record<string, unknown>) }
            : {}

        const currentVal = existingParams[oauthSubBlock.id] ?? existingParams.oauthCredential
        const hasValidCredential =
          !isEmptyCredentialValue(currentVal) &&
          typeof currentVal === 'string' &&
          accessibleIds.has(currentVal.trim())
        if (hasValidCredential) return rawTool

        const canonicalProviderId = getProviderIdFromServiceId(oauthSubBlock.serviceId)
        const chosenId = accountChoices?.[toolType]
        const chosen = chosenId
          ? credentials.find((credential) => credential.id === chosenId)
          : undefined
        const ownMatches = credentials.filter(
          (credential) =>
            credential.ownerUserId === params.userId || credential.type === 'service_account'
        )
        const ambiguous =
          !chosen &&
          (matchingProviderCredentials(ownMatches, canonicalProviderId).length > 1 ||
            matchingProviderCredentials(ownMatches, oauthSubBlock.serviceId).length > 1)
        const picked = ambiguous
          ? undefined
          : (chosen ??
            pickPreferredOAuthCredential(credentials, canonicalProviderId, params.userId) ??
            pickPreferredOAuthCredential(credentials, oauthSubBlock.serviceId, params.userId))
        if (!picked) return rawTool

        existingParams[oauthSubBlock.id] = picked.id
        toolsModified = true
        blockFilled += 1
        return {
          ...toolEntry,
          params: existingParams,
        }
      })

      if (toolsModified) {
        const currentToolsSubBlock = subBlocks.tools
        const baseTools: Record<string, unknown> =
          currentToolsSubBlock &&
          typeof currentToolsSubBlock === 'object' &&
          !Array.isArray(currentToolsSubBlock)
            ? { ...(currentToolsSubBlock as Record<string, unknown>) }
            : {}
        subBlocks.tools = {
          id: 'tools',
          type: 'tool-input',
          ...baseTools,
          value: updatedTools,
        }
      }
    }

    if (blockFilled === 0) continue

    try {
      await db
        .update(workflowBlocks)
        .set({ subBlocks, updatedAt: new Date() })
        .where(eq(workflowBlocks.id, block.id))
      filled += blockFilled
    } catch (error) {
      logger.warn('Could not save an OAuth credential onto a workflow block', {
        workflowId: params.workflowId,
        blockId: block.id,
        error: getErrorMessage(error),
      })
    }
  }

  if (filled > 0) {
    logger.info('Filled empty OAuth credentials on built workflow', {
      workflowId: params.workflowId,
      userId: params.userId,
      filled,
    })
  }

  return filled
}
