import { resolvePrincipalSubjectUserId } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, agentBuilderUiVersion } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { generateId } from '@sim/utils/id'
import { and, desc, eq, isNull, lte, max } from 'drizzle-orm'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import {
  type AgentBuilderTransaction,
  agentNotFound,
  readStoredSpec,
  saveAgentSpecInTransaction,
} from '@/lib/agent-builder/application/spec'
import {
  AGENT_UI_COMPILER_VERSION,
  type AgentUiSlots,
  type CompiledAgentUi,
  compileAgentUi,
  defaultAgentUiSlots,
  readAgentUiSlots,
} from '@/lib/agent-builder/compile/ui'
import { checkUiRevision, readCompiledUiIssues } from '@/lib/agent-builder/compile/ui-guard'
import {
  fillAgentUiSlots,
  planUiRevision,
  type UiChatTurn,
} from '@/lib/agent-builder/compile/ui-revise'
import { type AgentSpec, agentSpecSchema } from '@/lib/agent-builder/spec'
import { type TestGateResult, uiBlockedReason } from '@/lib/agent-builder/test-gate'
import type { AgentUiRevisionTier } from '@/lib/api/contracts/agent-builder'
import { readThemeOverride, type ThemeOverride } from '@/lib/app-builder/revise'
import { UI_RESULTS, type UiResult } from '@/lib/app-builder/ui-contract'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'

const logger = createLogger('AgentBuilderUi')

const MAX_UI_VERSIONS = 30

/**
 * Tier of the version the spec backfill writes from a UI built before the spec existed. It has
 * no slots to recompile from, so it is restored as saved while the spec is still the one it
 * was backfilled against.
 */
export const LEGACY_UI_TIER = 'legacy'

type StoredUiResult = NonNullable<typeof agentBuilder.$inferSelect.uiResult>

interface AgentTargetInput {
  workspaceId: string
  agentId: string
}

interface CompileAgentUiInput extends AgentTargetInput {
  /** Ask the model for fresh copy instead of carrying the saved slots over. */
  refillCopy: boolean
}

interface ReviseAgentUiInput extends AgentTargetInput {
  message: string
  history: UiChatTurn[]
  /** The UI version the caller is looking at. The revision is refused when it has moved on. */
  baseVersion: number
}

interface RestoreAgentUiInput extends AgentTargetInput {
  version: number
}

export interface AgentUiRevisionResult {
  result: StoredUiResult | null
  tier: AgentUiRevisionTier
  reply: string
  changedSlots: string[]
  droppedSlots: string[]
  /** Issues that stopped the revision; the saved UI is unchanged when this is non-empty. */
  issues: string[]
  /** A data change the user must confirm through the spec editor before the UI is recompiled. */
  proposal: { spec: AgentSpec; summary: string } | null
}

export interface AgentUiVersionSummary {
  version: number
  tier: string
  layout: string | null
  request: string | null
  reply: string | null
  specRevision: number | null
  createdAt: string
}

function themeRecord(theme: ThemeOverride): Record<string, string> {
  const record: Record<string, string> = {}
  for (const [slot, color] of Object.entries(theme)) if (color) record[slot] = color
  return record
}

const agentScope = (input: AgentTargetInput) =>
  and(
    eq(agentBuilder.id, input.agentId),
    eq(agentBuilder.workspaceId, input.workspaceId),
    isNull(agentBuilder.deletedAt)
  )

async function readAgentUiRow(input: AgentTargetInput) {
  const [row] = await db
    .select({
      spec: agentBuilder.spec,
      specRevision: agentBuilder.specRevision,
      uiResult: agentBuilder.uiResult,
      staleFromStep: agentBuilder.staleFromStep,
      testCasesResult: agentBuilder.testCasesResult,
    })
    .from(agentBuilder)
    .where(agentScope(input))
    .limit(1)
  if (!row) throw agentNotFound()
  const spec = readStoredSpec(input.agentId, row.spec)
  if (!spec) {
    throw new OrchestrationError('validation', 'Save the agent spec before building its UI.')
  }
  return {
    spec,
    specRevision: row.specRevision,
    uiResult: row.uiResult ?? null,
    staleFromStep: row.staleFromStep ?? null,
    testCasesResult: row.testCasesResult ?? null,
  }
}

function requirePassingTests(row: {
  spec: AgentSpec
  staleFromStep: string | null
  testCasesResult: TestGateResult | null
}) {
  const reason = uiBlockedReason({
    spec: row.spec,
    staleFromStep: row.staleFromStep,
    testCasesResult: row.testCasesResult,
  })
  if (reason) {
    throw new OrchestrationError('validation', reason)
  }
}

function requireUserId(principal: Parameters<typeof resolvePrincipalSubjectUserId>[0]): string {
  const userId = resolvePrincipalSubjectUserId(principal)
  if (!userId) throw new OrchestrationError('forbidden', 'A signed-in user must edit the UI')
  return userId
}

/**
 * Writes `ui` as the agent's next UI version and its current UI, under the agent row lock so
 * two writers cannot take the same version number. The spec revision must still be the one the
 * UI was compiled from. Only the oldest versions past {@link MAX_UI_VERSIONS} are dropped.
 */
async function persistUiVersion(
  tx: AgentBuilderTransaction,
  params: AgentTargetInput & {
    userId: string
    spec: AgentSpec
    specRevision: number
    ui: Pick<StoredUiResult, 'spec'>
    slots: AgentUiSlots
    theme: ThemeOverride
    tier: string
    request: string | null
    reply: string | null
    /** The UI version the change was made against; the write is refused if another landed first. */
    expectedVersion?: number
  }
): Promise<StoredUiResult> {
  const [row] = await tx
    .select({
      specRevision: agentBuilder.specRevision,
      staleFromStep: agentBuilder.staleFromStep,
      uiResult: agentBuilder.uiResult,
    })
    .from(agentBuilder)
    .where(agentScope(params))
    .for('update')
    .limit(1)
  if (!row) throw agentNotFound()
  if (row.specRevision !== params.specRevision) {
    throw new OrchestrationError(
      'conflict',
      'The agent spec changed while the UI was being built. Rebuild the UI from the new spec.'
    )
  }
  if (params.expectedVersion !== undefined && row.uiResult?.version !== params.expectedVersion) {
    throw new OrchestrationError(
      'conflict',
      'Another change to the UI landed first. Reload it and ask again.'
    )
  }

  const [latest] = await tx
    .select({ version: max(agentBuilderUiVersion.version) })
    .from(agentBuilderUiVersion)
    .where(eq(agentBuilderUiVersion.agentId, params.agentId))
  const version = (latest?.version ?? 0) + 1
  const theme = themeRecord(params.theme)
  const slots = { ...params.slots }

  await tx.insert(agentBuilderUiVersion).values({
    id: generateId(),
    agentId: params.agentId,
    version,
    spec: params.ui.spec,
    theme,
    slots,
    specRevision: params.specRevision,
    layout: params.spec.ui.result,
    tier: params.tier,
    request: params.request,
    reply: params.reply,
    createdBy: params.userId,
  })
  await tx
    .delete(agentBuilderUiVersion)
    .where(
      and(
        eq(agentBuilderUiVersion.agentId, params.agentId),
        lte(agentBuilderUiVersion.version, version - MAX_UI_VERSIONS)
      )
    )

  const uiResult: StoredUiResult = {
    spec: params.ui.spec,
    ...(Object.keys(theme).length > 0 ? { theme } : {}),
    generatedAt: new Date().toISOString(),
    slots,
    version,
    specRevision: params.specRevision,
    compilerVersion: AGENT_UI_COMPILER_VERSION,
  }
  await tx
    .update(agentBuilder)
    .set({
      uiResult,
      status: 'UI_GENERATED',
      currentStage: 'UI_GENERATED',
      ...(row.staleFromStep === 'ui' ||
      (params.spec.class === 'records' && row.staleFromStep === 'test')
        ? { staleFromStep: null }
        : {}),
    })
    .where(agentScope(params))

  logger.info('Saved agent UI version', {
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    version,
    tier: params.tier,
  })
  return uiResult
}

/** A workflow recompile clears `uiResult`; the newest version still holds the screen's copy. */
async function readLatestUiVersion(agentId: string) {
  const [row] = await db
    .select({ slots: agentBuilderUiVersion.slots, theme: agentBuilderUiVersion.theme })
    .from(agentBuilderUiVersion)
    .where(eq(agentBuilderUiVersion.agentId, agentId))
    .orderBy(desc(agentBuilderUiVersion.version))
    .limit(1)
  return row ?? null
}

function compileOrThrow(spec: AgentSpec, slots: AgentUiSlots, agentId: string): CompiledAgentUi {
  const ui = compileAgentUi(spec, slots)
  const issues = readCompiledUiIssues(spec, ui)
  if (issues.length > 0) {
    logger.error('Compiled agent UI failed validation', { agentId, issues })
    throw new OrchestrationError('internal', 'The UI compiled from this spec is invalid.')
  }
  return ui
}

/**
 * Compiles the agent's UI from its current spec. Saved copy is carried over (anything the new
 * spec no longer has is dropped); a first compile, or `refillCopy`, asks the model for copy.
 */
export const compileAgentUiFromSpec = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.compileUi,
  resolveContext: ({ input }: { input: CompileAgentUiInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<{ result: StoredUiResult }> {
    const userId = requireUserId(principal)
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const row = await readAgentUiRow(target)
    requirePassingTests(row)
    const { spec, specRevision, uiResult } = row

    const latest = uiResult?.slots ? null : await readLatestUiVersion(input.agentId)
    const savedSlots = uiResult?.slots ?? latest?.slots
    const carried = savedSlots ? readAgentUiSlots(spec, savedSlots) : null
    const slots =
      carried && !input.refillCopy
        ? carried
        : await fillAgentUiSlots(spec, carried ?? defaultAgentUiSlots(spec))
    const ui = compileOrThrow(spec, slots, input.agentId)
    const result = await db.transaction((tx) =>
      persistUiVersion(tx, {
        ...target,
        userId,
        spec,
        specRevision,
        ui,
        slots,
        theme: readThemeOverride(uiResult?.theme ?? latest?.theme),
        tier: 'compile',
        request: null,
        reply: null,
      })
    )
    return { result }
  },
})

function changedSlotIds(before: AgentUiSlots, after: AgentUiSlots): string[] {
  const changed: string[] = []
  for (const key of Object.keys(after) as (keyof AgentUiSlots)[]) {
    const a = before[key]
    const b = after[key]
    if (key === 'inputs' || key === 'fieldLabels' || key === 'itemLabels') {
      const left = a as Record<string, unknown>
      const right = b as Record<string, unknown>
      for (const id of new Set([...Object.keys(left), ...Object.keys(right)])) {
        if (JSON.stringify(left[id]) !== JSON.stringify(right[id])) changed.push(`${key}.${id}`)
      }
    } else if (JSON.stringify(a) !== JSON.stringify(b)) {
      changed.push(key)
    }
  }
  return changed
}

/**
 * Applies one revision-chat request to the agent's UI at the narrowest tier that satisfies it,
 * checks the result touched nothing outside that tier, and saves it as a new version. A data
 * change is returned as a proposal and saves nothing.
 */
export const reviseAgentUi = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.reviseUi,
  resolveContext: ({ input }: { input: ReviseAgentUiInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<AgentUiRevisionResult> {
    const userId = requireUserId(principal)
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const { spec, specRevision, uiResult } = await readAgentUiRow(target)
    if (!uiResult?.slots || uiResult.version === undefined) {
      throw new OrchestrationError('validation', 'Build the UI from the spec before editing it.')
    }
    if (uiResult.version !== input.baseVersion) {
      throw new OrchestrationError(
        'conflict',
        'The UI changed since you opened it. Reload it and ask again.'
      )
    }
    if (uiResult.specRevision !== specRevision) {
      throw new OrchestrationError(
        'conflict',
        'The agent spec changed after this UI was built. Rebuild the UI first.'
      )
    }
    if (uiResult.compilerVersion !== AGENT_UI_COMPILER_VERSION) {
      throw new OrchestrationError(
        'conflict',
        'This screen was built with an earlier compiler. Rebuild the UI before editing it.'
      )
    }

    const slots = readAgentUiSlots(spec, uiResult.slots)
    const theme = readThemeOverride(uiResult.theme)
    const before = compileAgentUi(spec, slots)
    const plan = await planUiRevision({
      spec,
      slots,
      theme,
      message: input.message,
      history: input.history,
    })
    const unchanged = {
      result: uiResult,
      changedSlots: [],
      droppedSlots: [],
      issues: [],
      proposal: null,
    }

    if (plan.tier === 'none') return { ...unchanged, tier: 'none', reply: plan.reply }
    if (plan.tier === 'data') {
      return {
        ...unchanged,
        tier: 'data',
        reply: plan.reply,
        proposal: { spec: plan.spec, summary: plan.summary },
      }
    }

    const parsedLayout =
      plan.tier === 'layout'
        ? agentSpecSchema.safeParse({ ...spec, ui: { ...spec.ui, result: plan.result } })
        : plan.tier === 'template'
          ? agentSpecSchema.safeParse({ ...spec, ui: { ...spec.ui, template: plan.template } })
          : null
    if (parsedLayout && !parsedLayout.success) {
      return {
        ...unchanged,
        tier: 'none',
        reply: 'That layout is not available for this agent.',
      }
    }
    const nextSpec = parsedLayout?.success ? parsedLayout.data : spec
    const nextSlots =
      plan.tier === 'slots'
        ? plan.slots
        : plan.tier === 'layout' || plan.tier === 'template'
          ? readAgentUiSlots(nextSpec, slots)
          : slots
    const nextTheme = plan.tier === 'theme' ? plan.theme : theme
    const changedSlots = changedSlotIds(slots, nextSlots)
    if (plan.tier === 'slots' && changedSlots.length === 0) {
      return { ...unchanged, tier: 'none', reply: plan.reply }
    }

    const after = compileAgentUi(nextSpec, nextSlots)
    const check = checkUiRevision({
      tier: plan.tier,
      agentSpec: nextSpec,
      before,
      after,
      changedSlots,
    })
    if (check.issues.length > 0) {
      logger.warn('Rejected an agent UI revision', {
        agentId: input.agentId,
        tier: plan.tier,
        issues: check.issues,
      })
      return {
        ...unchanged,
        tier: plan.tier,
        reply: 'I could not apply that change without affecting other parts of the screen.',
        issues: check.issues,
      }
    }

    const result = await db.transaction(async (tx) => {
      let revision = specRevision
      if (plan.tier === 'layout' || plan.tier === 'template') {
        const saved = await saveAgentSpecInTransaction(tx, {
          ...target,
          userId,
          spec: nextSpec,
          expectedRevision: specRevision,
          source: 'edit',
        })
        revision = saved.revision
      }
      return persistUiVersion(tx, {
        ...target,
        userId,
        spec: nextSpec,
        specRevision: revision,
        ui: after,
        slots: nextSlots,
        theme: nextTheme,
        tier: plan.tier,
        request: input.message,
        reply: plan.reply,
        expectedVersion: input.baseVersion,
      })
    })
    return {
      result,
      tier: plan.tier,
      reply: plan.reply,
      changedSlots,
      droppedSlots: check.droppedSlots,
      issues: [],
      proposal: null,
    }
  },
})

/** The agent's saved UI versions, newest first. */
export const listAgentUiVersions = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.listUiVersions,
  resolveContext: ({ input }: { input: AgentTargetInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context }): Promise<{ versions: AgentUiVersionSummary[] }> {
    const [agent] = await db
      .select({ id: agentBuilder.id })
      .from(agentBuilder)
      .where(agentScope({ workspaceId: context.workspaceId, agentId: input.agentId }))
      .limit(1)
    if (!agent) throw agentNotFound()
    const rows = await db
      .select({
        version: agentBuilderUiVersion.version,
        tier: agentBuilderUiVersion.tier,
        layout: agentBuilderUiVersion.layout,
        request: agentBuilderUiVersion.request,
        reply: agentBuilderUiVersion.reply,
        specRevision: agentBuilderUiVersion.specRevision,
        createdAt: agentBuilderUiVersion.createdAt,
      })
      .from(agentBuilderUiVersion)
      .where(eq(agentBuilderUiVersion.agentId, input.agentId))
      .orderBy(desc(agentBuilderUiVersion.version))
      .limit(MAX_UI_VERSIONS)
    return {
      versions: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
    }
  },
})

/**
 * Makes an earlier UI version current again by recompiling the current spec with that
 * version's copy, theme, and layout, so a restore never brings back bindings to inputs or
 * outputs the agent no longer has. The restore is saved as a new version.
 */
export const restoreAgentUiVersion = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.restoreUiVersion,
  resolveContext: ({ input }: { input: RestoreAgentUiInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<{ result: StoredUiResult }> {
    const userId = requireUserId(principal)
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const { spec, specRevision } = await readAgentUiRow(target)
    const [stored] = await db
      .select({
        spec: agentBuilderUiVersion.spec,
        slots: agentBuilderUiVersion.slots,
        theme: agentBuilderUiVersion.theme,
        layout: agentBuilderUiVersion.layout,
        tier: agentBuilderUiVersion.tier,
        specRevision: agentBuilderUiVersion.specRevision,
      })
      .from(agentBuilderUiVersion)
      .where(
        and(
          eq(agentBuilderUiVersion.agentId, input.agentId),
          eq(agentBuilderUiVersion.version, input.version)
        )
      )
      .limit(1)
    if (!stored) throw new OrchestrationError('not_found', 'UI version not found')

    const layout: UiResult | undefined = UI_RESULTS.find((value) => value === stored.layout)
    const switchLayout = spec.class !== 'chat' && layout && layout !== spec.ui.result
    const nextSpec = switchLayout
      ? agentSpecSchema.parse({ ...spec, ui: { ...spec.ui, result: layout } })
      : spec
    const slots = readAgentUiSlots(nextSpec, stored.slots ?? {})
    const legacyAsSaved = stored.tier === LEGACY_UI_TIER && stored.specRevision === specRevision
    const ui = legacyAsSaved
      ? { spec: stored.spec }
      : compileOrThrow(nextSpec, slots, input.agentId)

    const result = await db.transaction(async (tx) => {
      let revision = specRevision
      if (switchLayout) {
        const saved = await saveAgentSpecInTransaction(tx, {
          ...target,
          userId,
          spec: nextSpec,
          expectedRevision: specRevision,
          source: 'edit',
        })
        revision = saved.revision
      }
      return persistUiVersion(tx, {
        ...target,
        userId,
        spec: nextSpec,
        specRevision: revision,
        ui,
        slots,
        theme: readThemeOverride(stored.theme),
        tier: 'restore',
        request: null,
        reply: `Restored version ${input.version}.`,
      })
    })
    return { result }
  },
})
