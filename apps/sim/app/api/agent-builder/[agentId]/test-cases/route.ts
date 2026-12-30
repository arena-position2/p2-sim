import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import {
  readAgentTestCases,
  runAgentTestCases,
  updateAgentTestCase,
} from '@/lib/agent-builder/application/test-cases'
import {
  generateAgentBuilderTestCasesContract,
  getAgentBuilderTestCasesContract,
  updateAgentBuilderTestCaseContract,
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
  contract: getAgentBuilderTestCasesContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.readTestCases,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder reads share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to load the test cases' }),
  },
  mapInput: ({ params, query }) => ({ workspaceId: query.workspaceId, agentId: params.agentId }),
  useCase: readAgentTestCases,
})

export const POST = defineInternalJsonRoute({
  contract: generateAgentBuilderTestCasesContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.runTestCases,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to run the test cases' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    confirmStageIds: body.confirmStageIds,
    stageInputs: body.stageInputs,
  }),
  useCase: runAgentTestCases,
})

export const PATCH = defineInternalJsonRoute({
  contract: updateAgentBuilderTestCaseContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.updateTestCase,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to update the test case' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    exampleIndex: body.exampleIndex,
    input: body.input,
    expectation: body.expectation,
    expectedRevision: body.expectedRevision,
    confirmStageIds: body.confirmStageIds,
    stageInputs: body.stageInputs,
  }),
  useCase: updateAgentTestCase,
})
