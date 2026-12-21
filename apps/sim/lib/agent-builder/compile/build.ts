import type { Principal } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, folder, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import type { WorkflowState } from '@sim/workflow-types/workflow'
import { and, eq, inArray, isNull } from 'drizzle-orm'
import { agentWorkflowName, ensureAgentFolder } from '@/lib/agent-builder/application/agent-folder'
import { ensureAgentTable } from '@/lib/agent-builder/application/agent-table'
import { SCHEDULE_ON_MESSAGE } from '@/lib/agent-builder/build-status'
import { compileRecordsWorkflowSkeleton } from '@/lib/agent-builder/compile/records-workflow'
import {
  type CompiledWorkflow,
  compileWorkflowSkeleton,
  restoreCompiledStructure,
} from '@/lib/agent-builder/compile/workflow'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { type AgentSpec, renderAgentPrd } from '@/lib/agent-builder/spec'
import { type AgentBuilderStaleStep, staleStepNumber } from '@/lib/agent-builder/stale-step'
import {
  buildFillPrompt,
  FILL_DISABLED_TOOLS,
  type FillPromptBlock,
} from '@/lib/agent-builder/workflow-build-prompts'
import { runWorkflowVerifyPass } from '@/lib/agent-builder/workflow-verify-pass'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { moveWorkflowsBulk } from '@/lib/workflows/application/move-workflows-bulk'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'
import {
  loadWorkflowFromNormalizedTables,
  saveWorkflowToNormalizedTables,
} from '@/lib/workflows/persistence/utils'
import type { StoredTool } from '@/lib/workflows/tool-input/types'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { LocalCopilotCatalogId } from '@/local-copilot/lib/model-catalog'
import type { LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderSpecBuild')

type SpecWorkflow = AgentSpec['workflows'][number]

export interface BuildFromSpecParams {
  agentId: string
  workspaceId: string
  userId: string
  principal: Principal
  userPermission: string
  catalogId: LocalCopilotCatalogId
  spec: AgentSpec
  specRevision: number
  connectedCredentialsSummary: string
  errorContext?: string
  onStep?: (label: string) => void
  onEvent?: (event: LocalCopilotStreamEvent) => void
}

interface WorkflowVerifyReport {
  specWorkflowId: string
  workflowId: string
  name: string
  ran: boolean
  succeeded: boolean | null
  runCount: number
  editCount: number
  abortedReason: string | null
}

export interface BuildFromSpecResult {
  workflowId: string
  workflowName: string
  workflowIds: string[]
  summary: string
  thinking: string
  /** Out-of-scope Copilot changes the guard undid, per workflow name. */
  reverted: Record<string, string[]>
  verify: WorkflowVerifyReport[]
  /** The sub-workflow whose verify failed, so the main workflow was not verified. */
  failedSub: string | null
}

/** Subs first so the main workflow and chat tools can point at their saved ids. */
function compileOrder(spec: AgentSpec): SpecWorkflow[] {
  return [
    ...spec.workflows.filter((entry) => entry.role === 'sub'),
    ...spec.workflows.filter((entry) => entry.role === 'main'),
  ]
}

async function loadState(workflowId: string): Promise<WorkflowState | null> {
  const loaded = await loadWorkflowFromNormalizedTables(workflowId)
  if (!loaded) return null
  return {
    blocks: loaded.blocks,
    edges: loaded.edges,
    loops: loaded.loops,
    parallels: loaded.parallels,
  }
}

async function saveState(params: BuildFromSpecParams, workflowId: string, state: WorkflowState) {
  const saved = await saveWorkflowToNormalizedTables(workflowId, state, {
    workspaceId: params.workspaceId,
    subjectUserId: params.userId,
  })
  if (!saved.success) throw new Error(saved.error ?? 'Failed to save the compiled workflow')
}

/** Puts back anything a Copilot pass changed outside its scope. */
async function guardCompiledStructure(
  params: BuildFromSpecParams,
  workflowId: string,
  compiled: CompiledWorkflow
): Promise<string[]> {
  const current = await loadState(workflowId)
  if (!current) return []
  const { state, reverted } = restoreCompiledStructure(compiled, current)
  if (reverted.length === 0) return []
  await saveState(params, workflowId, state)
  logger.warn('Reverted out-of-scope Copilot changes on a compiled workflow', {
    agentId: params.agentId,
    workflowId,
    reverted,
  })
  return reverted
}

/** Saved workflow id per spec workflow, dropping ids that were archived or left the workspace. */
async function resolveExistingWorkflows(
  workspaceId: string,
  stored: Record<string, string>,
  legacyMainId: string | null,
  mainSpecId: string
): Promise<Record<string, string>> {
  const candidates = { ...stored }
  if (!candidates[mainSpecId] && legacyMainId) candidates[mainSpecId] = legacyMainId
  const active = new Set(
    (await loadActiveAgentWorkflows(workspaceId, Object.values(candidates))).map((row) => row.id)
  )
  return Object.fromEntries(Object.entries(candidates).filter(([, id]) => active.has(id)))
}

/**
 * Moves the agent's workflows into its folder when they sit at the root or in a folder that was
 * deleted. A workflow the user moved into another live folder stays where they put it.
 */
async function gatherIntoFolder(
  params: BuildFromSpecParams,
  folderId: string,
  workflowIds: string[]
): Promise<void> {
  if (workflowIds.length === 0) return
  const rows = await db
    .select({ id: workflow.id, folderId: workflow.folderId })
    .from(workflow)
    .where(and(eq(workflow.workspaceId, params.workspaceId), inArray(workflow.id, workflowIds)))
  const placedIds = rows.flatMap((row) => (row.folderId ? [row.folderId] : []))
  const liveFolders = new Set(
    placedIds.length === 0
      ? []
      : (
          await db
            .select({ id: folder.id })
            .from(folder)
            .where(and(inArray(folder.id, placedIds), isNull(folder.deletedAt)))
        ).map((row) => row.id)
  )
  const toMove = rows
    .filter((row) => row.folderId !== folderId && (!row.folderId || !liveFolders.has(row.folderId)))
    .map((row) => row.id)
  if (toMove.length === 0) return
  await moveWorkflowsBulk.execute({
    principal: params.principal,
    input: { workspaceId: params.workspaceId, workflowIds: toMove, folderId },
  })
}

function fillBlocks(spec: AgentSpec, compiled: CompiledWorkflow): FillPromptBlock[] {
  return Object.entries(compiled.blockIds).flatMap(([key, blockId]) => {
    const block = compiled.state.blocks[blockId]
    const value: unknown = block?.subBlocks.tools?.value
    const entries: unknown[] = Array.isArray(value) ? value : []
    const blockTools = entries.filter(
      (tool): tool is StoredTool =>
        isRecordLike(tool) && typeof tool.type === 'string' && tool.type !== 'workflow_input'
    )
    if (!block || blockTools.length === 0) return []
    const stepId = key.startsWith('step:') ? key.slice('step:'.length) : null
    const purpose =
      spec.steps.find((step) => step.id === stepId)?.purpose ?? 'Hold the conversation.'
    return [
      {
        blockId,
        name: block.name,
        purpose,
        tools: blockTools.map((tool) => ({
          type: tool.type,
          title: tool.title ?? tool.type,
          toolId: tool.toolId ?? '',
        })),
      },
    ]
  })
}

async function runFillPass(
  params: BuildFromSpecParams,
  agentName: string,
  workflowId: string,
  name: string,
  compiled: CompiledWorkflow
): Promise<{ summary: string; thinking: string }> {
  const blocks = fillBlocks(params.spec, compiled)
  let summary = ''
  let thinking = ''
  if (blocks.length === 0) return { summary, thinking }

  params.onStep?.(`Configuring tools on "${name}"...`)
  for await (const event of runLocalCopilotAgent({
    userId: params.userId,
    workspaceId: params.workspaceId,
    workflowId,
    message: buildFillPrompt({
      agentName,
      workflowId,
      workflowName: name,
      goals: params.spec.goal,
      blocks,
      connectedCredentialsSummary: params.connectedCredentialsSummary,
    }),
    userPermission: params.userPermission,
    catalogId: params.catalogId,
    disabledTools: [...FILL_DISABLED_TOOLS],
  })) {
    params.onEvent?.(event)
    if (event.type === 'text_delta' && event.content) summary += event.content
    if (event.type === 'thinking_delta' && event.content) thinking += event.content
    if (event.type === 'error') {
      thinking += `\n[fill] ${event.message ?? 'Tool configuration failed'}\n`
    }
  }
  return { summary, thinking }
}

function outputExpectation(spec: AgentSpec, entry: SpecWorkflow): string {
  const output = entry.role === 'main' ? spec.output : entry.output
  if (!output || output.kind !== 'structured') {
    return 'The terminal Agent must return non-empty text in `content`.'
  }
  return `The terminal Response body must match this JSON schema exactly:\n${JSON.stringify(output.schema, null, 2)}`
}

function nextStaleStep(
  current: AgentBuilderStaleStep | null,
  specMovedOn: boolean,
  hadLaterArtifacts: boolean
): AgentBuilderStaleStep | null {
  if (current && staleStepNumber(current) < staleStepNumber('workflow')) return current
  if (specMovedOn) return 'workflow'
  return hadLaterArtifacts || current ? 'test' : null
}

/**
 * Compiles every spec workflow into the agent's folder, has Copilot fill only tool params and
 * credentials, reverts anything it did beyond that, and verifies sub-workflows before the main
 * one. The agent row records the workflows, their spec mapping, and the revision compiled from.
 */
export async function buildAgentWorkflowsFromSpec(
  params: BuildFromSpecParams
): Promise<BuildFromSpecResult> {
  const [agent] = await db
    .select({
      agentName: agentBuilder.agentName,
      workflowId: agentBuilder.workflowId,
      specWorkflowIds: agentBuilder.specWorkflowIds,
      specBlockIds: agentBuilder.specBlockIds,
      staleFromStep: agentBuilder.staleFromStep,
      deployResult: agentBuilder.deployResult,
      testCasesResult: agentBuilder.testCasesResult,
      uiResult: agentBuilder.uiResult,
      scheduleEnabled: agentBuilder.scheduleEnabled,
    })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  if (!agent) throw new Error('Agent not found')
  if (agent.scheduleEnabled) throw new OrchestrationError('conflict', SCHEDULE_ON_MESSAGE)

  const { spec } = params
  const main = spec.workflows.find((entry) => entry.role === 'main')
  if (!main) throw new Error('The spec has no main workflow')

  params.onStep?.('Preparing the agent folder...')
  const { folderId } = await ensureAgentFolder({
    workspaceId: params.workspaceId,
    agentId: params.agentId,
    userId: params.userId,
  })

  const specIds = new Set(spec.workflows.map((entry) => entry.id))
  const workflowIds = Object.fromEntries(
    Object.entries(
      await resolveExistingWorkflows(
        params.workspaceId,
        agent.specWorkflowIds ?? {},
        agent.workflowId,
        main.id
      )
    ).filter(([specId]) => specIds.has(specId))
  )
  await gatherIntoFolder(params, folderId, Object.values(workflowIds))

  const recordsTable =
    spec.class === 'records' && spec.records
      ? await ensureAgentTable({
          principal: params.principal,
          workspaceId: params.workspaceId,
          agentId: params.agentId,
          agentName: agent.agentName,
          records: spec.records,
        })
      : null

  const compiledById = new Map<string, CompiledWorkflow>()
  const blockIds: Record<string, Record<string, string>> = {}
  const reverted: Record<string, string[]> = {}
  let summary = ''
  let thinking = ''

  for (const entry of compileOrder(spec)) {
    const name = agentWorkflowName(agent.agentName, entry)
    let workflowId = workflowIds[entry.id]
    const existed = Boolean(workflowId)
    if (!workflowId) {
      params.onStep?.(`Creating workflow "${name}"...`)
      const created = await performCreateWorkflow({
        userId: params.userId,
        workspaceId: params.workspaceId,
        name,
        description: entry.purpose,
        folderId,
        deduplicate: true,
      })
      if (!created.success || !created.workflow) {
        throw new Error(created.error ?? `Failed to create workflow "${name}"`)
      }
      workflowId = created.workflow.id
      workflowIds[entry.id] = workflowId
      // A build that fails later must leave this id behind, or its retry creates another copy.
      await db
        .update(agentBuilder)
        .set({ specWorkflowIds: { ...workflowIds } })
        .where(
          and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
        )
    }

    params.onStep?.(`Compiling "${name}" from the spec...`)
    const compiled = recordsTable
      ? compileRecordsWorkflowSkeleton({
          spec,
          specWorkflowId: entry.id,
          tableId: recordsTable.tableId,
          previousBlockIds: existed ? agent.specBlockIds?.[entry.id] : undefined,
        })
      : compileWorkflowSkeleton({
          spec,
          specWorkflowId: entry.id,
          subWorkflowIds: workflowIds,
          previousBlockIds: existed ? agent.specBlockIds?.[entry.id] : undefined,
        })
    const current = existed ? await loadState(workflowId) : null
    await saveState(
      params,
      workflowId,
      current ? restoreCompiledStructure(compiled, current).state : compiled.state
    )
    compiledById.set(entry.id, compiled)
    blockIds[entry.id] = compiled.blockIds

    const skipFill = recordsTable !== null && entry.stepIds.length === 0
    if (!skipFill) {
      try {
        const fill = await runFillPass(params, agent.agentName, workflowId, name, compiled)
        summary += fill.summary
        thinking += fill.thinking
      } catch (error) {
        thinking += `\n[fill] ${getErrorMessage(error, 'Tool configuration failed')}\n`
        logger.warn('Fill pass failed; keeping the compiled workflow', {
          agentId: params.agentId,
          workflowId,
          error: getErrorMessage(error),
        })
      }
    }
    const undone = await guardCompiledStructure(params, workflowId, compiled)
    if (undone.length > 0) reverted[name] = undone
    await fillEmptyOAuthCredentials({
      workflowId,
      workspaceId: params.workspaceId,
      userId: params.userId,
    })
  }

  await applyHeldInlineToolSecrets({
    agentId: params.agentId,
    workflowIds: Object.values(workflowIds),
    retainHold: true,
  })

  const prdContent = renderAgentPrd(spec)
  const toolsSection = spec.tools.map((tool) => `- ${tool.blockType}: ${tool.purpose}`).join('\n')
  const verify: WorkflowVerifyReport[] = []
  let failedSub: string | null = null

  for (const entry of compileOrder(spec)) {
    const workflowId = workflowIds[entry.id]
    const compiled = compiledById.get(entry.id)
    if (!workflowId || !compiled) continue
    // A verify run executes the workflow, which for records would write to the agent's live table.
    if (recordsTable) continue
    const name = agentWorkflowName(agent.agentName, entry)
    params.onStep?.(`Verifying "${name}" with a test run...`)
    const outcome = await runWorkflowVerifyPass({
      agentId: params.agentId,
      agentName: name,
      workflowId,
      goals: entry.role === 'main' ? spec.goal : entry.purpose,
      prdContent,
      prdToolsSection: toolsSection || null,
      connectedCredentialsSummary: params.connectedCredentialsSummary,
      errorContext: [
        params.errorContext,
        outputExpectation(spec, entry),
        'Fix only tool params and credentials. Do not add, remove, or rewire blocks; those changes are reverted.',
      ]
        .filter(Boolean)
        .join('\n\n'),
      userId: params.userId,
      workspaceId: params.workspaceId,
      userPermission: params.userPermission,
      catalogId: params.catalogId,
      extraDisabledTools: ['propose_workflow_patch'],
      onEvent: params.onEvent,
    })
    summary += outcome.summary
    thinking += outcome.thinking
    const undone = await guardCompiledStructure(params, workflowId, compiled)
    if (undone.length > 0) reverted[name] = [...(reverted[name] ?? []), ...undone]
    verify.push({
      specWorkflowId: entry.id,
      workflowId,
      name,
      ran: outcome.ran,
      succeeded: outcome.succeeded,
      runCount: outcome.runCount,
      editCount: outcome.editCount,
      abortedReason: outcome.abortedReason,
    })
    if (entry.role === 'sub' && outcome.succeeded === false) {
      failedSub = name
      break
    }
  }

  await applyHeldInlineToolSecrets({
    agentId: params.agentId,
    workflowIds: Object.values(workflowIds),
  })

  const mainId = workflowIds[main.id]
  const orderedIds = spec.workflows.flatMap((entry) =>
    workflowIds[entry.id] ? [workflowIds[entry.id]] : []
  )
  const hadLaterArtifacts = Boolean(agent.deployResult || agent.testCasesResult || agent.uiResult)

  await db.transaction(async (tx) => {
    const [current] = await tx
      .select({ specRevision: agentBuilder.specRevision })
      .from(agentBuilder)
      .where(eq(agentBuilder.id, params.agentId))
      .for('update')
      .limit(1)
    const specMovedOn = (current?.specRevision ?? params.specRevision) !== params.specRevision
    await tx
      .update(agentBuilder)
      .set({
        workflowId: mainId,
        workflowIds: orderedIds,
        specWorkflowIds: workflowIds,
        specBlockIds: blockIds,
        compiledSpecRevision: params.specRevision,
        status: 'WORKFLOW_CREATED',
        currentStage: 'WORKFLOW_CREATED',
        staleFromStep: nextStaleStep(agent.staleFromStep ?? null, specMovedOn, hadLaterArtifacts),
        ...(hadLaterArtifacts ? { deployResult: null, testCasesResult: null, uiResult: null } : {}),
      })
      .where(eq(agentBuilder.id, params.agentId))
  })

  logger.info('Compiled agent workflows from spec', {
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    specRevision: params.specRevision,
    workflowCount: orderedIds.length,
    revertedWorkflows: Object.keys(reverted).length,
    failedSub,
  })

  return {
    workflowId: mainId,
    workflowName: agent.agentName,
    workflowIds: orderedIds,
    summary,
    thinking,
    reverted,
    verify,
    failedSub,
  }
}
