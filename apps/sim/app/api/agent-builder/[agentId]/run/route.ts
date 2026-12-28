import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { runAgentApp } from '@/lib/agent-builder/application/run-app'
import { runAgentBuilderAppContract } from '@/lib/api/contracts/agent-builder'
import {
  defineInternalBinaryRoute,
  internalErrorResponse,
  internalOrchestrationErrorPolicy,
  internalRateLimits,
  internalSessionAuth,
} from '@/lib/api/server/routes'

export const dynamic = 'force-dynamic'

export const POST = defineInternalBinaryRoute({
  contract: runAgentBuilderAppContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.runApp,
  rateLimit: internalRateLimits.none({
    reason: 'Agent app runs share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to run the agent' }),
  },
  mapInput: ({ params, query, body }) => ({
    workspaceId: query.workspaceId,
    agentId: params.agentId,
    endpoint: query.endpoint,
    body,
  }),
  useCase: runAgentApp,
  present: (result) => ({
    body: result.body,
    contentType: result.contentType,
    headers: { 'Cache-Control': 'private, no-store' },
  }),
})
