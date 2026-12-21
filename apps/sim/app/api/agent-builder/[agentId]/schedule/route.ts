import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { readAgentSchedule, setAgentSchedule } from '@/lib/agent-builder/application/schedule'
import {
  getAgentBuilderScheduleContract,
  setAgentBuilderScheduleContract,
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
  contract: getAgentBuilderScheduleContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.readSchedule,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder reads share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to load the schedule' }),
  },
  mapInput: ({ params, query }) => ({
    workspaceId: query.workspaceId,
    agentId: params.agentId,
  }),
  useCase: readAgentSchedule,
})

export const POST = defineInternalJsonRoute({
  contract: setAgentBuilderScheduleContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.setSchedule,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to set the schedule' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    enabled: body.enabled,
  }),
  useCase: setAgentSchedule,
})
