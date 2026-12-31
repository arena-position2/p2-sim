import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { generateRequirementExamples } from '@/lib/agent-builder/application/requirements'
import { generateAgentBuilderRequirementExamplesContract } from '@/lib/api/contracts/agent-builder'
import {
  defineInternalJsonRoute,
  internalErrorResponse,
  internalOrchestrationErrorPolicy,
  internalRateLimits,
  internalSessionAuth,
} from '@/lib/api/server/routes'

export const dynamic = 'force-dynamic'

export const POST = defineInternalJsonRoute({
  contract: generateAgentBuilderRequirementExamplesContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.generateRequirementExamples,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to propose the example inputs' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
  }),
  useCase: generateRequirementExamples,
})
