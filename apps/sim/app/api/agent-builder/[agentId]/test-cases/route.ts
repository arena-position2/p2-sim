import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import { hasExecutedTestCases } from '@/lib/agent-builder/harness-result'
import { listStartFields, loadStartInputFormat } from '@/lib/agent-builder/start-execute-input'
import { runAgentTestHarness } from '@/lib/agent-builder/test-harness'
import {
  generateAgentBuilderTestCasesContract,
  getAgentBuilderTestCasesContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { checkWorkspaceAccess, getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderTestCasesAPI')

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderTestCasesContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const startFields = agent.workflowId
      ? listStartFields(await loadStartInputFormat(agent.workflowId))
      : []

    const saved = agent.testCasesResult
    return NextResponse.json({
      result: saved && hasExecutedTestCases(saved) ? { ...saved, startFields } : null,
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(generateAgentBuilderTestCasesContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.body
    const userId = session.user.id

    const access = await checkWorkspaceAccess(workspaceId, userId)
    if (!access.hasAccess || (!access.canWrite && !access.canAdmin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    if (!agent.workflowId) {
      return NextResponse.json(
        { error: 'Workflow has not been created for this agent yet' },
        { status: 400 }
      )
    }

    const deployedCurls = joinDeployCurls({
      curlCommand: agent.deployResult?.curlCommand ?? null,
      linkedWorkflows: agent.deployResult?.linkedWorkflows ?? [],
    })
    const linkedMissing = (agent.deployResult?.linkedWorkflows ?? []).some(
      (linked) => !linked.curlCommand?.trim()
    )
    if (
      agent.status !== 'DEPLOYED' ||
      !agent.deployResult?.curlCommand?.trim() ||
      linkedMissing
    ) {
      return NextResponse.json(
        { error: 'Test stays closed until every owned workflow is deployed.' },
        { status: 409 }
      )
    }

    try {
      const result = await runAgentTestHarness({
        agentId,
        workspaceId,
        userId,
        userPermission: access.canAdmin ? 'admin' : 'write',
        agentName: agent.agentName,
        goals: agent.goals,
        workflowId: agent.workflowId,
        workflowIds: agent.workflowIds ?? [],
        prdPath: agent.prdPath ?? null,
        curlCommand: deployedCurls,
        deployed: true,
        cookieHeader: request.headers.get('cookie') ?? '',
        userEmail: session.user.email ?? '',
      })

      if (agent.uiResult) {
        await db
          .update(agentBuilder)
          .set({ staleFromStep: 'ui' })
          .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      }

      const startFields = listStartFields(await loadStartInputFormat(agent.workflowId))
      logger.info('Ran agent builder test harness', {
        agentId,
        workflowId: agent.workflowId,
        workspaceId,
        count: result.testCases.length,
        docFilePath: result.docFilePath,
      })

      return NextResponse.json({ ...result, startFields })
    } catch (error) {
      logger.error('Agent builder test harness failed', {
        agentId,
        workflowId: agent.workflowId,
        error: getErrorMessage(error),
      })
      return NextResponse.json(
        { error: getErrorMessage(error, 'Failed to run test cases') },
        { status: 500 }
      )
    }
  }
)
