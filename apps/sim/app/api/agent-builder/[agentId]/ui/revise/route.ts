import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { reviseAgentUi } from '@/lib/agent-builder/application/ui'
import { reviseAgentBuilderUiContract } from '@/lib/api/contracts/agent-builder'
import {
  defineInternalJsonRoute,
  internalErrorResponse,
  internalOrchestrationErrorPolicy,
  internalRateLimits,
  internalSessionAuth,
} from '@/lib/api/server/routes'

export const dynamic = 'force-dynamic'

export const POST = defineInternalJsonRoute({
  contract: reviseAgentBuilderUiContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.reviseUi,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to revise the agent UI' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    message: body.message,
    history: body.history,
    baseVersion: body.baseVersion,
  }),
  useCase: reviseAgentUi,
})
