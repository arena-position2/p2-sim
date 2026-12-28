import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { stripVersionSuffix } from '@sim/utils/string'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { agentBuilderAccess } from '@/lib/agent-builder/access'
import { readStoredSpec } from '@/lib/agent-builder/application/spec'
import {
  getAvailableSimToolsSummary,
  isAllowedAgentBuilderTool,
} from '@/lib/agent-builder/available-tools'
import { holdOrWriteInlineToolSecret } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { classifyToolBlock, isToolReady } from '@/lib/agent-builder/tool-auth'
import {
  getAgentBuilderToolsContract,
  saveAgentBuilderToolSecretContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { encryptSecret } from '@/lib/core/security/encryption'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import {
  type AccessibleOAuthCredential,
  getAccessibleOAuthCredentials,
} from '@/lib/credentials/environment'
import {
  matchingProviderCredentials,
  pickPreferredOAuthCredential,
} from '@/lib/credentials/pick-oauth-credential'
import { getProviderIdFromServiceId } from '@/lib/oauth/utils'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { getAllBlocks } from '@/blocks/registry'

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

interface ExtractedTool {
  id: string
  blockType: string
  name: string
  description: string
  authType: 'oauth' | 'service_account' | 'api_key'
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
  heldSecretTypes: ReadonlySet<string>
  /** Keys already written onto a workflow block, keyed by the current block type. */
  blockSecretValues?: ReadonlyMap<string, Record<string, unknown>>
}): ExtractedTool | null {
  const { id, blockType, connectedProviders, heldSecretTypes, blockSecretValues } = params
  if (isBuiltinBlockType(blockType)) return null

  const classified = classifyToolBlock(blockType)
  if (!classified) return null

  const fromWorkflow = blockSecretValues?.get(classified.blockType) ?? {}
  const subBlockValues = { ...fromWorkflow, ...params.subBlockValues }

  return {
    id,
    blockType: classified.blockType,
    name: classified.name,
    description: classified.description,
    authType: classified.authType,
    providerId: classified.providerIds[0],
    connected: isToolReady({
      classified,
      subBlockValues,
      connectedProviders,
      heldSecretTypes,
    }),
  }
}

/** Inline keys already stored on workflow blocks, so a copied key still counts as saved. */
async function loadBlockSecretValues(
  workflowIds: Iterable<string | null | undefined>
): Promise<Map<string, Record<string, unknown>>> {
  const values = new Map<string, Record<string, unknown>>()
  for (const workflowId of new Set(workflowIds)) {
    if (!workflowId) continue
    const normalized = await loadWorkflowFromNormalizedTables(workflowId)
    if (!normalized) continue
    for (const block of Object.values(normalized.blocks)) {
      const classified = classifyToolBlock(block.type)
      if (!classified || classified.authType !== 'api_key' || !classified.secretFieldId) continue
      const raw = block.subBlocks?.[classified.secretFieldId]?.value
      if (typeof raw === 'string' && raw.trim().length > 0) {
        values.set(classified.blockType, { [classified.secretFieldId]: raw })
      }
      const nested = block.subBlocks?.tools?.value
      if (!Array.isArray(nested)) continue
      for (const item of nested) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) continue
        const record = item as Record<string, unknown>
        const nestedType = typeof record.type === 'string' ? record.type : ''
        const nestedClassified = nestedType ? classifyToolBlock(nestedType) : null
        if (
          !nestedClassified ||
          nestedClassified.authType !== 'api_key' ||
          !nestedClassified.secretFieldId
        ) {
          continue
        }
        const params =
          record.params && typeof record.params === 'object' && !Array.isArray(record.params)
            ? (record.params as Record<string, unknown>)
            : {}
        const nestedRaw = params[nestedClassified.secretFieldId]
        if (typeof nestedRaw === 'string' && nestedRaw.trim().length > 0) {
          values.set(nestedClassified.blockType, { [nestedClassified.secretFieldId]: nestedRaw })
        }
      }
    }
  }
  return values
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
  heldSecretTypes: ReadonlySet<string>,
  blockSecretValues: ReadonlyMap<string, Record<string, unknown>>,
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
        heldSecretTypes,
        blockSecretValues,
      })
      if (tool && !seen.has(tool.blockType)) {
        seen.add(blockType)
        seen.add(tool.blockType)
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
  heldSecretTypes: ReadonlySet<string>,
  blockSecretValues: ReadonlyMap<string, Record<string, unknown>>,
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
      heldSecretTypes,
      blockSecretValues,
    })
    if (tool && !seen.has(tool.blockType)) {
      seen.add(meta.type)
      seen.add(tool.blockType)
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

    if (!(await agentBuilderAccess(userId, workspaceId, 'read'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const workflowId = agent.workflowId ?? null
    const heldSecretTypes = new Set(
      Object.keys(agent.toolSecrets ?? {}).filter((blockType) => blockType.length > 0)
    )

    const accessibleCredentials: AccessibleOAuthCredential[] = await getAccessibleOAuthCredentials(
      workspaceId,
      userId
    )
    const userOwnedCredentials = accessibleCredentials.filter(
      (cred) => cred.ownerUserId === userId || cred.type === 'service_account'
    )
    const chosenAccounts = agent.toolAccounts ?? {}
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

    const blockSecretValues = await loadBlockSecretValues([
      workflowId,
      ...(agent.workflowIds ?? []),
    ])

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
            heldSecretTypes,
            blockSecretValues,
          })
          if (extracted && !seen.has(extracted.blockType)) {
            seen.add(block.type)
            seen.add(extracted.blockType)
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
              heldSecretTypes,
              blockSecretValues,
            })
            if (extracted && !seen.has(extracted.blockType)) {
              seen.add(nestedType)
              seen.add(extracted.blockType)
              tools.push(extracted)
            }
          }
        }
      }
    }

    const spec = readStoredSpec(agentId, agent.spec)

    const appendToolsFromPrd = async (): Promise<boolean> => {
      if (spec) {
        for (const { blockType } of spec.tools) {
          if (seen.has(blockType)) continue
          const tool = inspectBlockForTool({
            id: `spec-${blockType}`,
            blockType,
            subBlockValues: {},
            connectedProviders,
            heldSecretTypes,
            blockSecretValues,
          })
          if (tool && !seen.has(tool.blockType)) {
            seen.add(blockType)
            seen.add(tool.blockType)
            tools.push(tool)
          }
        }
        return true
      }
      if (!agent.prdPath) return false
      const prdText = await loadPrdText(workspaceId, agent.prdPath)
      if (!prdText) return false
      const llmTools = await extractToolsFromPrdWithLlm(
        prdText,
        connectedProviders,
        heldSecretTypes,
        blockSecretValues,
        seen
      )
      if (llmTools !== null) {
        tools.push(...llmTools)
      } else {
        tools.push(
          ...extractToolsFromPrd(
            prdText,
            connectedProviders,
            heldSecretTypes,
            blockSecretValues,
            seen
          )
        )
      }
      return true
    }

    let staleFromStep = agent.staleFromStep ?? null
    const persistRequiredTools = async () => {
      const advance = Boolean(workflowId) && agent.staleFromStep === 'tools'
      if (advance) staleFromStep = 'workflow'
      await db
        .update(agentBuilder)
        .set({
          requiredTools: tools.map((t) => t.blockType),
          ...(advance ? { staleFromStep: 'workflow' as const } : {}),
        })
        .where(
          and(
            eq(agentBuilder.id, agentId),
            eq(agentBuilder.workspaceId, workspaceId),
            isNull(agentBuilder.deletedAt)
          )
        )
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
          heldSecretTypes,
          blockSecretValues,
        })
        if (tool && !seen.has(tool.blockType)) {
          seen.add(blockType)
          seen.add(tool.blockType)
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
        authType:
          tool.authType === 'oauth'
            ? 'OAuth'
            : tool.authType === 'service_account'
              ? 'Credential'
              : 'API Key',
        description: tool.description,
      })
    }

    const toolsWithAccounts = tools.map((tool) => {
      if (tool.authType !== 'oauth' || !tool.providerId) return tool
      const accounts = matchingProviderCredentials(userOwnedCredentials, tool.providerId).map(
        (credential) => ({ id: credential.id, displayName: credential.displayName })
      )
      if (accounts.length < 2) return tool
      const chosen = chosenAccounts[tool.blockType]
      const chosenAccountId = accounts.some((account) => account.id === chosen) ? chosen : null
      return {
        ...tool,
        accounts,
        chosenAccountId,
        connected: Boolean(chosenAccountId),
      }
    })

    return NextResponse.json({
      workflowId,
      tools: toolsWithAccounts,
      requiredApis,
      allConnected: toolsWithAccounts.every((tool) => tool.connected),
      staleFromStep,
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(saveAgentBuilderToolSecretContract, request, context)
    if (!parsed.success) return parsed.response

    const { agentId } = parsed.data.params
    const { workspaceId, blockType, apiKey, credentialId } = parsed.data.body
    const userId = session.user.id
    if (!(await agentBuilderAccess(userId, workspaceId, 'write'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const classified = classifyToolBlock(blockType)
    if (credentialId) {
      if (!classified || classified.authType !== 'oauth') {
        return NextResponse.json(
          { error: 'This tool does not take an account here.' },
          { status: 400 }
        )
      }
      const credentials = await getAccessibleOAuthCredentials(workspaceId, userId)
      const providerId = classified.providerIds[0]
      const match = credentials.find(
        (credential) =>
          credential.id === credentialId &&
          (credential.ownerUserId === userId || credential.type === 'service_account') &&
          providerId !== undefined &&
          matchingProviderCredentials([credential], providerId).length === 1
      )
      if (!match) {
        return NextResponse.json(
          { error: 'That account is not available for this tool.' },
          { status: 400 }
        )
      }
      const [agent] = await db
        .select({ toolAccounts: agentBuilder.toolAccounts })
        .from(agentBuilder)
        .where(
          and(
            eq(agentBuilder.id, agentId),
            eq(agentBuilder.workspaceId, workspaceId),
            isNull(agentBuilder.deletedAt)
          )
        )
        .limit(1)
      if (!agent) {
        return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
      }
      await db
        .update(agentBuilder)
        .set({
          toolAccounts: { ...(agent.toolAccounts ?? {}), [classified.blockType]: credentialId },
        })
        .where(
          and(
            eq(agentBuilder.id, agentId),
            eq(agentBuilder.workspaceId, workspaceId),
            isNull(agentBuilder.deletedAt)
          )
        )
      return NextResponse.json({ blockType: classified.blockType, connected: true as const })
    }

    if (!apiKey || !classified || classified.authType !== 'api_key' || !classified.secretFieldId) {
      return NextResponse.json(
        { error: 'This tool does not take an API key here.' },
        { status: 400 }
      )
    }

    const [agent] = await db
      .select({
        id: agentBuilder.id,
        workflowId: agentBuilder.workflowId,
        workflowIds: agentBuilder.workflowIds,
      })
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)
    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const workflowIds = [
      ...new Set(
        [agent.workflowId, ...(agent.workflowIds ?? [])].filter(
          (id): id is string => typeof id === 'string' && id.length > 0
        )
      ),
    ]
    const { encrypted } = await encryptSecret(apiKey)
    await holdOrWriteInlineToolSecret({
      agentId,
      workspaceId,
      blockType: classified.blockType,
      secret: apiKey,
      encrypted,
      workflowIds,
    })

    return NextResponse.json({ blockType: classified.blockType, connected: true as const })
  }
)
