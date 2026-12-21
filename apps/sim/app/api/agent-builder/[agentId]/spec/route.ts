import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { readAgentSpec, updateAgentSpec } from '@/lib/agent-builder/application/spec'
import {
  getAgentBuilderSpecContract,
  updateAgentBuilderSpecContract,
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
  contract: getAgentBuilderSpecContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.readSpec,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder reads share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to load the agent spec' }),
  },
  mapInput: ({ params, query }) => ({ workspaceId: query.workspaceId, agentId: params.agentId }),
  useCase: readAgentSpec,
})

export const PUT = defineInternalJsonRoute({
  contract: updateAgentBuilderSpecContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.updateSpec,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to save the agent spec' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    spec: body.spec,
    expectedRevision: body.expectedRevision,
  }),
  useCase: updateAgentSpec,
})
