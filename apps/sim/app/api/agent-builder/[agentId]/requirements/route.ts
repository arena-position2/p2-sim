import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { saveRequirementExamples } from '@/lib/agent-builder/application/requirements'
import { saveAgentBuilderRequirementExamplesContract } from '@/lib/api/contracts/agent-builder'
import {
  defineInternalJsonRoute,
  internalErrorResponse,
  internalOrchestrationErrorPolicy,
  internalRateLimits,
  internalSessionAuth,
} from '@/lib/api/server/routes'

export const dynamic = 'force-dynamic'

export const PUT = defineInternalJsonRoute({
  contract: saveAgentBuilderRequirementExamplesContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.saveRequirementExamples,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to save the example inputs' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    examples: body.examples,
  }),
  useCase: saveRequirementExamples,
})
