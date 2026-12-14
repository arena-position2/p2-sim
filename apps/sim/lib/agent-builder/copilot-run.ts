import { db } from '@sim/db'
import { copilotChats } from '@sim/db/schema'
import { generateId } from '@sim/utils/id'
import { and, desc, eq } from 'drizzle-orm'
import { createRunSegment } from '@/lib/mothership/async-runs/repository'

const AGENT_BUILDER_CHAT_TITLE_PREFIX = 'agent-builder:'

/**
 * A browser workflow run can execute only when its tool call belongs to a
 * Copilot run. Agent Builder has no chat of its own, so each build opens a
 * hidden one for that binding and returns the run id.
 */
export async function ensureAgentBuilderCopilotRun(params: {
  userId: string
  workspaceId: string
  agentId: string
  workflowId: string
  model: string
  provider: string
}): Promise<string> {
  const title = `${AGENT_BUILDER_CHAT_TITLE_PREFIX}${params.agentId}`
  const [existing] = await db
    .select({ id: copilotChats.id })
    .from(copilotChats)
    .where(
      and(
        eq(copilotChats.userId, params.userId),
        eq(copilotChats.workspaceId, params.workspaceId),
        eq(copilotChats.title, title)
      )
    )
    .orderBy(desc(copilotChats.updatedAt))
    .limit(1)

  let chatId = existing?.id
  if (chatId) {
    await db
      .update(copilotChats)
      .set({
        deletedAt: null,
        workflowId: params.workflowId,
        model: params.model,
        updatedAt: new Date(),
      })
      .where(eq(copilotChats.id, chatId))
  } else {
    chatId = generateId()
    await db.insert(copilotChats).values({
      id: chatId,
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId: params.workflowId,
      title,
      model: params.model,
    })
  }

  const run = await createRunSegment({
    id: generateId(),
    executionId: generateId(),
    chatId,
    userId: params.userId,
    workflowId: params.workflowId,
    workspaceId: params.workspaceId,
    streamId: generateId(),
    model: params.model,
    provider: params.provider,
    requestContext: { source: 'agent_builder', agentId: params.agentId },
  })

  // Hide it from the Copilot sidebar. Deleting through the chat API would also
  // stop this run, so the row is only marked deleted after admission.
  await db.update(copilotChats).set({ deletedAt: new Date() }).where(eq(copilotChats.id, chatId))

  return run.id
}
