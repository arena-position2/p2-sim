import { stripVersionSuffix } from '@sim/utils/string'
import { getProviderIdFromServiceId, getServiceConfigByServiceId } from '@/lib/oauth/utils'
import { getBlock } from '@/blocks/registry'
import { AuthMode, type BlockConfig } from '@/blocks/types'

const CREDENTIAL_FIELD_IDS = [
  'apiKey',
  'api_key',
  'token',
  'botToken',
  'accessToken',
  'secretKey',
] as const

export type AgentBuilderToolAuth = 'oauth' | 'service_account' | 'api_key'

export interface ClassifiedTool {
  blockType: string
  name: string
  description: string
  authType: AgentBuilderToolAuth
  /** Credential provider ids that count as ready for an account or saved credential. */
  providerIds: string[]
  /** Password field the inline key is written into once a workflow block exists. */
  secretFieldId?: string
}

function resolveCurrentBlock(blockType: string): BlockConfig | null {
  let config = getBlock(blockType)
  const seen = new Set<string>()
  while (config?.sunset?.replacedBy && !seen.has(config.type)) {
    seen.add(config.type)
    const next = getBlock(config.sunset.replacedBy)
    if (!next) break
    config = next
  }
  return config ?? null
}

function secretFieldId(config: BlockConfig): string | undefined {
  return config.subBlocks.find((subBlock) =>
    (CREDENTIAL_FIELD_IDS as readonly string[]).includes(subBlock.id)
  )?.id
}

/**
 * The current block behind `blockType`. A legacy sunset block follows `replacedBy`
 * so a hidden bot-token Discord is not what the Tools step asks for.
 * Returns null for core blocks and integrations with nothing to connect.
 */
export function classifyToolBlock(blockType: string): ClassifiedTool | null {
  const config = resolveCurrentBlock(blockType)
  if (!config || config.category === 'blocks') return null

  const oauthSubBlock = config.subBlocks.find((subBlock) => subBlock.type === 'oauth-input')
  const serviceId = oauthSubBlock?.serviceId
  const service = getServiceConfigByServiceId(serviceId ?? config.type)
  const asksForAccount = Boolean(oauthSubBlock) || config.authMode === AuthMode.OAuth

  if (asksForAccount && (service || oauthSubBlock || config.authMode === AuthMode.OAuth)) {
    const providerIds = new Set<string>()
    const primary = serviceId ?? service?.providerId ?? config.type
    providerIds.add(primary)
    providerIds.add(getProviderIdFromServiceId(primary))
    if (service?.providerId) providerIds.add(service.providerId)
    if (service?.serviceAccountProviderId) providerIds.add(service.serviceAccountProviderId)
    const authType: AgentBuilderToolAuth =
      service?.authType === 'service_account' ? 'service_account' : 'oauth'
    return {
      blockType: config.type,
      name: config.name,
      description: config.description ?? `Connect ${config.name} for this workflow.`,
      authType,
      providerIds: [...providerIds],
    }
  }

  const fieldId = secretFieldId(config)
  if (fieldId || config.authMode === AuthMode.ApiKey || config.authMode === AuthMode.BotToken) {
    return {
      blockType: config.type,
      name: config.name,
      description: config.description ?? `Add an API key for ${config.name}.`,
      authType: 'api_key',
      providerIds: [],
      secretFieldId: fieldId,
    }
  }

  return null
}

export function isToolReady(params: {
  classified: ClassifiedTool
  subBlockValues: Record<string, unknown>
  connectedProviders: ReadonlySet<string>
  heldSecretTypes: ReadonlySet<string>
}): boolean {
  const { classified, subBlockValues, connectedProviders, heldSecretTypes } = params
  if (classified.authType === 'api_key') {
    const raw = classified.secretFieldId ? subBlockValues[classified.secretFieldId] : undefined
    const filled = typeof raw === 'string' && raw.trim().length > 0
    const base = stripVersionSuffix(classified.blockType.toLowerCase())
    const envReady = base === 'exa' && Boolean(process.env.EXA_API_KEY?.trim())
    return filled || heldSecretTypes.has(classified.blockType) || envReady
  }
  return classified.providerIds.some((providerId) => connectedProviders.has(providerId))
}
