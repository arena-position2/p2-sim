import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import type { WorkflowState } from '@sim/workflow-types/workflow'
import { and, eq, isNull } from 'drizzle-orm'
import { agentNotFound, readStoredSpec } from '@/lib/agent-builder/application/spec'
import {
  type CompiledWorkflow,
  compileWorkflowSkeleton,
  restoreCompiledStructure,
} from '@/lib/agent-builder/compile/workflow'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { type AgentSpec, renderAgentPrd } from '@/lib/agent-builder/spec'
import {
  skipsTestRepair,
  type TestGateCase,
  type TestRepairRecord,
  testFailureContext,
  unexpectedTestFailures,
} from '@/lib/agent-builder/test-gate'
import { runWorkflowVerifyPass } from '@/lib/agent-builder/workflow-verify-pass'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { performFullDeploy } from '@/lib/workflows/orchestration/deploy'
import {
  loadWorkflowFromNormalizedTables,
  saveWorkflowToNormalizedTables,
} from '@/lib/workflows/persistence/utils'
import { checkWorkspaceAccess } from '@/lib/workspaces/permissions/utils'
import type { LocalCopilotCatalogId } from '@/local-copilot/lib/model-catalog'

const logger = createLogger('AgentBuilderTestRepair')

const DEFAULT_COPILOT_CATALOG_ID: LocalCopilotCatalogId = 'claude'

export interface RepairFailedTestsParams {
  workspaceId: string
  agentId: string
  userId: string
  spec: AgentSpec | null
  testCases: readonly TestGateCase[]
}

async function loadConnectedCredentialsSummary(
  workspaceId: string,
  userId: string
): Promise<string> {
  try {
    const accessibleCreds = await getAccessibleOAuthCredentials(workspaceId, userId)
    return accessibleCreds
      .filter((cred) => cred.ownerUserId === userId || cred.type === 'service_account')
      .map(
        (cred) =>
          `- providerId: "${cred.providerId}" -> credentialId: "${cred.id}" (${cred.displayName || cred.type})`
      )
      .join('\n')
  } catch (error) {
    logger.warn('Could not load connected credentials summary for test repair', {
      workspaceId,
      userId,
      error: getErrorMessage(error),
    })
    return ''
  }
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

async function saveState(
  workspaceId: string,
  userId: string,
  workflowId: string,
  state: WorkflowState
) {
  const saved = await saveWorkflowToNormalizedTables(workflowId, state, {
    workspaceId,
    subjectUserId: userId,
  })
  if (!saved.success) throw new Error(saved.error ?? 'Failed to save the repaired workflow')
}

function compileSpecWorkflow(params: {
  spec: AgentSpec
  specWorkflowId: string
  specWorkflowIds: Record<string, string>
  specBlockIds: Record<string, Record<string, string>> | null
}): CompiledWorkflow {
  return compileWorkflowSkeleton({
    spec: params.spec,
    specWorkflowId: params.specWorkflowId,
    subWorkflowIds: params.specWorkflowIds,
    previousBlockIds: params.specBlockIds?.[params.specWorkflowId],
  })
}

async function guardSpecWorkflows(params: {
  workspaceId: string
  userId: string
  spec: AgentSpec
  specWorkflowIds: Record<string, string>
  specBlockIds: Record<string, Record<string, string>> | null
}): Promise<void> {
  for (const entry of params.spec.workflows) {
    const workflowId = params.specWorkflowIds[entry.id]
    if (!workflowId) continue
    const compiled = compileSpecWorkflow({
      spec: params.spec,
      specWorkflowId: entry.id,
      specWorkflowIds: params.specWorkflowIds,
      specBlockIds: params.specBlockIds,
    })
    const current = await loadState(workflowId)
    if (!current) continue
    const { state, reverted } = restoreCompiledStructure(compiled, current)
    if (reverted.length === 0) continue
    await saveState(params.workspaceId, params.userId, workflowId, state)
    logger.warn('Reverted out-of-scope Copilot changes after test repair', {
      workflowId,
      reverted,
    })
  }
}

async function redeployOwnedWorkflows(params: {
  workspaceId: string
  userId: string
  workflowId: string
  workflowIds: string[]
}): Promise<number | null> {
  const owned = await loadActiveAgentWorkflows(params.workspaceId, [
    params.workflowId,
    ...params.workflowIds,
  ])
  let mainVersion: number | null = null
  for (const workflow of owned) {
    const deployed = await performFullDeploy({
      workflowId: workflow.id,
      userId: params.userId,
      versionDescription: 'Repaired after a failed test run',
    })
    if (!deployed.success) {
      throw new OrchestrationError(
        deployed.errorCode === 'locked' ? 'locked' : 'validation',
        deployed.error ?? `The workflow "${workflow.name}" could not be redeployed.`
      )
    }
    if (workflow.id === params.workflowId) mainVersion = deployed.version ?? null
  }
  return mainVersion
}

function emptyRepair(skippedReason: string | null): TestRepairRecord {
  return {
    attempted: false,
    skippedReason,
    editCount: 0,
    runCount: 0,
    abortedReason: null,
    redeployed: false,
    leftoverFailures: 0,
  }
}

/**
 * One capped verify pass against unexpected Test failures, then a compiled-structure guard
 * and a redeploy so the next suite run hits the repaired graph. Records agents skip this:
 * a verify run would write the live table.
 */
export async function repairFailedTests(
  params: RepairFailedTestsParams
): Promise<TestRepairRecord> {
  const judged = params.spec !== null
  const failures = unexpectedTestFailures(params.testCases, judged)
  if (failures.length === 0) return emptyRepair(null)
  if (skipsTestRepair(params.spec)) {
    return {
      ...emptyRepair('Records agents skip automatic repair so the live table is not written.'),
      leftoverFailures: failures.length,
    }
  }

  const [row] = await db
    .select({
      agentName: agentBuilder.agentName,
      goals: agentBuilder.goals,
      workflowId: agentBuilder.workflowId,
      workflowIds: agentBuilder.workflowIds,
      spec: agentBuilder.spec,
      specWorkflowIds: agentBuilder.specWorkflowIds,
      specBlockIds: agentBuilder.specBlockIds,
      deployResult: agentBuilder.deployResult,
    })
    .from(agentBuilder)
    .where(
      and(
        eq(agentBuilder.id, params.agentId),
        eq(agentBuilder.workspaceId, params.workspaceId),
        isNull(agentBuilder.deletedAt)
      )
    )
    .limit(1)
  if (!row) throw agentNotFound()
  if (!row.workflowId) {
    throw new OrchestrationError('validation', 'Workflow has not been created for this agent yet')
  }

  const spec = params.spec ?? readStoredSpec(params.agentId, row.spec)
  const access = await checkWorkspaceAccess(params.workspaceId, params.userId)
  const userPermission = access.canAdmin ? 'admin' : 'write'
  const catalogId =
    (process.env.AGENT_BUILDER_COPILOT_CATALOG_ID as LocalCopilotCatalogId | undefined) ??
    DEFAULT_COPILOT_CATALOG_ID
  const errorContext = [
    testFailureContext(failures),
    spec
      ? 'Fix only tool params and credentials. Do not add, remove, or rewire blocks; those changes are reverted.'
      : '',
  ]
    .filter(Boolean)
    .join('\n\n')

  const outcome = await runWorkflowVerifyPass({
    agentId: params.agentId,
    agentName: row.agentName,
    workflowId: row.workflowId,
    goals: row.goals,
    prdContent: spec ? renderAgentPrd(spec) : null,
    prdToolsSection: spec
      ? spec.tools.map((tool) => `- ${tool.blockType}: ${tool.purpose}`).join('\n') || null
      : null,
    connectedCredentialsSummary: await loadConnectedCredentialsSummary(
      params.workspaceId,
      params.userId
    ),
    errorContext,
    userId: params.userId,
    workspaceId: params.workspaceId,
    userPermission,
    catalogId,
    extraDisabledTools: spec ? ['propose_workflow_patch'] : undefined,
  })

  if (spec && row.specWorkflowIds) {
    await guardSpecWorkflows({
      workspaceId: params.workspaceId,
      userId: params.userId,
      spec,
      specWorkflowIds: row.specWorkflowIds,
      specBlockIds: row.specBlockIds ?? null,
    })
  }

  await fillEmptyOAuthCredentials({
    workflowId: row.workflowId,
    workspaceId: params.workspaceId,
    userId: params.userId,
  })
  await applyHeldInlineToolSecrets({
    agentId: params.agentId,
    workflowIds: [row.workflowId, ...(row.workflowIds ?? [])],
  })

  let redeployed = false
  if (outcome.editCount > 0) {
    const deploymentVersion = await redeployOwnedWorkflows({
      workspaceId: params.workspaceId,
      userId: params.userId,
      workflowId: row.workflowId,
      workflowIds: row.workflowIds ?? [],
    })
    redeployed = true
    if (row.deployResult) {
      await db
        .update(agentBuilder)
        .set({
          deployResult: {
            ...row.deployResult,
            deploymentVersion: deploymentVersion ?? row.deployResult.deploymentVersion,
          },
        })
        .where(
          and(
            eq(agentBuilder.id, params.agentId),
            eq(agentBuilder.workspaceId, params.workspaceId),
            isNull(agentBuilder.deletedAt)
          )
        )
    }
  }

  logger.info('Repaired agent workflow after failed tests', {
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    failures: failures.length,
    editCount: outcome.editCount,
    runCount: outcome.runCount,
    redeployed,
    abortedReason: outcome.abortedReason,
  })

  return {
    attempted: true,
    skippedReason: null,
    editCount: outcome.editCount,
    runCount: outcome.runCount,
    abortedReason: outcome.abortedReason,
    redeployed,
    leftoverFailures: failures.length,
  }
}
