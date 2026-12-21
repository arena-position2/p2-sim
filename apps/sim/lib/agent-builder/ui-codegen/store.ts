import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { and, eq, isNull } from 'drizzle-orm'

type AgentUiResult = NonNullable<typeof agentBuilder.$inferSelect.uiResult>
type AgentCodeUiResult = Extract<AgentUiResult, { kind: 'code' }>

function activeAgent(agentId: string, workspaceId: string) {
  return and(
    eq(agentBuilder.id, agentId),
    eq(agentBuilder.workspaceId, workspaceId),
    isNull(agentBuilder.deletedAt)
  )
}

type AgentTestCasesResult = NonNullable<typeof agentBuilder.$inferSelect.testCasesResult>

/** The agent's saved UI and recorded test runs, or undefined when the agent does not exist in this workspace. */
export async function findAgentUi(
  agentId: string,
  workspaceId: string
): Promise<
  { uiResult: AgentUiResult | null; testCasesResult: AgentTestCasesResult | null } | undefined
> {
  const [row] = await db
    .select({ uiResult: agentBuilder.uiResult, testCasesResult: agentBuilder.testCasesResult })
    .from(agentBuilder)
    .where(activeAgent(agentId, workspaceId))
    .limit(1)
  return row
}

/** Saves a code UI and marks the agent's UI stage done; null when the agent is gone. */
export async function saveAgentCodeUi(
  agentId: string,
  workspaceId: string,
  uiResult: AgentCodeUiResult
): Promise<AgentUiResult | null> {
  const [updated] = await db
    .update(agentBuilder)
    .set({ uiResult, status: 'UI_GENERATED', currentStage: 'UI_GENERATED' })
    .where(activeAgent(agentId, workspaceId))
    .returning({ uiResult: agentBuilder.uiResult })
  return updated ? updated.uiResult : null
}
