import { db } from '@sim/db'
import {
  chat,
  user,
  workflow,
  workflowExecutionLogs,
  workflowExecutionSnapshots,
} from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { generateId } from '@sim/utils/id'
import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import {
  resolveBillingAttributionForPayerUser,
  toBillingContext,
} from '@/lib/billing/core/billing-attribution'
import { recordUsage, stableEventKey } from '@/lib/billing/core/usage-log'
import { isAdCreativeAgentUrl } from '@/lib/chat/ad-agent-redirect'
import { hasAgentEmailAccess } from '@/lib/chat/agent-email-access'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getFalApiKey } from '@/lib/media/falai'
import { checkInternalApiKey, createUnauthorizedResponse } from '@/lib/mothership/request/http'
import { FALAI_HOSTED_KEY_MARKUP_MULTIPLIER, getFalAICostMetadata } from '@/lib/tools/falai-pricing'

const logger = createLogger('AdAgentUsageAPI')

/**
 * GET /api/usage/ad-agent?email=
 *
 * Same allow-list ABM / Video Gen use (`chat.allowed_emails`). The Ad Creative
 * app asks this before showing Open agent. Auth is the internal key.
 */
export const GET = withRouteHandler(async (request: NextRequest) => {
  const auth = checkInternalApiKey(request)
  if (!auth.success) return createUnauthorizedResponse()

  const email = new URL(request.url).searchParams.get('email')?.trim().toLowerCase() ?? ''
  if (!email.includes('@')) {
    return NextResponse.json({ error: 'email is required.' }, { status: 400 })
  }

  const rows = await db
    .select({ allowedEmails: chat.allowedEmails, redirectUrl: chat.redirectUrl })
    .from(chat)
    .where(and(eq(chat.isActive, true), isNull(chat.archivedAt), eq(chat.deploymentType, 'app')))

  const agent = rows.find((row) => isAdCreativeAgentUrl(row.redirectUrl))
  if (!agent) return NextResponse.json({ allowed: false, found: false })

  return NextResponse.json({
    allowed: hasAgentEmailAccess(agent.allowedEmails, email),
    found: true,
  })
})

/**
 * POST /api/usage/ad-agent
 *
 * Records one Fal call from the Ad Creative app into usage_log attributed to the
 * Ad Generator workflow in Generic Agents. Execution ids are `ad-agent:<requestId>`
 * so Arena Usage rolls Ad Gen under By Agent (Ad Gen only; other agents unchanged).
 * Creates a matching workflow_execution_logs row. Auth is `x-api-key: INTERNAL_API_SECRET`.
 * A repeated request id writes nothing again.
 */
export const POST = withRouteHandler(async (request: NextRequest) => {
  const auth = checkInternalApiKey(request)
  if (!auth.success) return createUnauthorizedResponse()

  const body: unknown = await request.json().catch(() => null)
  if (!isRecord(body)) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const email = readString(body.email).toLowerCase()
  const endpointId = readString(body.endpointId)
  const requestId = readString(body.requestId)
  const bodyWorkspaceId = readString(body.workspaceId)
  const bodyWorkflowId = readString(body.workflowId)
  if (!email.includes('@') || endpointId === '' || requestId === '') {
    return NextResponse.json(
      { error: 'email, endpointId, and requestId are required.' },
      { status: 400 }
    )
  }

  const [person] = await db
    .select({ id: user.id })
    .from(user)
    .where(sql`lower(${user.email}) = ${email}`)
    .limit(1)
  if (!person) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 })
  }

  const attribution = await resolveAdAgentAttribution(bodyWorkspaceId, bodyWorkflowId)
  if (!attribution) {
    return NextResponse.json(
      { error: 'Ad Creative agent deployment was not found for usage attribution.' },
      { status: 404 }
    )
  }

  let apiKey: string
  try {
    apiKey = getFalApiKey().apiKey
  } catch (error) {
    logger.error('Fal API key is not configured for ad-agent usage', { error })
    return NextResponse.json({ error: 'Fal pricing is not configured.' }, { status: 500 })
  }

  try {
    const pricing = await getFalAICostMetadata({ apiKey, endpointId, requestId })
    const rawCost = pricing.costDollars
    const cost = rawCost * FALAI_HOSTED_KEY_MARKUP_MULTIPLIER
    const executionId = `ad-agent:${requestId}`
    const now = new Date()

    // Workspace usage needs an explicit payer: bill the person's own organization
    // (or personal plan), the same way a deployed-API call names its payer by email.
    // Resolved before any write so a failure here leaves no orphan execution row.
    const { billingEntity, billingPeriod } = toBillingContext(
      await resolveBillingAttributionForPayerUser({
        actorUserId: person.id,
        workspaceId: attribution.workspaceId,
        payerUserId: person.id,
      })
    )
    const executionActor = { actorUserId: person.id, actorType: 'user' as const }

    const stateSnapshotId = await ensureAdAgentSnapshot(attribution.workflowId)
    // Dev DBs may lack workflow_execution_logs_execution_id_unique, so
    // ON CONFLICT (execution_id) raises 42P10. Select-then-insert stays
    // idempotent for the same Fal request without requiring that index.
    const [existingExecution] = await db
      .select({ id: workflowExecutionLogs.id })
      .from(workflowExecutionLogs)
      .where(eq(workflowExecutionLogs.executionId, executionId))
      .limit(1)
    if (!existingExecution) {
      await db.insert(workflowExecutionLogs).values({
        id: generateId(),
        workflowId: attribution.workflowId,
        workspaceId: attribution.workspaceId,
        executionId,
        stateSnapshotId,
        level: 'info',
        status: 'completed',
        trigger: 'api',
        startedAt: now,
        endedAt: now,
        totalDurationMs: 0,
        executionData: {
          source: 'ad-agent',
          endpointId,
          requestId,
          email,
        },
        costTotal: cost.toString(),
        userId: person.id,
        actorUserId: executionActor.actorUserId,
        actorType: executionActor.actorType,
        chatId: attribution.chatId,
        rootExecutionId: executionId,
        initialInput: endpointId,
      })
    }

    await recordUsage({
      userId: person.id,
      workspaceId: attribution.workspaceId,
      workflowId: attribution.workflowId,
      executionId,
      billingEntity,
      billingPeriod,
      executionActor,
      entries: [
        {
          category: 'tool',
          source: 'workflow',
          description: endpointId,
          cost,
          rawCost,
          toolId: endpointId,
          toolName: endpointId,
          provider: 'falai',
          vendor: 'Fal',
          eventKey: stableEventKey({ source: 'ad-agent', requestId }),
          pricingSnapshot: {
            tool: endpointId,
            multiplier: FALAI_HOSTED_KEY_MARKUP_MULTIPLIER,
            pricingSource: 'hosted-key',
            capturedAt: new Date().toISOString(),
          },
          metadata: {
            requestId,
            endpointId,
            pricingSource: pricing.source,
            email,
            attributedFrom: 'ad-agent',
          },
        },
      ],
    })

    return NextResponse.json({
      ok: true,
      userId: person.id,
      rawCost,
      cost,
      workspaceId: attribution.workspaceId,
      workflowId: attribution.workflowId,
      executionId,
    })
  } catch (error) {
    logger.error('Failed to record ad-agent usage', { email, endpointId, requestId, error })
    return NextResponse.json(
      { error: getErrorMessage(error, 'Failed to record usage') },
      { status: 500 }
    )
  }
})

async function resolveAdAgentAttribution(
  bodyWorkspaceId: string,
  bodyWorkflowId: string
): Promise<{ workspaceId: string; workflowId: string; chatId: string | null } | null> {
  const rows = await db
    .select({
      chatId: chat.id,
      workflowId: chat.workflowId,
      redirectUrl: chat.redirectUrl,
      workspaceId: workflow.workspaceId,
    })
    .from(chat)
    .innerJoin(workflow, eq(workflow.id, chat.workflowId))
    .where(and(eq(chat.isActive, true), isNull(chat.archivedAt), eq(chat.deploymentType, 'app')))

  const agent = rows.find((row) => isAdCreativeAgentUrl(row.redirectUrl))
  const workspaceId = bodyWorkspaceId || agent?.workspaceId || ''
  const workflowId = bodyWorkflowId || agent?.workflowId || ''
  if (!workspaceId || !workflowId) return null

  return {
    workspaceId,
    workflowId,
    chatId: agent?.chatId ?? null,
  }
}

/** Reuse the latest workflow snapshot, or insert a slim one for attribution-only runs. */
async function ensureAdAgentSnapshot(workflowId: string): Promise<string> {
  const [existing] = await db
    .select({ id: workflowExecutionSnapshots.id })
    .from(workflowExecutionSnapshots)
    .where(eq(workflowExecutionSnapshots.workflowId, workflowId))
    .orderBy(desc(workflowExecutionSnapshots.createdAt))
    .limit(1)
  if (existing) return existing.id

  const id = generateId()
  const stateHash = `ad-agent-attribution:${workflowId}`
  try {
    await db.insert(workflowExecutionSnapshots).values({
      id,
      workflowId,
      stateHash,
      stateData: { source: 'ad-agent', blocks: {} },
    })
    return id
  } catch (error) {
    const [retry] = await db
      .select({ id: workflowExecutionSnapshots.id })
      .from(workflowExecutionSnapshots)
      .where(
        and(
          eq(workflowExecutionSnapshots.workflowId, workflowId),
          eq(workflowExecutionSnapshots.stateHash, stateHash)
        )
      )
      .limit(1)
    if (retry) return retry.id
    throw error
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}
