import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { renameAgentArtifacts } from '@/lib/agent-builder/application/agent-folder'
import { readStoredSpec, saveAgentSpecInTransaction } from '@/lib/agent-builder/application/spec'
import { effectiveBuildStatus } from '@/lib/agent-builder/build-status'
import { readRequirements } from '@/lib/agent-builder/requirements'
import { agentSpecSchema, SPEC_LONG_TEXT_MAX_LENGTH } from '@/lib/agent-builder/spec'
import {
  deleteAgentBuilderContract,
  getAgentBuilderContract,
  updateAgentBuilderContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderDetailAPI')

type AgentBuilderRow = typeof agentBuilder.$inferSelect

/** Deployed curl for each spec workflow, main workflow first so it stays the default endpoint. */
function appEndpoints(row: AgentBuilderRow): Array<{ name: string; curlCommand: string }> {
  const deploy = row.deployResult
  const idsBySpec = row.specWorkflowIds
  if (!deploy || !idsBySpec) return []
  const curlByWorkflowId = new Map<string, string>()
  if (row.workflowId && deploy.curlCommand) curlByWorkflowId.set(row.workflowId, deploy.curlCommand)
  for (const linked of deploy.linkedWorkflows ?? []) {
    if (linked.curlCommand) curlByWorkflowId.set(linked.workflowId, linked.curlCommand)
  }
  return Object.entries(idsBySpec)
    .sort(([, a], [, b]) => Number(b === row.workflowId) - Number(a === row.workflowId))
    .flatMap(([name, workflowId]) => {
      const curlCommand = curlByWorkflowId.get(workflowId)
      return curlCommand ? [{ name, curlCommand }] : []
    })
}

function buildFields(row: AgentBuilderRow) {
  return {
    buildStatus: effectiveBuildStatus({
      buildStatus: row.buildStatus ?? null,
      buildStartedAt: row.buildStartedAt ?? null,
    }),
    buildError: row.buildError ?? null,
    scheduleEnabled: row.scheduleEnabled,
    hasTestResults: Boolean(row.testCasesResult),
  }
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [row] = await db
      .select()
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)

    if (!row) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    return NextResponse.json({
      agent: {
        id: row.id,
        agentName: row.agentName,
        goals: row.goals,
        status: row.status ?? 'DRAFT',
        currentStage: row.currentStage ?? 'STAGE_1_COMPLETED',
        conversationId: row.conversationId ?? null,
        prdPath: row.prdPath ?? null,
        workflowId: row.workflowId ?? null,
        requiredTools: Array.isArray(row.requiredTools) ? row.requiredTools : null,
        deployResult: row.deployResult ?? null,
        appEndpoints: appEndpoints(row),
        uiResult: row.uiResult ?? null,
        staleFromStep: row.staleFromStep ?? null,
        ...buildFields(row),
        userId: row.userId,
        workspaceId: row.workspaceId,
        createdBy: row.createdBy,
        createdTs: row.createdTs.toISOString(),
      },
    })
  }
)

export const PATCH = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(updateAgentBuilderContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, agentName, goals } = parsed.data.body

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const scope = and(
      eq(agentBuilder.id, agentId),
      eq(agentBuilder.workspaceId, workspaceId),
      isNull(agentBuilder.deletedAt)
    )
    const [existing] = await db
      .select({
        agentName: agentBuilder.agentName,
        goals: agentBuilder.goals,
        prdPath: agentBuilder.prdPath,
        spec: agentBuilder.spec,
        requirements: agentBuilder.requirements,
      })
      .from(agentBuilder)
      .where(scope)
      .limit(1)
    if (!existing) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const nameChanged = existing.agentName.trim() !== agentName.trim()
    const goalChanged = existing.goals.trim() !== goals.trim()
    const spec = readStoredSpec(agentId, existing.spec)
    if (goalChanged && spec && goals.trim().length > SPEC_LONG_TEXT_MAX_LENGTH) {
      return NextResponse.json(
        {
          error: `The goal must be ${SPEC_LONG_TEXT_MAX_LENGTH.toLocaleString('en-US')} characters or fewer.`,
        },
        { status: 400 }
      )
    }

    const specPatch = {
      ...(nameChanged && spec?.name !== agentName.trim() ? { name: agentName.trim() } : {}),
    }
    const nextSpec =
      spec && Object.keys(specPatch).length > 0
        ? agentSpecSchema.safeParse({ ...spec, ...specPatch })
        : null
    if (nextSpec && !nextSpec.success) {
      const issue = nextSpec.error.issues[0]
      return NextResponse.json(
        { error: issue?.message ?? 'The agent spec is invalid.' },
        { status: 400 }
      )
    }

    const storedRequirements = readRequirements(existing.requirements)
    const updated = await db.transaction(async (tx) => {
      const [row] = await tx
        .update(agentBuilder)
        .set({
          agentName,
          goals,
          ...(goalChanged && !spec ? { requirements: null } : {}),
          ...(goalChanged && spec && storedRequirements
            ? {
                requirements: {
                  ...storedRequirements,
                  messageCount: storedRequirements.messageCount + 1,
                },
              }
            : {}),
          ...(goalChanged && (spec || existing.prdPath) ? { staleFromStep: 'prd' as const } : {}),
        })
        .where(scope)
        .returning()
      if (!row || !nextSpec?.success) return row
      const saved = await saveAgentSpecInTransaction(tx, {
        workspaceId,
        agentId,
        userId: session.user.id,
        spec: nextSpec.data,
        expectedRevision: null,
        source: 'edit',
      })
      if (goalChanged) {
        await tx.update(agentBuilder).set({ staleFromStep: 'prd' }).where(scope)
        return { ...row, staleFromStep: 'prd' as const }
      }
      return { ...row, staleFromStep: saved.staleFromStep }
    })

    if (!updated) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    if (nameChanged) {
      await renameAgentArtifacts({
        workspaceId,
        agentId,
        userId: session.user.id,
        principal: { kind: 'session', userId: session.user.id, sessionId: session.session.id },
        name: updated.agentName,
        spec,
      })
    }

    logger.info('Updated agent builder entry', {
      id: agentId,
      workspaceId,
      userId: session.user.id,
    })

    return NextResponse.json({
      agent: {
        id: updated.id,
        agentName: updated.agentName,
        goals: updated.goals,
        status: updated.status ?? 'DRAFT',
        currentStage: updated.currentStage ?? 'STAGE_1_COMPLETED',
        conversationId: updated.conversationId ?? null,
        prdPath: updated.prdPath ?? null,
        workflowId: updated.workflowId ?? null,
        requiredTools: Array.isArray(updated.requiredTools) ? updated.requiredTools : null,
        deployResult: updated.deployResult ?? null,
        uiResult: updated.uiResult ?? null,
        staleFromStep: updated.staleFromStep ?? null,
        ...buildFields(updated),
        userId: updated.userId,
        workspaceId: updated.workspaceId,
        createdBy: updated.createdBy,
        createdTs: updated.createdTs.toISOString(),
      },
    })
  }
)

export const DELETE = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(deleteAgentBuilderContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [deleted] = await db
      .update(agentBuilder)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .returning({ id: agentBuilder.id })

    if (!deleted) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    logger.info('Soft-deleted agent builder entry', {
      id: agentId,
      workspaceId,
      userId: session.user.id,
    })

    return NextResponse.json({
      deleted: true,
      id: deleted.id,
    })
  }
)
