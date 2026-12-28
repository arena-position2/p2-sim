import type { AgentSpec } from '@/lib/agent-builder/agent-spec'
import { classifyToolBlock, isToolReady } from '@/lib/agent-builder/tool-auth'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { pickPreferredOAuthCredential } from '@/lib/credentials/pick-oauth-credential'
import { getProviderIdFromServiceId } from '@/lib/oauth/utils'
import { getAllBlocks } from '@/blocks/registry'

export async function disconnectedSpecTools(params: {
  spec: AgentSpec
  workspaceId: string
  userId: string
  heldSecretTypes: ReadonlySet<string>
}): Promise<string[]> {
  const accessible = await getAccessibleOAuthCredentials(params.workspaceId, params.userId)
  const owned = accessible.filter(
    (cred) => cred.ownerUserId === params.userId || cred.type === 'service_account'
  )
  const connectedProviders = new Set(owned.map((cred) => cred.providerId))
  for (const block of getAllBlocks()) {
    const oauthSubBlock = block.subBlocks.find((subBlock) => subBlock.type === 'oauth-input')
    const serviceId = oauthSubBlock?.serviceId
    if (!serviceId) continue
    const canonicalProviderId = getProviderIdFromServiceId(serviceId)
    if (
      pickPreferredOAuthCredential(owned, canonicalProviderId, params.userId) ||
      pickPreferredOAuthCredential(owned, serviceId, params.userId)
    ) {
      connectedProviders.add(serviceId)
      connectedProviders.add(canonicalProviderId)
    }
  }

  return params.spec.tools.flatMap((tool) => {
    const classified = classifyToolBlock(tool)
    if (!classified) return []
    const ready = isToolReady({
      classified,
      subBlockValues: {},
      connectedProviders,
      heldSecretTypes: params.heldSecretTypes,
    })
    return ready ? [] : [classified.blockType]
  })
}
