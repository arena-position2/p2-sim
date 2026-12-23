import { resolvePrincipalSubjectUserId } from '@sim/auth/principal'
import { db, runOutsideTransactionContext } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { isRecordLike } from '@sim/utils/object'
import { and, eq, isNull, sql } from 'drizzle-orm'
import { renameAgentArtifacts } from '@/lib/agent-builder/application/agent-folder'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { writeAgentPrdFile } from '@/lib/agent-builder/prd-file'
import {
  type AgentSpec,
  agentSpecSchema,
  deriveMultiStepWorkflows,
  deriveRecordsWorkflows,
  recordListInputs,
  recordListOutput,
  renderAgentPrd,
  staleStepAfterSpecEdit,
} from '@/lib/agent-builder/spec'
import type { AgentBuilderStaleStep } from '@/lib/agent-builder/stale-step'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'

const logger = createLogger('AgentBuilderSpec')

interface AgentTargetInput {
  workspaceId: string
  agentId: string
}

interface UpdateAgentSpecInput extends AgentTargetInput {
  spec: AgentSpec
  /** The revision the caller read. The write is refused when the stored spec has moved on. */
  expectedRevision: number
}

interface AgentSpecResult {
  spec: AgentSpec | null
  revision: number
  prdMarkdown: string | null
  staleFromStep: AgentBuilderStaleStep | null
}

interface SavedAgentSpec {
  /** The agent's new name when an edit renamed it; its folder and workflows still need to follow. */
  renamedTo: string | null
  spec: AgentSpec
  revision: number
  prdMarkdown: string
  staleFromStep: AgentBuilderStaleStep | null
  prdPath: string
  fileId: string
  fileName: string
}

interface SaveAgentSpecParams {
  workspaceId: string
  agentId: string
  userId: string
  spec: AgentSpec
  expectedRevision: number | null
  /** `test-cases` saves examples the Test step just ran, so it leaves the stale step as it is. */
  source: 'edit' | 'generate' | 'test-cases'
}

export type AgentBuilderTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

export function agentNotFound(): OrchestrationError {
  return new OrchestrationError('not_found', 'Agent not found')
}

/** Records and wizard workflows come from the records config or stages, not the editor. */
function normalizeDerivedSpec(spec: AgentSpec): AgentSpec {
  if (spec.class === 'records' && spec.records) {
    return {
      ...spec,
      inputs: recordListInputs(spec.records),
      output: recordListOutput(spec.records),
      workflows: deriveRecordsWorkflows(spec.records),
    }
  }
  if (spec.class === 'multi-step' && spec.stages) {
    return { ...spec, workflows: deriveMultiStepWorkflows(spec.stages) }
  }
  return spec
}

/** A stored spec that no longer parses is reported as missing, so the builder reopens the editor. */
export function readStoredSpec(agentId: string, stored: unknown): AgentSpec | null {
  if (stored === null || stored === undefined) return null
  const parsed = agentSpecSchema.safeParse(stored)
  if (parsed.success) return normalizeDerivedSpec(parsed.data)
  if (isRecordLike(stored) && stored.class === 'multi-step' && Array.isArray(stored.stages)) {
    const retried = agentSpecSchema.safeParse({
      ...stored,
      workflows: deriveMultiStepWorkflows(stored.stages as NonNullable<AgentSpec['stages']>),
    })
    if (retried.success) return retried.data
  }
  if (isRecordLike(stored) && stored.class === 'records' && isRecordLike(stored.records)) {
    try {
      const records = stored.records as NonNullable<AgentSpec['records']>
      const retried = agentSpecSchema.safeParse({
        ...stored,
        inputs: recordListInputs(records),
        output: recordListOutput(records),
        workflows: deriveRecordsWorkflows(records),
      })
      if (retried.success) return retried.data
    } catch {}
  }
  logger.warn('Stored agent spec failed validation', {
    agentId,
    issueCount: parsed.error.issues.length,
  })
  return null
}

const agentScope = (input: AgentTargetInput) =>
  and(
    eq(agentBuilder.id, input.agentId),
    eq(agentBuilder.workspaceId, input.workspaceId),
    isNull(agentBuilder.deletedAt)
  )

/**
 * Stores a spec and rewrites the PRD file rendered from it, under the agent row lock so two
 * saves cannot leave the file showing the older spec. A failed file write rolls the spec back.
 *
 * `edit` marks the earliest built step the change invalidates. `generate` replaces the PRD
 * outright, so it clears a stale PRD and, once anything is built, marks tools onward stale.
 * `expectedRevision: null` skips the revision check; only generation, which follows the
 * conversation rather than an earlier read of the spec, passes it.
 */
export function saveAgentSpec(params: SaveAgentSpecParams): Promise<SavedAgentSpec> {
  return db.transaction((tx) => saveAgentSpecInTransaction(tx, params))
}

/** {@link saveAgentSpec} inside a caller's transaction, for writes that must commit with it. */
export async function saveAgentSpecInTransaction(
  tx: AgentBuilderTransaction,
  params: SaveAgentSpecParams
): Promise<SavedAgentSpec> {
  const scope = agentScope(params)
  const [row] = await tx
    .select({
      agentName: agentBuilder.agentName,
      prdPath: agentBuilder.prdPath,
      spec: agentBuilder.spec,
      specRevision: agentBuilder.specRevision,
      staleFromStep: agentBuilder.staleFromStep,
      hasBuiltArtifact: sql<boolean>`(${agentBuilder.workflowId} is not null or ${agentBuilder.testCasesResult} is not null or ${agentBuilder.uiResult} is not null)`,
    })
    .from(agentBuilder)
    .where(scope)
    .for('update')
    .limit(1)
  if (!row) throw agentNotFound()
  if (params.expectedRevision !== null && row.specRevision !== params.expectedRevision) {
    throw new OrchestrationError(
      'conflict',
      'The spec changed since you opened it. Reload it and apply your edit again.'
    )
  }

  const spec = normalizeDerivedSpec(params.spec)
  const previous = readStoredSpec(params.agentId, row.spec)
  const currentStale = row.staleFromStep ?? null
  let staleFromStep: AgentBuilderStaleStep | null
  if (params.source === 'generate') {
    staleFromStep = row.hasBuiltArtifact ? 'tools' : null
  } else if (params.source === 'test-cases') {
    staleFromStep = currentStale
  } else {
    staleFromStep = row.hasBuiltArtifact
      ? staleStepAfterSpecEdit(previous, spec, currentStale)
      : currentStale
  }
  const toolsChanged =
    params.source === 'generate' ||
    JSON.stringify(previous?.tools ?? null) !== JSON.stringify(spec.tools)

  const prdMarkdown = renderAgentPrd(spec)
  // File writes use the global pool; the spec row stays locked in this transaction.
  const file = await runOutsideTransactionContext(() =>
    writeAgentPrdFile({
      workspaceId: params.workspaceId,
      userId: params.userId,
      agentName: row.agentName,
      prdPath: row.prdPath,
      markdown: prdMarkdown,
    })
  )
  const revision = row.specRevision + 1
  const renamedTo =
    params.source === 'edit' &&
    previous !== null &&
    previous.name.trim() !== spec.name.trim() &&
    spec.name.trim() !== row.agentName.trim()
      ? spec.name.trim()
      : null

  await tx
    .update(agentBuilder)
    .set({
      spec,
      specRevision: revision,
      staleFromStep,
      prdPath: file.prdPath,
      ...(renamedTo ? { agentName: renamedTo } : {}),
      ...(toolsChanged ? { requiredTools: null } : {}),
    })
    .where(scope)

  logger.info('Saved agent spec', {
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    source: params.source,
    revision,
    staleFromStep,
  })
  return { spec, revision, prdMarkdown, staleFromStep, renamedTo, ...file }
}

/** Reads the agent's spec, its revision, and the PRD rendered from it. */
export const readAgentSpec = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.readSpec,
  resolveContext: ({ input }: { input: AgentTargetInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context }): Promise<AgentSpecResult> {
    const [row] = await db
      .select({
        spec: agentBuilder.spec,
        specRevision: agentBuilder.specRevision,
        staleFromStep: agentBuilder.staleFromStep,
      })
      .from(agentBuilder)
      .where(agentScope({ ...input, workspaceId: context.workspaceId }))
      .limit(1)
    if (!row) throw agentNotFound()
    const spec = readStoredSpec(input.agentId, row.spec)
    return {
      spec,
      revision: row.specRevision,
      prdMarkdown: spec ? renderAgentPrd(spec) : null,
      staleFromStep: row.staleFromStep ?? null,
    }
  },
})

/**
 * Replaces the agent's spec when the caller read the current revision, rewrites the PRD file
 * from it, and marks the earliest built step the edit invalidates. Built artifacts themselves
 * are not touched here.
 */
export const updateAgentSpec = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.updateSpec,
  resolveContext: ({ input }: { input: UpdateAgentSpecInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<AgentSpecResult> {
    const userId = resolvePrincipalSubjectUserId(principal)
    if (!userId) throw new OrchestrationError('forbidden', 'A signed-in user must save the spec')
    const saved = await saveAgentSpec({
      workspaceId: context.workspaceId,
      agentId: input.agentId,
      userId,
      spec: input.spec,
      expectedRevision: input.expectedRevision,
      source: 'edit',
    })
    if (saved.renamedTo) {
      await renameAgentArtifacts({
        workspaceId: context.workspaceId,
        agentId: input.agentId,
        userId,
        principal,
        name: saved.renamedTo,
        spec: saved.spec,
      })
    }
    return {
      spec: saved.spec,
      revision: saved.revision,
      prdMarkdown: saved.prdMarkdown,
      staleFromStep: saved.staleFromStep,
    }
  },
})
