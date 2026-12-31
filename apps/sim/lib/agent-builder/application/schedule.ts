import { resolvePrincipalSubjectUserId } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, workflowExecutionLogs, workflowSchedule } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { agentNotFound, readStoredSpec } from '@/lib/agent-builder/application/spec'
import { effectiveBuildStatus, isWorkflowStale } from '@/lib/agent-builder/build-status'
import {
  compileWorkflowSkeleton,
  restoreCompiledStructure,
} from '@/lib/agent-builder/compile/workflow'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { describeDelivery, describeSchedule } from '@/lib/agent-builder/spec/background'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { materializeExecutionData } from '@/lib/logs/execution/trace-store'
import { performFullDeploy } from '@/lib/workflows/orchestration/deploy'
import {
  loadWorkflowFromNormalizedTables,
  saveWorkflowToNormalizedTables,
} from '@/lib/workflows/persistence/utils'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'

const logger = createLogger('AgentBuilderSchedule')

interface SetAgentScheduleInput {
  workspaceId: string
  agentId: string
  enabled: boolean
}

export interface AgentScheduleResult {
  enabled: boolean
  /** When the agent runs, in plain language. */
  schedule: string
  deploymentVersion: number | null
}

const RECENT_RUN_LIMIT = 10

export interface AgentScheduleStatus {
  enabled: boolean
  /** When the agent runs, in plain language. */
  schedule: string
  /** Where each result is sent, in plain language; null when results stay in the run history. */
  delivery: string | null
  /** Where a failed run is reported, in plain language; null when it stays in the run history. */
  failureDelivery: string | null
  nextRunAt: string | null
  runs: Array<{
    executionId: string
    status: string
    trigger: string
    startedAt: string
    durationMs: number | null
  }>
  /** Output of the latest completed run, so the app can open on that report. */
  latestResult: unknown
}

const agentScope = (input: { workspaceId: string; agentId: string }) =>
  and(
    eq(agentBuilder.id, input.agentId),
    eq(agentBuilder.workspaceId, input.workspaceId),
    isNull(agentBuilder.deletedAt)
  )

/**
 * A background agent's operations view: its schedule, the next run while it is on, and the
 * main workflow's most recent runs from any trigger.
 */
export const readAgentSchedule = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.readSchedule,
  resolveContext: ({ input }: { input: { workspaceId: string; agentId: string } }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context }): Promise<AgentScheduleStatus> {
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const [row] = await db
      .select({
        spec: agentBuilder.spec,
        specWorkflowIds: agentBuilder.specWorkflowIds,
        scheduleEnabled: agentBuilder.scheduleEnabled,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .limit(1)
    if (!row) throw agentNotFound()
    const spec = readStoredSpec(input.agentId, row.spec)
    if (!spec || spec.class !== 'background' || !spec.background) {
      throw new OrchestrationError('validation', 'Only a background agent runs on a schedule.')
    }
    const main = spec.workflows.find((entry) => entry.role === 'main')
    const workflowId = main ? row.specWorkflowIds?.[main.id] : undefined
    const base = {
      enabled: row.scheduleEnabled,
      schedule: describeSchedule(spec.background.schedule),
      delivery: describeDelivery(spec.background.delivery),
      failureDelivery: describeDelivery(spec.background.failureDelivery),
    }
    if (!workflowId) return { ...base, nextRunAt: null, runs: [], latestResult: null }

    const [schedule] = row.scheduleEnabled
      ? await db
          .select({ nextRunAt: workflowSchedule.nextRunAt })
          .from(workflowSchedule)
          .where(
            and(eq(workflowSchedule.workflowId, workflowId), eq(workflowSchedule.status, 'active'))
          )
          .limit(1)
      : []
    const runs = await db
      .select({
        executionId: workflowExecutionLogs.executionId,
        status: workflowExecutionLogs.status,
        trigger: workflowExecutionLogs.trigger,
        startedAt: workflowExecutionLogs.startedAt,
        durationMs: workflowExecutionLogs.totalDurationMs,
        executionData: workflowExecutionLogs.executionData,
      })
      .from(workflowExecutionLogs)
      .where(
        and(
          eq(workflowExecutionLogs.workflowId, workflowId),
          eq(workflowExecutionLogs.workspaceId, context.workspaceId)
        )
      )
      .orderBy(desc(workflowExecutionLogs.startedAt))
      .limit(RECENT_RUN_LIMIT)
    const latestCompleted = runs.find((run) => run.status === 'completed')
    let latestResult: unknown = null
    if (latestCompleted) {
      try {
        const data = await materializeExecutionData(
          latestCompleted.executionData as Record<string, unknown>,
          {
            workspaceId: context.workspaceId,
            workflowId,
            executionId: latestCompleted.executionId,
          }
        )
        latestResult = normalizeUiOutput(data.finalOutput ?? null)
      } catch (error) {
        logger.warn('Could not load the latest background report', {
          agentId: input.agentId,
          error: getErrorMessage(error),
        })
      }
    }
    return {
      ...base,
      nextRunAt: schedule?.nextRunAt?.toISOString() ?? null,
      runs: runs.map((run) => ({
        executionId: run.executionId,
        status: run.status,
        trigger: run.trigger,
        startedAt: run.startedAt.toISOString(),
        durationMs: run.durationMs,
      })),
      latestResult,
    }
  },
})

/**
 * Turns a background agent's schedule on or off. The main workflow gains or loses its Schedule
 * and delivery blocks, keeping every param the build filled in, and is redeployed so the change
 * is live. Turning it on needs a deployed build of the current spec: the schedule then runs the
 * workflow the user already tested.
 */
export const setAgentSchedule = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.setSchedule,
  resolveContext: ({ input }: { input: SetAgentScheduleInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<AgentScheduleResult> {
    const userId = resolvePrincipalSubjectUserId(principal)
    if (!userId) throw new OrchestrationError('forbidden', 'A signed-in user must set the schedule')
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const [row] = await db
      .select({
        spec: agentBuilder.spec,
        specRevision: agentBuilder.specRevision,
        compiledSpecRevision: agentBuilder.compiledSpecRevision,
        specWorkflowIds: agentBuilder.specWorkflowIds,
        specBlockIds: agentBuilder.specBlockIds,
        deployResult: agentBuilder.deployResult,
        staleFromStep: agentBuilder.staleFromStep,
        buildStatus: agentBuilder.buildStatus,
        buildStartedAt: agentBuilder.buildStartedAt,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .limit(1)
    if (!row) throw agentNotFound()

    const spec = readStoredSpec(input.agentId, row.spec)
    if (!spec || spec.class !== 'background' || !spec.background) {
      throw new OrchestrationError('validation', 'Only a background agent runs on a schedule.')
    }
    const main = spec.workflows.find((entry) => entry.role === 'main')
    const workflowId = main ? row.specWorkflowIds?.[main.id] : undefined
    if (!main || !workflowId || row.compiledSpecRevision !== row.specRevision) {
      throw new OrchestrationError('validation', 'Build the workflow from the current spec first.')
    }
    const buildStatus = effectiveBuildStatus(row)
    if (buildStatus === 'building') {
      throw new OrchestrationError('conflict', 'The workflow is still being built.')
    }
    const executeStatus = row.deployResult?.executeStatus ?? 0
    const deployed = executeStatus >= 200 && executeStatus < 300
    if (
      input.enabled &&
      (!deployed || isWorkflowStale(row.staleFromStep) || buildStatus === 'failed')
    ) {
      throw new OrchestrationError(
        'validation',
        'Deploy and test the current workflow before turning its schedule on.'
      )
    }

    const current = await loadWorkflowFromNormalizedTables(workflowId)
    if (!current) throw new OrchestrationError('not_found', 'The agent workflow no longer exists.')
    const before = {
      blocks: current.blocks,
      edges: current.edges,
      loops: current.loops,
      parallels: current.parallels,
    }
    const compiled = compileWorkflowSkeleton({
      spec,
      specWorkflowId: main.id,
      subWorkflowIds: row.specWorkflowIds ?? {},
      previousBlockIds: row.specBlockIds?.[main.id],
      liveSchedule: input.enabled,
    })
    const save = async (state: typeof before) => {
      const saved = await saveWorkflowToNormalizedTables(workflowId, state, {
        workspaceId: context.workspaceId,
        subjectUserId: userId,
      })
      if (!saved.success) throw new Error(saved.error ?? 'Failed to save the workflow')
    }

    await save(restoreCompiledStructure(compiled, before).state)
    if (input.enabled) {
      await fillEmptyOAuthCredentials({ workflowId, workspaceId: context.workspaceId, userId })
    }
    const deploy = await performFullDeploy({
      workflowId,
      userId,
      versionDescription: input.enabled ? 'Turned the schedule on' : 'Turned the schedule off',
    })
    if (!deploy.success) {
      try {
        await save(before)
      } catch (error) {
        logger.error('Could not restore the workflow after a failed schedule deploy', {
          agentId: input.agentId,
          workflowId,
          error: getErrorMessage(error),
        })
      }
      throw new OrchestrationError(
        deploy.errorCode === 'locked' ? 'locked' : 'validation',
        deploy.error ?? 'The workflow could not be deployed.'
      )
    }

    await db
      .update(agentBuilder)
      .set({
        scheduleEnabled: input.enabled,
        specBlockIds: { ...(row.specBlockIds ?? {}), [main.id]: compiled.blockIds },
      })
      .where(agentScope(target))

    logger.info('Set background agent schedule', {
      agentId: input.agentId,
      workspaceId: context.workspaceId,
      workflowId,
      enabled: input.enabled,
      deploymentVersion: deploy.version ?? null,
    })
    return {
      enabled: input.enabled,
      schedule: describeSchedule(spec.background.schedule),
      deploymentVersion: deploy.version ?? null,
    }
  },
})
