import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { stripVersionSuffix } from '@sim/utils/string'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import {
  getAvailableSimToolsSummary,
  isAllowedAgentBuilderTool,
} from '@/lib/agent-builder/available-tools'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { getAgentBuilderToolsContract } from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import {
  type AccessibleOAuthCredential,
  getAccessibleOAuthCredentials,
} from '@/lib/credentials/environment'
import { pickPreferredOAuthCredential } from '@/lib/credentials/pick-oauth-credential'
import { getProviderIdFromServiceId } from '@/lib/oauth/utils'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'
import { getAllBlocks, getBlock } from '@/blocks/registry'

/** Core canvas blocks that never need a Tools-step connection. */
const BUILTIN_BLOCK_TYPES = new Set([
  'starter',
  'start_trigger',
  'api_trigger',
  'chat_trigger',
  'manual_trigger',
  'input_trigger',
  'schedule',
  'webhook',
  'agent',
  'response',
  'function',
  'condition',
  'router',
  'variables',
  'note',
  'evaluator',
  'memory',
  'workflow',
  'workflow_input',
  'human_in_the_loop',
  'guardrails',
  'thinking',
  'wait',
  'loop',
  'parallel',
  'api',
  'knowledge',
  'table',
  'file',
  'chart_generator',
  'image_generator',
  'video_generator',
  'image_fusion',
  'a2a',
  'arena',
  'arena_development',
  'pi',
])

const CREDENTIAL_FIELD_IDS = new Set([
  'apiKey',
  'api_key',
  'token',
  'botToken',
  'accessToken',
  'secretKey',
])

interface ExtractedTool {
  id: string
  blockType: string
  name: string
  description: string
  authType: 'oauth' | 'api_key' | 'none'
  providerId?: string
  connected: boolean
}

function isBuiltinBlockType(blockType: string): boolean {
  const normalized = blockType.toLowerCase()
  return (
    BUILTIN_BLOCK_TYPES.has(normalized) || BUILTIN_BLOCK_TYPES.has(stripVersionSuffix(normalized))
  )
}

function inspectBlockForTool(params: {
  id: string
  blockType: string
  subBlockValues: Record<string, unknown>
  connectedProviders: Set<string>
}): ExtractedTool | null {
  const { id, blockType, subBlockValues, connectedProviders } = params
  if (isBuiltinBlockType(blockType)) return null

  const config = getBlock(blockType)
  if (!config) return null
  // Core blocks (File, Function, Condition, etc.) are not connectable integrations.
  if (config.category === 'blocks') return null

  const oauthSubBlock = config.subBlocks.find((sb) => sb.type === 'oauth-input')
  // Only treat dedicated credential field ids as API keys — not unrelated password fields
  // (e.g. File share password), which incorrectly made File show up as a connectable tool.
  const apiKeySubBlock = config.subBlocks.find((sb) => CREDENTIAL_FIELD_IDS.has(sb.id))

  if (oauthSubBlock || config.authMode === 'oauth') {
    const providerId = oauthSubBlock?.serviceId ?? blockType
    const canonicalProviderId = getProviderIdFromServiceId(providerId)
    const connected =
      connectedProviders.has(providerId) || connectedProviders.has(canonicalProviderId)

    return {
      id,
      blockType,
      name: config.name,
      description: config.description ?? `Connect ${config.name} for this workflow.`,
      authType: 'oauth',
      providerId,
      connected,
    }
  }

  if (apiKeySubBlock || config.authMode === 'api_key') {
    const val = apiKeySubBlock ? subBlockValues[apiKeySubBlock.id] : undefined
    const envKey = process.env[`${blockType.toUpperCase()}_API_KEY`]
    const connected =
      (typeof val === 'string' && val.trim().length > 0) ||
      (blockType === 'exa' && Boolean(envKey?.trim()))

    return {
      id,
      blockType,
      name: config.name,
      description: config.description ?? `Connect ${config.name} for this workflow.`,
      authType: 'api_key',
      connected,
    }
  }

  return null
}

const logger = createLogger('AgentBuilderToolsAPI')

const MAX_PRD_BYTES = 2 * 1024 * 1024

/**
 * LLM extraction from the PRD. Returns `null` when the model response cannot be
 * used so the caller can fall back to keyword matching. An empty array means the
 * PRD truly needs no connectable tools — that must not trigger the fallback.
 */
async function extractToolsFromPrdWithLlm(
  prdText: string,
  connectedProviders: Set<string>,
  seen: Set<string>
): Promise<ExtractedTool[] | null> {
  try {
    const availableTools = getAvailableSimToolsSummary()
    const { config, provider } = getAgentBuilderProvider()

    let raw = ''
    for await (const chunk of provider.chatCompletionStream({
      model: config.model,
      messages: [
        {
          role: 'system',
          content: `You identify the exact Arena tool block types required to implement an Agent PRD.
Available Arena Tools:
${availableTools}

Rules:
- Compare the Agent PRD against the Available Arena Tools list above.
- Return ONLY a JSON array of exact tool \`type\` strings (e.g. ["exa", "google_docs"]) that are actually required to build and run the workflow.
- Do NOT include built-in / non-connectable blocks (agent, start_trigger, response, function, condition, router, variables, api, knowledge, table, file, chart_generator, image_generator, video_generator, a2a, workflow).
- Only include tools that need an OAuth connection or API key.
- Do NOT include tools that are only mentioned as non-goals, "do not use", or examples.
- If the PRD says not to use a tool, omit it even if it appears elsewhere.
- If no external tools are required, return [].
- Output raw JSON only, no markdown fences or explanation.`,
        },
        {
          role: 'user',
          content: prdText,
        },
      ],
      temperature: 0,
      maxTokens: 400,
    })) {
      if (chunk.type === 'text' && chunk.content) {
        raw += chunk.content
      }
    }

    const match = /\[[\s\S]*\]/.exec(raw.trim())
    if (!match) return null

    const parsed = JSON.parse(match[0]) as unknown
    if (!Array.isArray(parsed)) return null

    const extracted: ExtractedTool[] = []
    for (const item of parsed) {
      if (typeof item !== 'string') continue
      const blockType = item.trim().toLowerCase()
      if (!blockType || seen.has(blockType) || !isAllowedAgentBuilderTool(blockType)) continue

      const tool = inspectBlockForTool({
        id: `prd-${blockType}`,
        blockType,
        subBlockValues: {},
        connectedProviders,
      })
      if (tool) {
        seen.add(blockType)
        extracted.push(tool)
      }
    }

    return extracted
  } catch (error) {
    logger.warn('LLM PRD tool extraction failed, falling back to keyword match', {
      error: getErrorMessage(error),
    })
    return null
  }
}

async function loadPrdText(workspaceId: string, prdPath: string | null): Promise<string | null> {
  if (!prdPath) return null
  try {
    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop()
    if (!fileName) return null
    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })
    if (!fileRecord) return null
    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })
    return buffer.toString('utf-8')
  } catch {
    return null
  }
}

function extractToolsFromPrd(
  prdText: string,
  connectedProviders: Set<string>,
  seen: Set<string>
): ExtractedTool[] {
  const lowerPrd = prdText.toLowerCase()
  const extracted: ExtractedTool[] = []

  for (const meta of getAllBlocks()) {
    if (
      meta.hideFromToolbar ||
      isBuiltinBlockType(meta.type) ||
      seen.has(meta.type) ||
      meta.category !== 'tools' ||
      !isAllowedAgentBuilderTool(meta.type)
    ) {
      continue
    }

    const typeToken = meta.type.toLowerCase()
    const nameToken = meta.name.toLowerCase()
    const typeRegex = new RegExp(
      `(?<![a-z0-9_])${typeToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9_])`,
      'i'
    )
    const nameRegex =
      nameToken.length >= 3
        ? new RegExp(`\\b${nameToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
        : null

    if (!typeRegex.test(lowerPrd) && !nameRegex?.test(lowerPrd)) {
      continue
    }

    const tool = inspectBlockForTool({
      id: `prd-${meta.type}`,
      blockType: meta.type,
      subBlockValues: {},
      connectedProviders,
    })
    if (tool) {
      seen.add(meta.type)
      extracted.push(tool)
    }
  }

  return extracted
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderToolsContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, refresh } = parsed.data.query
    const forceRefresh = refresh === 'true'
    const userId = session.user.id

    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const workflowId = agent.workflowId ?? null

    const accessibleCredentials: AccessibleOAuthCredential[] = await getAccessibleOAuthCredentials(
      workspaceId,
      userId
    )
    const userOwnedCredentials = accessibleCredentials.filter(
      (cred) => cred.ownerUserId === userId || cred.type === 'service_account'
    )
    const connectedProviders = new Set(userOwnedCredentials.map((cred) => cred.providerId))
    for (const block of getAllBlocks()) {
      const oauthSubBlock = block.subBlocks.find((sb) => sb.type === 'oauth-input')
      const serviceId = oauthSubBlock?.serviceId
      if (!serviceId) continue
      const canonicalProviderId = getProviderIdFromServiceId(serviceId)
      if (
        pickPreferredOAuthCredential(userOwnedCredentials, canonicalProviderId, userId) ||
        pickPreferredOAuthCredential(userOwnedCredentials, serviceId, userId)
      ) {
        connectedProviders.add(serviceId)
        connectedProviders.add(canonicalProviderId)
      }
    }

    const seen = new Set<string>()
    const tools: ExtractedTool[] = []

    const appendToolsFromWorkflow = async () => {
      if (!workflowId) return
      const normalized = await loadWorkflowFromNormalizedTables(workflowId)
      if (!normalized) return
      for (const block of Object.values(normalized.blocks)) {
        const flatValues: Record<string, unknown> = {}
        for (const [key, sb] of Object.entries(block.subBlocks ?? {})) {
          flatValues[key] = sb?.value
        }

        if (!seen.has(block.type)) {
          const extracted = inspectBlockForTool({
            id: block.id,
            blockType: block.type,
            subBlockValues: flatValues,
            connectedProviders,
          })
          if (extracted) {
            seen.add(block.type)
            tools.push(extracted)
          }
        }

        const nestedTools = block.subBlocks?.tools?.value
        if (Array.isArray(nestedTools)) {
          for (let idx = 0; idx < nestedTools.length; idx++) {
            const raw = nestedTools[idx]
            if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
            const item = raw as Record<string, unknown>
            const nestedType = typeof item.type === 'string' ? item.type : null
            if (!nestedType || seen.has(nestedType)) continue
            const nestedParams =
              item.params && typeof item.params === 'object' && !Array.isArray(item.params)
                ? (item.params as Record<string, unknown>)
                : {}
            const extracted = inspectBlockForTool({
              id: `${block.id}-tool-${idx}`,
              blockType: nestedType,
              subBlockValues: nestedParams,
              connectedProviders,
            })
            if (extracted) {
              seen.add(nestedType)
              tools.push(extracted)
            }
          }
        }
      }
    }

    const appendToolsFromPrd = async (): Promise<boolean> => {
      if (!agent.prdPath) return false
      const prdText = await loadPrdText(workspaceId, agent.prdPath)
      if (!prdText) return false
      const llmTools = await extractToolsFromPrdWithLlm(prdText, connectedProviders, seen)
      if (llmTools !== null) {
        tools.push(...llmTools)
      } else {
        tools.push(...extractToolsFromPrd(prdText, connectedProviders, seen))
      }
      return true
    }

    const persistRequiredTools = async () => {
      await db
        .update(agentBuilder)
        .set({ requiredTools: tools.map((t) => t.blockType) })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
    }

    if (forceRefresh) {
      // Refresh re-derives from the current PRD and overwrites requiredTools so
      // PRD edits (including "do not use" tools) replace the saved list.
      const fromPrd = await appendToolsFromPrd()
      if (!fromPrd) {
        await appendToolsFromWorkflow()
      }
      if (fromPrd || workflowId) {
        await persistRequiredTools()
      }
    } else if (Array.isArray(agent.requiredTools)) {
      for (const blockType of agent.requiredTools) {
        if (typeof blockType !== 'string' || seen.has(blockType)) continue
        const tool = inspectBlockForTool({
          id: `db-${blockType}`,
          blockType,
          subBlockValues: {},
          connectedProviders,
        })
        if (tool) {
          seen.add(blockType)
          tools.push(tool)
        }
      }
    } else {
      // requiredTools was cleared (e.g. after a PRD edit) or never saved — prefer
      // the PRD so the list matches the current product definition, not an older canvas.
      const fromPrd = await appendToolsFromPrd()
      if (!fromPrd) {
        await appendToolsFromWorkflow()
      }
      if (agent.prdPath || workflowId) {
        await persistRequiredTools()
      }
    }

    const requiredApis: Array<{
      name: string
      method: string
      endpoint: string
      authType: string
      description: string
    }> = workflowId
      ? [
          {
            name: `${agent.agentName} Execution API`,
            method: 'POST',
            endpoint: `/api/workflows/${workflowId}/execute`,
            authType: 'X-API-Key + X-Sim-Email',
            description: 'Executes the deployed agent workflow and returns the JSON response.',
          },
        ]
      : []

    for (const tool of tools) {
      requiredApis.push({
        name: `${tool.name} Integration`,
        method: 'EXTERNAL',
        endpoint: tool.providerId ?? tool.blockType,
        authType: tool.authType === 'oauth' ? 'OAuth' : 'API Key',
        description: tool.description,
      })
    }

    return NextResponse.json({
      workflowId,
      tools,
      requiredApis,
      allConnected: tools.every((t) => t.connected),
    })
  }
)
