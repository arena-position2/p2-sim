import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { stripVersionSuffix } from '@sim/utils/string'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { holdOrWriteInlineToolSecret } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { requireConfirmedAgentSpec } from '@/lib/agent-builder/spec-store'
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
import { pickPreferredOAuthCredential } from '@/lib/credentials/pick-oauth-credential'
import { getProviderIdFromServiceId } from '@/lib/oauth/utils'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'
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
    const { workspaceId } = parsed.data.query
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


    let staleFromStep = agent.staleFromStep ?? null
    let loadedSpec
    try {
      loadedSpec = await requireConfirmedAgentSpec({
        workspaceId,
        prdPath: agent.prdPath ?? null,
        agentName: agent.agentName,
        agentId,
      })
    } catch (error) {
      return NextResponse.json({ error: getErrorMessage(error) }, { status: 409 })
    }

    const persistRequiredTools = async () => {
      const advance = Boolean(workflowId) && !Array.isArray(agent.requiredTools)
      if (advance) staleFromStep = 'workflow'
      await db
        .update(agentBuilder)
        .set({
          requiredTools: loadedSpec.stored.spec.tools,
          ...(advance ? { staleFromStep: 'workflow' as const } : {}),
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
    }

    for (const blockType of loadedSpec.stored.spec.tools) {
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
    await persistRequiredTools()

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

    return NextResponse.json({
      workflowId,
      tools,
      requiredApis,
      allConnected: tools.every((t) => t.connected),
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
    const { workspaceId, blockType, apiKey } = parsed.data.body
    const userId = session.user.id
    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const classified = classifyToolBlock(blockType)
    if (!classified || classified.authType !== 'api_key' || !classified.secretFieldId) {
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
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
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
