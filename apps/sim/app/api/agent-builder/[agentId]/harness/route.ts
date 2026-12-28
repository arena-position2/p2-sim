import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { loadHarnessChat, runHarnessChatTurn } from '@/lib/agent-builder/harness-chat'
import {
  getAgentBuilderHarnessContract,
  postAgentBuilderHarnessContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { checkWorkspaceAccess, getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderHarnessAPI')

export const maxDuration = 900

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderHarnessContract, request, context)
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
      .select({ id: agentBuilder.id })
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    return NextResponse.json(await loadHarnessChat({ agentId, workspaceId }))
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(postAgentBuilderHarnessContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, message } = parsed.data.body
    const userId = session.user.id

    const access = await checkWorkspaceAccess(workspaceId, userId)
    if (!access.hasAccess || (!access.canWrite && !access.canAdmin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    try {
      const result = await runHarnessChatTurn({
        agentId,
        workspaceId,
        userId,
        userEmail: session.user.email ?? '',
        sessionId: session.session.id,
        userPermission: access.canAdmin ? 'admin' : 'write',
        message,
      })
      return NextResponse.json({
        conversationId: result.conversationId,
        messages: result.messages,
        reply: result.reply,
        needsRedeploy: result.needsRedeploy,
        testCasesResult: result.testCasesResult
          ? {
              docFilePath: result.testCasesResult.docFilePath,
              docFileName: result.testCasesResult.docFileName,
              docContent: result.testCasesResult.docContent,
              testCases: result.testCasesResult.testCases,
              harness: result.testCasesResult.harness,
              prdFingerprint: result.testCasesResult.prdFingerprint,
            }
          : null,
      })
    } catch (error) {
      const errorMessage = getErrorMessage(error, 'Failed to run the harness chat')
      logger.error('Agent builder harness chat failed', {
        agentId,
        workspaceId,
        error: errorMessage,
      })
      const status = errorMessage.includes('not found')
        ? 404
        : errorMessage.includes('has not been created')
          ? 400
          : 500
      return NextResponse.json({ error: errorMessage }, { status })
    }
  }
)
