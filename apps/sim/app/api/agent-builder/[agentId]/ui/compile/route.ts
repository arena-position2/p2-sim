import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { compileAgentUiFromSpec } from '@/lib/agent-builder/application/ui'
import { compileAgentBuilderUiContract } from '@/lib/api/contracts/agent-builder'
import {
  defineInternalJsonRoute,
  internalErrorResponse,
  internalOrchestrationErrorPolicy,
  internalRateLimits,
  internalSessionAuth,
} from '@/lib/api/server/routes'

export const dynamic = 'force-dynamic'

export const POST = defineInternalJsonRoute({
  contract: compileAgentBuilderUiContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.compileUi,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to build the agent UI' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    refillCopy: body.refillCopy,
  }),
  useCase: compileAgentUiFromSpec,
})
