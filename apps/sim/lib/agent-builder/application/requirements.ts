import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { and, eq } from 'drizzle-orm'
import { type RequirementsChecklist, readRequirements } from '@/lib/agent-builder/requirements'
import { assessRequirements } from '@/lib/agent-builder/requirements-assessment'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

/** Saves the checklist on the agent so the clarify screen and the PRD gate read the same one. */
export async function storeRequirements(
  target: { workspaceId: string; agentId: string },
  checklist: RequirementsChecklist
): Promise<void> {
  await db
    .update(agentBuilder)
    .set({ requirements: checklist })
    .where(
      and(eq(agentBuilder.id, target.agentId), eq(agentBuilder.workspaceId, target.workspaceId))
    )
}

/**
 * The checklist for the conversation as it stands: the stored one when it was assessed from
 * every message, otherwise a fresh assessment that is stored for next time.
 */
export async function currentRequirements(params: {
  workspaceId: string
  agentId: string
  agentName: string
  goals: string
  stored: unknown
  conversation: ChatMessage[]
}): Promise<RequirementsChecklist> {
  const stored = readRequirements(params.stored)
  if (stored && stored.messageCount === params.conversation.length) return stored
  const assessed = await assessRequirements(params)
  await storeRequirements(params, assessed)
  return assessed
}
