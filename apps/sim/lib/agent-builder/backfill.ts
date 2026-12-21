import { db } from '@sim/db'
import { agentBuilder, agentBuilderUiVersion, folder, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { generateId } from '@sim/utils/id'
import { isRecordLike } from '@sim/utils/object'
import { truncate } from '@sim/utils/string'
import { and, asc, eq, inArray, isNotNull, isNull } from 'drizzle-orm'
import { ensureAgentFolder } from '@/lib/agent-builder/application/agent-folder'
import { LEGACY_UI_TIER } from '@/lib/agent-builder/application/ui'
import { checkRunOutput, readExecuteOutput } from '@/lib/agent-builder/compile/output-check'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { type AgentSpec, agentSpecSchema, type OutputSchemaNode } from '@/lib/agent-builder/spec'
import { AgentSpecExtractionError, extractAgentSpec } from '@/lib/agent-builder/spec-extraction'
import { describeStartFields, loadStartInputFormat } from '@/lib/agent-builder/start-execute-input'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { normalizeInputFormatValue } from '@/lib/workflows/input-format'
import { canonicalInputFormatFieldType } from '@/lib/workflows/input-format-schema'

const logger = createLogger('AgentSpecBackfill')

const MAX_FILE_BYTES = 2 * 1024 * 1024
const MAX_SAMPLE_CHARS = 4_000
const MAX_EXAMPLES = 10
const MAX_SCHEMA_DEPTH = 6
const IDENTIFIER = /^[A-Za-z][A-Za-z0-9_]*$/

type AgentRow = typeof agentBuilder.$inferSelect
type SpecInput = AgentSpec['inputs'][number]

interface SubWorkflowEvidence {
  id: string
  name: string
  inputFormat: unknown
  responseBody: string
}

interface SavedRunEvidence {
  mainWorkflowId: string | null
  mainResponseBody: string
  subs: SubWorkflowEvidence[]
  testInputs: Array<{ input: Record<string, unknown>; expectation: string }>
}

interface BackfillTarget {
  agentId: string
  workspaceId: string
  agentName: string
}

export type SpecBackfillOutcome = BackfillTarget &
  (
    | {
        status: 'backfilled'
        specClass: AgentSpec['class']
        revision: number
        /** Existing workflow id for each spec workflow, keyed by spec workflow id. */
        workflows: Record<string, string>
        folderId: string | null
        moved: string[]
        /** Workflows the user had placed in another folder; they stay there. */
        leftInUserFolder: string[]
        uiVersionSeeded: boolean
        /** Spec fields taken from the agent's saved runs instead of the model's draft. */
        fromSavedRuns: string[]
      }
    | {
        status: 'needs_review'
        reason: 'prd_missing' | 'prd_empty' | 'invalid_spec' | 'workflow_mismatch'
        issues: string[]
      }
    | { status: 'skipped'; reason: 'changed_during_backfill' }
    | { status: 'failed'; error: string }
  )

/** Agents that still need a spec: a PRD on file and no spec, oldest first. */
export async function listSpecBackfillCandidates(params: {
  workspaceId?: string
  limit: number
}): Promise<AgentRow[]> {
  return db
    .select()
    .from(agentBuilder)
    .where(
      and(
        isNull(agentBuilder.deletedAt),
        isNull(agentBuilder.spec),
        isNotNull(agentBuilder.prdPath),
        params.workspaceId ? eq(agentBuilder.workspaceId, params.workspaceId) : undefined
      )
    )
    .orderBy(asc(agentBuilder.createdTs))
    .limit(params.limit)
}

async function readWorkspaceTextFile(workspaceId: string, filePath: string | null) {
  if (!filePath) return null
  const segments = filePath.split('/').filter(Boolean)
  const fileName = segments.pop()
  if (!fileName) return null
  const folderId =
    segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
  if (segments.length > 0 && !folderId) return null
  const file = await getWorkspaceFileByName(workspaceId, fileName, { folderId: folderId ?? null })
  if (!file) return null
  return (await fetchWorkspaceFileBuffer(file, { maxBytes: MAX_FILE_BYTES })).toString('utf-8')
}

function parseTestInputs(row: AgentRow): SavedRunEvidence['testInputs'] {
  return (row.testCasesResult?.testCases ?? []).flatMap((testCase) => {
    let parsed: unknown
    try {
      parsed = JSON.parse(testCase.inputPayload)
    } catch {
      return []
    }
    const input = isRecordLike(parsed) && isRecordLike(parsed.input) ? parsed.input : parsed
    const expectation = testCase.description.trim() || testCase.title.trim()
    return isRecordLike(input) && expectation ? [{ input, expectation }] : []
  })
}

async function gatherEvidence(row: AgentRow): Promise<SavedRunEvidence> {
  const testInputs = parseTestInputs(row)
  if (!row.workflowId) {
    return { mainWorkflowId: null, mainResponseBody: '', subs: [], testInputs }
  }
  const active = await loadActiveAgentWorkflows(row.workspaceId, [
    row.workflowId,
    ...(row.workflowIds ?? []),
  ])
  const main = active.find((item) => item.id === row.workflowId)
  if (!main) return { mainWorkflowId: null, mainResponseBody: '', subs: [], testInputs }

  const linked = new Map(
    (row.deployResult?.linkedWorkflows ?? []).map((item) => [item.workflowId, item])
  )
  const subs: SubWorkflowEvidence[] = []
  for (const sub of active.filter((item) => item.id !== main.id)) {
    subs.push({
      id: sub.id,
      name: sub.name,
      inputFormat: await loadStartInputFormat(sub.id),
      responseBody:
        (await readWorkspaceTextFile(
          row.workspaceId,
          linked.get(sub.id)?.responseFilePath ?? null
        )) ?? '',
    })
  }
  return {
    mainWorkflowId: main.id,
    mainResponseBody:
      (await readWorkspaceTextFile(row.workspaceId, row.deployResult?.responseFilePath ?? null)) ??
      '',
    subs,
    testInputs,
  }
}

function evidenceMessage(prd: string, evidence: SavedRunEvidence): string {
  const parts = [`This agent was designed before specs existed. Its PRD:\n\n${prd}`]
  if (evidence.subs.length > 0) {
    parts.push(
      `The agent already runs ${evidence.subs.length} sub-workflow(s) from its main workflow. Declare exactly one "sub" workflow for each, in this order:\n${evidence.subs
        .map(
          (sub, index) =>
            `${index + 1}. "${sub.name}", inputs:\n${describeStartFields(sub.inputFormat)}`
        )
        .join('\n')}`
    )
  } else if (evidence.mainWorkflowId) {
    parts.push('The agent runs a single workflow. Declare only the main workflow.')
  }
  if (evidence.mainResponseBody.trim()) {
    parts.push(
      `A saved run of the deployed agent returned:\n${truncate(evidence.mainResponseBody, MAX_SAMPLE_CHARS)}`
    )
  }
  if (evidence.testInputs.length > 0) {
    parts.push(
      `Inputs the agent was tested with:\n${evidence.testInputs
        .map((test) => JSON.stringify(test.input))
        .join('\n')}`
    )
  }
  return parts.join('\n\n')
}

/** A schema the saved value satisfies, or null when the value cannot be described by one. */
function inferSchema(value: unknown, depth = 1): OutputSchemaNode | null {
  if (depth > MAX_SCHEMA_DEPTH) return null
  if (typeof value === 'string') return { type: 'string' }
  if (typeof value === 'number') return { type: 'number' }
  if (typeof value === 'boolean') return { type: 'boolean' }
  if (Array.isArray(value)) {
    const first = value.find((item) => item !== null && item !== undefined)
    const items = first === undefined ? null : inferSchema(first, depth + 1)
    return { type: 'array', ...(items ? { items } : {}) }
  }
  if (!isRecordLike(value)) return null
  const properties: Record<string, OutputSchemaNode> = {}
  for (const [key, child] of Object.entries(value)) {
    if (child === null || child === undefined) continue
    if (!IDENTIFIER.test(key)) return null
    const node = inferSchema(child, depth + 1)
    if (!node) return null
    properties[key] = node
  }
  return { type: 'object', properties, required: Object.keys(properties) }
}

/** The structured output a saved run proves, when the declared one does not match it. */
function outputFromRun(
  declared: AgentSpec['output'] | undefined,
  responseBody: string
): AgentSpec['output'] | null {
  if (!responseBody.trim() || declared?.kind !== 'structured') return null
  if (checkRunOutput(declared, responseBody).length === 0) return null
  const read = readExecuteOutput(responseBody)
  if (!read.ok || !isRecordLike(read.output)) return null
  const schema = inferSchema(read.output)
  if (!schema) return null
  const keepsList = declared.listPath && schema.properties?.[declared.listPath]?.type === 'array'
  return {
    kind: 'structured',
    schema,
    ...(keepsList ? { listPath: declared.listPath, lift: declared.lift } : {}),
  }
}

function specInputType(type: string | undefined): SpecInput['type'] {
  const canonical = canonicalInputFormatFieldType(type)
  if (canonical === 'file[]') return 'files'
  return canonical ?? 'string'
}

function inputsFromStart(inputFormat: unknown): SpecInput[] | null {
  const fields = normalizeInputFormatValue(inputFormat).filter((field) => field.name?.trim())
  if (fields.length === 0) return null
  const inputs: SpecInput[] = []
  for (const field of fields) {
    const key = field.name?.trim() ?? ''
    if (!IDENTIFIER.test(key)) return null
    inputs.push({
      key,
      label: key,
      type: specInputType(field.type),
      required: false,
      ...(field.description?.trim() ? { description: field.description.trim() } : {}),
    })
  }
  return inputs
}

/**
 * Replaces the model's guesses with what the agent's saved runs prove: tested inputs become the
 * examples, a saved output the declared schema rejects becomes the schema, and each sub-workflow
 * takes its Start fields and saved output. A change that breaks the spec's rules is not applied.
 */
function applySavedRuns(
  draft: AgentSpec,
  evidence: SavedRunEvidence
): { spec: AgentSpec; fromSavedRuns: string[] } {
  let spec = draft
  const fromSavedRuns: string[] = []
  const attempt = (field: string, next: AgentSpec) => {
    const parsed = agentSpecSchema.safeParse(next)
    if (!parsed.success) return
    spec = parsed.data
    fromSavedRuns.push(field)
  }

  const inputKeys = new Set(spec.inputs.map((input) => input.key))
  const examples = evidence.testInputs
    .map((test) => ({
      input: Object.fromEntries(Object.entries(test.input).filter(([key]) => inputKeys.has(key))),
      expectation: test.expectation,
    }))
    .filter((example) => Object.keys(example.input).length > 0)
    .slice(0, MAX_EXAMPLES)
  if (examples.length > 0) attempt('examples', { ...spec, examples })

  const mainOutput = outputFromRun(spec.output, evidence.mainResponseBody)
  if (mainOutput) attempt('output', { ...spec, output: mainOutput })

  const subs = spec.workflows.filter((entry) => entry.role === 'sub')
  subs.forEach((entry, index) => {
    const saved = evidence.subs[index]
    if (!saved) return
    const inputs = inputsFromStart(saved.inputFormat)
    if (inputs) {
      attempt(`workflows.${entry.id}.inputs`, {
        ...spec,
        workflows: spec.workflows.map((item) =>
          item.id === entry.id ? { ...item, inputs } : item
        ),
      })
    }
    const current = spec.workflows.find((item) => item.id === entry.id)
    const output = outputFromRun(current?.output, saved.responseBody)
    if (output) {
      attempt(`workflows.${entry.id}.output`, {
        ...spec,
        workflows: spec.workflows.map((item) =>
          item.id === entry.id ? { ...item, output } : item
        ),
      })
    }
  })
  return { spec, fromSavedRuns }
}

/** Splits the agent's workflows into those to gather into its folder and those the user placed. */
async function planFolderMoves(
  workspaceId: string,
  workflowIds: string[],
  folderId: string | null
) {
  if (workflowIds.length === 0) return { toMove: [], leftInUserFolder: [] }
  const rows = await db
    .select({ id: workflow.id, folderId: workflow.folderId })
    .from(workflow)
    .where(and(eq(workflow.workspaceId, workspaceId), inArray(workflow.id, workflowIds)))
  const placedIds = rows.flatMap((row) =>
    row.folderId && row.folderId !== folderId ? [row.folderId] : []
  )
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
  const toMove: string[] = []
  const leftInUserFolder: string[] = []
  for (const row of rows) {
    if (folderId && row.folderId === folderId) continue
    if (row.folderId && liveFolders.has(row.folderId)) leftInUserFolder.push(row.id)
    else toMove.push(row.id)
  }
  return { toMove, leftInUserFolder }
}

async function flagForReview(row: AgentRow, dryRun: boolean) {
  if (dryRun) return
  await db
    .update(agentBuilder)
    .set({ staleFromStep: 'prd' })
    .where(and(eq(agentBuilder.id, row.id), isNull(agentBuilder.spec)))
}

/**
 * Writes a spec for one agent built before specs existed, from its PRD file and its saved runs,
 * without recompiling anything: the spec maps onto the agent's existing workflows, those are
 * gathered into the agent folder, and the saved UI becomes version 1. The PRD file is left as
 * written; the first spec edit re-renders it.
 *
 * A PRD that is gone or unusable, a spec that fails validation twice, or a spec whose
 * sub-workflows do not match the built ones marks the PRD step stale, so the builder reopens
 * the agent there for the user to regenerate. A dry run reads and extracts but writes nothing.
 */
export async function backfillAgentSpec(
  row: AgentRow,
  options: { dryRun: boolean }
): Promise<SpecBackfillOutcome> {
  const target = { agentId: row.id, workspaceId: row.workspaceId, agentName: row.agentName }
  const review = async (
    reason: Extract<SpecBackfillOutcome, { status: 'needs_review' }>['reason'],
    issues: string[]
  ): Promise<SpecBackfillOutcome> => {
    await flagForReview(row, options.dryRun)
    return { ...target, status: 'needs_review', reason, issues }
  }

  try {
    const prd = await readWorkspaceTextFile(row.workspaceId, row.prdPath)
    if (prd === null) return await review('prd_missing', [`No file at ${row.prdPath}`])
    if (!prd.trim()) return await review('prd_empty', [`${row.prdPath} is empty`])

    const evidence = await gatherEvidence(row)
    let draft: AgentSpec
    try {
      draft = await extractAgentSpec({
        agentName: row.agentName,
        goals: row.goals,
        conversation: [{ role: 'user', content: evidenceMessage(prd, evidence) }],
      })
    } catch (error) {
      if (error instanceof AgentSpecExtractionError) {
        return await review('invalid_spec', error.issues)
      }
      throw error
    }
    const { spec, fromSavedRuns } = applySavedRuns(draft, evidence)

    const main = spec.workflows.find((entry) => entry.role === 'main')
    const specSubs = spec.workflows.filter((entry) => entry.role === 'sub')
    const workflows: Record<string, string> = {}
    if (evidence.mainWorkflowId && main) {
      if (specSubs.length !== evidence.subs.length) {
        return await review('workflow_mismatch', [
          `The spec declares ${specSubs.length} sub-workflow(s); the agent runs ${evidence.subs.length}`,
        ])
      }
      workflows[main.id] = evidence.mainWorkflowId
      specSubs.forEach((entry, index) => {
        workflows[entry.id] = evidence.subs[index].id
      })
    }
    const workflowIds = Object.values(workflows)
    const built = workflowIds.length > 0

    if (options.dryRun) {
      const plan = await planFolderMoves(row.workspaceId, workflowIds, row.workflowFolderId)
      return {
        ...target,
        status: 'backfilled',
        specClass: spec.class,
        revision: row.specRevision + 1,
        workflows,
        folderId: row.workflowFolderId,
        moved: plan.toMove,
        leftInUserFolder: plan.leftInUserFolder,
        uiVersionSeeded: Boolean(row.uiResult),
        fromSavedRuns,
      }
    }

    const folderId = built
      ? (await ensureAgentFolder({ ...target, userId: row.userId })).folderId
      : null
    const plan = await planFolderMoves(row.workspaceId, workflowIds, folderId)

    const outcome = await db.transaction(async (tx) => {
      const [locked] = await tx
        .select({
          spec: agentBuilder.spec,
          specRevision: agentBuilder.specRevision,
          staleFromStep: agentBuilder.staleFromStep,
          uiResult: agentBuilder.uiResult,
        })
        .from(agentBuilder)
        .where(and(eq(agentBuilder.id, row.id), isNull(agentBuilder.deletedAt)))
        .for('update')
        .limit(1)
      if (!locked || locked.spec !== null || locked.specRevision !== row.specRevision) return null

      const revision = locked.specRevision + 1
      const [existingVersion] = await tx
        .select({ id: agentBuilderUiVersion.id })
        .from(agentBuilderUiVersion)
        .where(eq(agentBuilderUiVersion.agentId, row.id))
        .limit(1)
      const seedUi = Boolean(locked.uiResult) && !existingVersion
      if (locked.uiResult && seedUi) {
        await tx.insert(agentBuilderUiVersion).values({
          id: generateId(),
          agentId: row.id,
          version: 1,
          spec: locked.uiResult.spec,
          theme: locked.uiResult.theme ?? null,
          slots: locked.uiResult.slots ?? null,
          specRevision: revision,
          layout: spec.ui.result,
          tier: LEGACY_UI_TIER,
          request: null,
          reply: 'The screen built before this agent had a spec.',
          createdBy: row.userId,
        })
      }

      await tx
        .update(agentBuilder)
        .set({
          spec,
          specRevision: revision,
          ...(built ? { specWorkflowIds: workflows, compiledSpecRevision: revision } : {}),
          ...(built && folderId ? { workflowFolderId: folderId } : {}),
          ...(locked.staleFromStep === 'prd'
            ? { staleFromStep: built ? ('tools' as const) : null }
            : {}),
          ...(locked.uiResult && seedUi
            ? { uiResult: { ...locked.uiResult, version: 1, specRevision: revision } }
            : {}),
        })
        .where(eq(agentBuilder.id, row.id))

      if (folderId && plan.toMove.length > 0) {
        await tx
          .update(workflow)
          .set({ folderId, updatedAt: new Date() })
          .where(
            and(
              eq(workflow.workspaceId, row.workspaceId),
              inArray(workflow.id, plan.toMove),
              isNull(workflow.archivedAt)
            )
          )
      }
      return { revision, seedUi }
    })
    if (!outcome) return { ...target, status: 'skipped', reason: 'changed_during_backfill' }

    logger.info('Backfilled agent spec', {
      agentId: row.id,
      workspaceId: row.workspaceId,
      revision: outcome.revision,
      moved: plan.toMove.length,
    })
    return {
      ...target,
      status: 'backfilled',
      specClass: spec.class,
      revision: outcome.revision,
      workflows,
      folderId,
      moved: plan.toMove,
      leftInUserFolder: plan.leftInUserFolder,
      uiVersionSeeded: outcome.seedUi,
      fromSavedRuns,
    }
  } catch (error) {
    logger.error('Agent spec backfill failed', {
      agentId: row.id,
      workspaceId: row.workspaceId,
      error: getErrorMessage(error),
    })
    return { ...target, status: 'failed', error: getErrorMessage(error) }
  }
}
