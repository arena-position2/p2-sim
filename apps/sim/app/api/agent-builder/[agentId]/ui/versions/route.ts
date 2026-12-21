import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { listAgentUiVersions, restoreAgentUiVersion } from '@/lib/agent-builder/application/ui'
import {
  listAgentBuilderUiVersionsContract,
  restoreAgentBuilderUiVersionContract,
} from '@/lib/api/contracts/agent-builder'
import {
  defineInternalJsonRoute,
  internalErrorResponse,
  internalOrchestrationErrorPolicy,
  internalRateLimits,
  internalSessionAuth,
} from '@/lib/api/server/routes'

export const dynamic = 'force-dynamic'

export const GET = defineInternalJsonRoute({
  contract: listAgentBuilderUiVersionsContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.listUiVersions,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder reads share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to load the UI versions' }),
  },
  mapInput: ({ params, query }) => ({ workspaceId: query.workspaceId, agentId: params.agentId }),
  useCase: listAgentUiVersions,
})

export const POST = defineInternalJsonRoute({
  contract: restoreAgentBuilderUiVersionContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.restoreUiVersion,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to restore the UI version' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    version: body.version,
  }),
  useCase: restoreAgentUiVersion,
})
