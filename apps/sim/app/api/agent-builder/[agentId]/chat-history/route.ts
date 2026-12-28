import {
  readAgentChatHistory,
  saveAgentChatHistory,
} from '@/lib/agent-builder/application/chat-history'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import {
  getAgentBuilderChatHistoryContract,
  saveAgentBuilderChatHistoryContract,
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
  contract: getAgentBuilderChatHistoryContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.readChatHistory,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder reads share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to load the chat history' }),
  },
  mapInput: ({ params, query }) => ({ workspaceId: query.workspaceId, agentId: params.agentId }),
  useCase: readAgentChatHistory,
})

export const PUT = defineInternalJsonRoute({
  contract: saveAgentBuilderChatHistoryContract,
  auth: internalSessionAuth,
  operation: agentBuilderOperations.saveChatHistory,
  rateLimit: internalRateLimits.none({
    reason: 'Agent builder writes share the session admission of the other builder routes.',
  }),
  errorPolicy: {
    project: internalOrchestrationErrorPolicy.project,
    unhandled: () => internalErrorResponse(500, { error: 'Failed to save the chat history' }),
  },
  mapInput: ({ params, body }) => ({
    workspaceId: body.workspaceId,
    agentId: params.agentId,
    conversations: body.conversations,
    messages: body.messages,
  }),
  useCase: saveAgentChatHistory,
})
