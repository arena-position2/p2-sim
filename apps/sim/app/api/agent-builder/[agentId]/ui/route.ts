import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { agentBuilderAccess } from '@/lib/agent-builder/access'
import { readStoredSpec } from '@/lib/agent-builder/application/spec'
import { staleBlocksCompiledUi, uiBlockedReason } from '@/lib/agent-builder/test-gate'
import {
  getAgentBuilderUiContract,
  saveAgentBuilderUiContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { normalizeAuroraSpec } from '@/lib/app-builder/normalize-spec'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'

const logger = createLogger('AgentBuilderUiAPI')

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderUiContract, request, context)
    if (!parsed.success) return parsed.response

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query
    if (!(await agentBuilderAccess(session.user.id, workspaceId, 'read'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [row] = await db
      .select({ uiResult: agentBuilder.uiResult })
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

    return NextResponse.json({ result: row.uiResult ?? null })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(saveAgentBuilderUiContract, request, context)
    if (!parsed.success) return parsed.response

    const { agentId } = parsed.data.params
    const { workspaceId, spec, theme, prompt } = parsed.data.body
    if (!(await agentBuilderAccess(session.user.id, workspaceId, 'write'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [existing] = await db
      .select({
        staleFromStep: agentBuilder.staleFromStep,
        spec: agentBuilder.spec,
        testCasesResult: agentBuilder.testCasesResult,
      })
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)
    if (!existing) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }
    const storedSpec = readStoredSpec(agentId, existing.spec)
    if (
      staleBlocksCompiledUi({
        spec: storedSpec,
        staleFromStep: existing.staleFromStep ?? null,
      })
    ) {
      return NextResponse.json(
        { error: 'Rebuild the earlier steps before saving this screen.' },
        { status: 409 }
      )
    }
    const blocked = uiBlockedReason({
      spec: storedSpec,
      staleFromStep: existing.staleFromStep ?? null,
      testCasesResult: existing.testCasesResult ?? null,
    })
    if (blocked) {
      return NextResponse.json({ error: blocked }, { status: 409 })
    }

    const uiResult = {
      spec: normalizeAuroraSpec(spec as never),
      ...(theme ? { theme } : {}),
      ...(prompt ? { prompt } : {}),
      generatedAt: new Date().toISOString(),
    }

    const [updated] = await db
      .update(agentBuilder)
      .set({
        uiResult,
        status: 'UI_GENERATED',
        currentStage: 'UI_GENERATED',
        staleFromStep: null,
      })
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .returning({ uiResult: agentBuilder.uiResult })

    if (!updated) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    logger.info('Saved agent builder UI spec', { agentId, workspaceId, userId: session.user.id })
    return NextResponse.json({ result: updated.uiResult ?? null })
  }
)
