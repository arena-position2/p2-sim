import { resolvePrincipalSubjectUserId } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, agentBuilderChatHistory } from '@sim/db/schema'
import { generateId } from '@sim/utils/id'
import { and, eq, isNull } from 'drizzle-orm'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { agentNotFound } from '@/lib/agent-builder/application/spec'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'

interface ChatHistoryTarget {
  workspaceId: string
  agentId: string
}

interface SaveChatHistoryInput extends ChatHistoryTarget {
  conversations: unknown[]
  messages: unknown[]
}

export interface ChatHistoryResult {
  conversations: unknown[]
  messages: unknown[]
}

async function requireAgent(input: ChatHistoryTarget) {
  const [row] = await db
    .select({ id: agentBuilder.id })
    .from(agentBuilder)
    .where(
      and(
        eq(agentBuilder.id, input.agentId),
        eq(agentBuilder.workspaceId, input.workspaceId),
        isNull(agentBuilder.deletedAt)
      )
    )
    .limit(1)
  if (!row) throw agentNotFound()
}

function requireUserId(principal: Parameters<typeof resolvePrincipalSubjectUserId>[0]): string {
  const userId = resolvePrincipalSubjectUserId(principal)
  if (!userId) throw new OrchestrationError('forbidden', 'A signed-in user must open the chat')
  return userId
}

export const readAgentChatHistory = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.readChatHistory,
  resolveContext: ({ input }: { input: ChatHistoryTarget }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<ChatHistoryResult> {
    const userId = requireUserId(principal)
    await requireAgent({ workspaceId: context.workspaceId, agentId: input.agentId })
    const [row] = await db
      .select({
        conversations: agentBuilderChatHistory.conversations,
        messages: agentBuilderChatHistory.messages,
      })
      .from(agentBuilderChatHistory)
      .where(
        and(
          eq(agentBuilderChatHistory.agentId, input.agentId),
          eq(agentBuilderChatHistory.userId, userId)
        )
      )
      .limit(1)
    return {
      conversations: row?.conversations ?? [],
      messages: row?.messages ?? [],
    }
  },
})

export const saveAgentChatHistory = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.saveChatHistory,
  resolveContext: ({ input }: { input: SaveChatHistoryInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<ChatHistoryResult> {
    const userId = requireUserId(principal)
    await requireAgent({ workspaceId: context.workspaceId, agentId: input.agentId })
    const [existing] = await db
      .select({ id: agentBuilderChatHistory.id })
      .from(agentBuilderChatHistory)
      .where(
        and(
          eq(agentBuilderChatHistory.agentId, input.agentId),
          eq(agentBuilderChatHistory.userId, userId)
        )
      )
      .limit(1)
    if (existing) {
      await db
        .update(agentBuilderChatHistory)
        .set({
          conversations: input.conversations,
          messages: input.messages,
          updatedAt: new Date(),
        })
        .where(eq(agentBuilderChatHistory.id, existing.id))
    } else {
      await db.insert(agentBuilderChatHistory).values({
        id: generateId(),
        agentId: input.agentId,
        userId,
        conversations: input.conversations,
        messages: input.messages,
      })
    }
    return { conversations: input.conversations, messages: input.messages }
  },
})
