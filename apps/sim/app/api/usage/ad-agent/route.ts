import { db } from '@sim/db'
import {
  chat,
  usageLog,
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
  adAgentUsageBodyContract,
  adAgentUsageQueryContract,
} from '@/lib/api/contracts/ad-agent-usage'
import { getValidationErrorMessage, parseRequest } from '@/lib/api/server'
import {
  resolveBillingAttributionForPayerUser,
  toBillingContext,
} from '@/lib/billing/core/attribution'
import { recordUsage, stableEventKey } from '@/lib/billing/core/usage-log'
import { checkAndBillPayerOverageThreshold } from '@/lib/billing/threshold-billing'
import { isAdCreativeAgentUrl } from '@/lib/chat/ad-agent-redirect'
import { hasAgentEmailAccess } from '@/lib/chat/agent-email-access'
import { isBillingEnabled } from '@/lib/core/config/env-flags'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { acquireAdvisoryXactLock } from '@/lib/db/advisory-locks'
import { getFalApiKey } from '@/lib/media/falai'
import { checkInternalApiKey, createUnauthorizedResponse } from '@/lib/mothership/request/http'
import { FALAI_HOSTED_KEY_MARKUP_MULTIPLIER, getFalAICostMetadata } from '@/lib/tools/falai-pricing'
import {
  claimExecutionId,
  type ExecutionIdClaim,
  hasDurableExecutionOwner,
  releaseExecutionIdClaim,
} from '@/lib/workflows/executor/execution-id-claim'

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

  const parsed = await parseRequest(
    adAgentUsageQueryContract,
    request,
    {},
    {
      validationErrorResponse: (error) =>
        NextResponse.json({ error: getValidationErrorMessage(error) }, { status: 400 }),
    }
  )
  if (!parsed.success) return parsed.response
  const { email } = parsed.data.query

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
 * Auth is `x-api-key: INTERNAL_API_SECRET`.
 *
 * Follows the workflow run path: the execution id is reserved in `idempotency_key`
 * first, one execution row and its ledger row are written together, `cost_total` is
 * set to the ledger sum for that execution, and the payer's overage threshold is
 * checked afterwards. Each image is a new execution, so a user's total grows by one
 * row per image. A repeated request id adds no second charge, and fills in the
 * reservation and the ledger row when only the execution row exists.
 */
export const POST = withRouteHandler(async (request: NextRequest) => {
  const auth = checkInternalApiKey(request)
  if (!auth.success) return createUnauthorizedResponse()

  const parsed = await parseRequest(
    adAgentUsageBodyContract,
    request,
    {},
    {
      invalidJsonResponse: () =>
        NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }),
      validationErrorResponse: (error) =>
        NextResponse.json({ error: getValidationErrorMessage(error) }, { status: 400 }),
    }
  )
  if (!parsed.success) return parsed.response
  const email = parsed.data.body.email.toLowerCase()
  const { endpointId, requestId } = parsed.data.body
  const bodyWorkspaceId = parsed.data.body.workspaceId ?? ''
  const bodyWorkflowId = parsed.data.body.workflowId ?? ''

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

  const executionId = `ad-agent:${requestId}`
  let executionIdClaim: ExecutionIdClaim | null = null
  let executionRecorded = false

  try {
    const pricing = await getFalAICostMetadata({ apiKey, endpointId, requestId })
    const rawCost = pricing.costDollars
    const cost = rawCost * FALAI_HOSTED_KEY_MARKUP_MULTIPLIER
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

    // The first write of the run, as in workflow execution: reserve the execution id
    // in idempotency_key, where it stays as a tombstone once the run row is saved. A
    // null claim means this Fal request was reported before. That repeat carries on,
    // because the writes below add no second charge and fill in a missing ledger row.
    executionIdClaim = await claimExecutionId(executionId)

    const stateSnapshotId = await ensureAdAgentSnapshot(attribution.workflowId)

    // The execution row and its ledger row commit together, the way a workflow
    // run's completion does, so a failed ledger write can never leave a run that
    // shows a cost but charged nobody.
    await db.transaction(async (tx) => {
      // Serializes repeats of the same Fal request. Dev DBs may lack
      // workflow_execution_logs_execution_id_unique, so the row is guarded by
      // this lock and a select instead of ON CONFLICT (execution_id).
      await acquireAdvisoryXactLock(tx, 'ad_agent_usage', executionId)

      const [existingExecution] = await tx
        .select({ id: workflowExecutionLogs.id })
        .from(workflowExecutionLogs)
        .where(eq(workflowExecutionLogs.executionId, executionId))
        .limit(1)
      if (!existingExecution) {
        await tx.insert(workflowExecutionLogs).values({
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
        tx,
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

      // Same invariant every workflow run keeps: cost_total equals the sum of the
      // execution's usage_log rows, including any usage-log cost multiplier.
      const [ledger] = await tx
        .select({ total: sql<string>`COALESCE(SUM(${usageLog.cost}), 0)` })
        .from(usageLog)
        .where(and(eq(usageLog.executionId, executionId), eq(usageLog.source, 'workflow')))
      await tx
        .update(workflowExecutionLogs)
        .set({ costTotal: ledger?.total ?? cost.toString() })
        .where(eq(workflowExecutionLogs.executionId, executionId))
    })
    executionRecorded = true

    // The organization step every other usage writer runs after its ledger write.
    // The charge is already committed, so a settlement failure is logged and the
    // next usage write for this payer settles it.
    if (isBillingEnabled) {
      try {
        await checkAndBillPayerOverageThreshold(billingEntity)
      } catch (error) {
        logger.error('Overage threshold check failed after ad-agent usage was recorded', {
          email,
          requestId,
          billingEntity,
          error,
        })
      }
    }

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
  } finally {
    if (executionIdClaim && !executionRecorded) {
      await releaseUnrecordedExecutionIdClaim(executionIdClaim, executionId)
    }
  }
})

/**
 * Drops a reservation whose run row was never saved, so idempotency_key only lists
 * execution ids that were used and a retry can reserve the id again. The reservation
 * is kept when the run row exists, or when that cannot be checked.
 */
async function releaseUnrecordedExecutionIdClaim(
  claim: ExecutionIdClaim,
  executionId: string
): Promise<void> {
  try {
    if (await hasDurableExecutionOwner(executionId)) return
    await releaseExecutionIdClaim(claim)
  } catch (error) {
    logger.warn('Failed to release unused ad-agent execution ID claim', {
      executionId,
      error: getErrorMessage(error),
    })
  }
}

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
