import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { generateId } from '@sim/utils/id'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { agentBuilderAccess } from '@/lib/agent-builder/access'
import { effectiveBuildStatus } from '@/lib/agent-builder/build-status'
import { redactDeployKey } from '@/lib/agent-builder/redact-deploy'
import {
  createAgentBuilderContract,
  listAgentBuildersContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'

const logger = createLogger('AgentBuilderAPI')

export const GET = withRouteHandler(async (request: NextRequest) => {
  const session = await getSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = await parseRequest(listAgentBuildersContract, request, {})
  if (!parsed.success) {
    return parsed.response
  }

  const { workspaceId } = parsed.data.query
  if (!(await agentBuilderAccess(session.user.id, workspaceId, 'read'))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const rows = await db
    .select()
    .from(agentBuilder)
    .where(and(eq(agentBuilder.workspaceId, workspaceId), isNull(agentBuilder.deletedAt)))
    .orderBy(desc(agentBuilder.createdTs))

  return NextResponse.json({
    agents: rows.map((row) => ({
      id: row.id,
      agentName: row.agentName,
      goals: row.goals,
      status: row.status ?? 'DRAFT',
      currentStage: row.currentStage ?? 'STAGE_1_COMPLETED',
      conversationId: row.conversationId ?? null,
      prdPath: row.prdPath ?? null,
      workflowId: row.workflowId ?? null,
      requiredTools: Array.isArray(row.requiredTools) ? row.requiredTools : null,
      deployResult: row.deployResult ? redactDeployKey(row.deployResult) : null,
      uiResult: row.uiResult ?? null,
      staleFromStep: row.staleFromStep ?? null,
      buildStatus: effectiveBuildStatus({
        buildStatus: row.buildStatus ?? null,
        buildStartedAt: row.buildStartedAt ?? null,
      }),
      scheduleEnabled: row.scheduleEnabled,
      hasTestResults: Boolean(row.testCasesResult),
      userId: row.userId,
      workspaceId: row.workspaceId,
      createdBy: row.createdBy,
      createdTs: row.createdTs.toISOString(),
    })),
  })
})

export const POST = withRouteHandler(async (request: NextRequest) => {
  const session = await getSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = await parseRequest(createAgentBuilderContract, request, {})
  if (!parsed.success) {
    return parsed.response
  }

  const { workspaceId, agentName, goals } = parsed.data.body
  const userId = session.user.id

  if (!(await agentBuilderAccess(userId, workspaceId, 'write'))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const id = generateId()
  const [created] = await db
    .insert(agentBuilder)
    .values({
      id,
      agentName,
      goals,
      userId,
      workspaceId,
      createdBy: userId,
    })
    .returning()

  logger.info('Created agent builder entry', { id, workspaceId, userId })

  return NextResponse.json(
    {
      agent: {
        id: created.id,
        agentName: created.agentName,
        goals: created.goals,
        status: created.status ?? 'DRAFT',
        currentStage: created.currentStage ?? 'STAGE_1_COMPLETED',
        conversationId: created.conversationId ?? null,
        prdPath: created.prdPath ?? null,
        workflowId: created.workflowId ?? null,
        requiredTools: Array.isArray(created.requiredTools) ? created.requiredTools : null,
        deployResult: created.deployResult ? redactDeployKey(created.deployResult) : null,
        uiResult: created.uiResult ?? null,
        staleFromStep: created.staleFromStep ?? null,
        userId: created.userId,
        workspaceId: created.workspaceId,
        createdBy: created.createdBy,
        createdTs: created.createdTs.toISOString(),
      },
    },
    { status: 201 }
  )
})
