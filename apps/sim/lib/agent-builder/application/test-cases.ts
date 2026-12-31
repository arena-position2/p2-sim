import { resolvePrincipalSubjectUserId } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, user } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import { and, eq, isNull } from 'drizzle-orm'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import {
  agentNotFound,
  readStoredSpec,
  saveAgentSpecInTransaction,
} from '@/lib/agent-builder/application/spec'
import { repairFailedTests } from '@/lib/agent-builder/application/test-repair'
import { SCHEDULE_ON_MESSAGE } from '@/lib/agent-builder/build-status'
import { failedLinkedDeploy, isSuccessfulDeploy } from '@/lib/agent-builder/deploy-success'
import { runLaterStages } from '@/lib/agent-builder/later-stages'
import { withSelectedOutputs } from '@/lib/agent-builder/response-mapping'
import { type AgentSpec, agentSpecSchema, stageWorkflowId } from '@/lib/agent-builder/spec'
import { type AgentBuilderStaleStep, staleStepNumber } from '@/lib/agent-builder/stale-step'
import {
  buildStartExecuteBody,
  describeStartFields,
  loadStartInputFormat,
} from '@/lib/agent-builder/start-execute-input'
import {
  asExecuteBody,
  generateLegacyTestCases,
  withGeneratedExamples,
} from '@/lib/agent-builder/test-case-generation'
import {
  checkExampleLinks,
  executeTestCase,
  heldCase,
  openTestRun,
  regradeSavedCase,
  runSpecExample,
  type StoredTestCase,
  type StoredTestCasesResult,
  type TestLinkIssue,
  type TestRun,
  type TestRunTarget,
  writeTestCasesResult,
} from '@/lib/agent-builder/test-case-run'
import {
  failedLaterStages,
  repairableTestFailures,
  type TestRepairRecord,
  testsBlockUi,
  unexpectedTestFailures,
  unjudgedTestCases,
  waitingLaterStages,
  waitingTestCases,
} from '@/lib/agent-builder/test-gate'
import {
  confirmedRealValueKeys,
  exampleRealValueIssues,
  MAX_TEST_FILE_BYTES,
  normalizeExampleInput,
  readTestFileReferences,
  realValueInputs,
  sourceEntryError,
  sourceFieldKeys,
} from '@/lib/agent-builder/test-inputs'
import { checkTestLink } from '@/lib/agent-builder/test-link-check.server'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFile,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'

const logger = createLogger('AgentBuilderTestCases')

const MAX_PRD_BYTES = 2 * 1024 * 1024
/** One live execute per PRD operation, plus an invalid input, without unbounded API calls. */
const MAX_TEST_CASES = 6

interface AgentTargetInput {
  workspaceId: string
  agentId: string
  confirmStageIds?: string[]
  stageInputs?: Record<string, Record<string, unknown>>
}

interface UpdateAgentTestCaseInput extends AgentTargetInput {
  exampleIndex: number
  input: Record<string, unknown>
  expectation: string
  /** The spec revision the caller read. The edit is refused when the spec has moved on. */
  expectedRevision: number
}

export interface UpdateAgentTestCaseResult {
  result: StoredTestCasesResult | null
  revision: number
  /** Links that did not answer. When non-empty nothing was saved or run. */
  linkIssues: TestLinkIssue[]
}

interface SuiteExtras {
  laterStages?: StoredTestCasesResult['laterStages']
  stageInputs?: StoredTestCasesResult['stageInputs']
  confirmedStageIds?: string[]
}

const agentScope = (input: AgentTargetInput) =>
  and(
    eq(agentBuilder.id, input.agentId),
    eq(agentBuilder.workspaceId, input.workspaceId),
    isNull(agentBuilder.deletedAt)
  )

function requireUserId(principal: Parameters<typeof resolvePrincipalSubjectUserId>[0]): string {
  const userId = resolvePrincipalSubjectUserId(principal)
  if (!userId) throw new OrchestrationError('forbidden', 'A signed-in user must run the tests')
  return userId
}

async function readAgentRow(target: AgentTargetInput) {
  const [row] = await db
    .select({
      agentName: agentBuilder.agentName,
      goals: agentBuilder.goals,
      prdPath: agentBuilder.prdPath,
      workflowId: agentBuilder.workflowId,
      deployResult: agentBuilder.deployResult,
      uiResult: agentBuilder.uiResult,
      spec: agentBuilder.spec,
      specRevision: agentBuilder.specRevision,
      specWorkflowIds: agentBuilder.specWorkflowIds,
      staleFromStep: agentBuilder.staleFromStep,
      testCasesResult: agentBuilder.testCasesResult,
      scheduleEnabled: agentBuilder.scheduleEnabled,
    })
    .from(agentBuilder)
    .where(agentScope(target))
    .limit(1)
  if (!row) throw agentNotFound()
  return row
}

/** A test run checks the deployed workflow, so it is meaningless while that workflow is out of date. */
function isBeforeTests(step: AgentBuilderStaleStep | null): boolean {
  return step !== null && staleStepNumber(step) < staleStepNumber('test')
}

function suiteStillOpen(
  testCases: readonly StoredTestCase[],
  judged: boolean,
  laterStages?: StoredTestCasesResult['laterStages'],
  spec?: AgentSpec | null
): boolean {
  if (spec?.class === 'records') return false
  if (waitingTestCases(testCases).length > 0) return true
  if (unjudgedTestCases(testCases).length > 0) return true
  if (unexpectedTestFailures(testCases, judged).length > 0) return true
  if (spec?.class === 'multi-step') {
    if (!laterStages) return true
    return waitingLaterStages(laterStages).length > 0 || failedLaterStages(laterStages).length > 0
  }
  return false
}

function staleStepAfterTestRun(
  current: AgentBuilderStaleStep | null,
  hadUi: boolean,
  open: boolean,
  keepUi: boolean
): AgentBuilderStaleStep | null {
  if (isBeforeTests(current)) return current
  if (open) return 'test'
  if (keepUi) return current === 'ui' ? 'ui' : null
  return hadUi || current === 'ui' ? 'ui' : null
}

/** A single-case re-run leaves a later UI in place unless repair changed the workflow. */
function staleStepAfterCaseEdit(
  current: AgentBuilderStaleStep | null,
  open: boolean
): AgentBuilderStaleStep | null {
  if (isBeforeTests(current)) return current
  if (open) return 'test'
  return current === 'test' ? null : current
}

function requireSuccessfulDeploy(
  deployResult: {
    error?: string | null
    executeStatus?: number | null
    linkedWorkflows?: Array<{
      workflowName?: string | null
      error?: string | null
      curlCommand?: string | null
    }> | null
  } | null
) {
  if (!isSuccessfulDeploy(deployResult)) {
    throw new OrchestrationError(
      'validation',
      'Create and deploy a workflow before generating test cases.'
    )
  }
  const linked = failedLinkedDeploy(deployResult)
  if (linked) {
    throw new OrchestrationError(
      'validation',
      `The workflow "${linked.workflowName}" failed to deploy. ${linked.reason}`
    )
  }
}

async function runTarget(
  row: Awaited<ReturnType<typeof readAgentRow>>,
  workspaceId: string,
  userId: string
): Promise<TestRunTarget> {
  if (!row.workflowId) {
    throw new OrchestrationError('validation', 'Workflow has not been created for this agent yet')
  }
  if (row.scheduleEnabled) {
    throw new OrchestrationError('conflict', SCHEDULE_ON_MESSAGE)
  }
  const [actor] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)
  return {
    workspaceId,
    userId,
    userEmail: actor?.email ?? '',
    agentName: row.agentName,
    workflowId: row.workflowId,
    curlCommand: row.deployResult?.curlCommand ?? '',
  }
}

function mergeStageInputs(
  previous: Record<string, Record<string, unknown>> | undefined,
  next: Record<string, Record<string, unknown>> | undefined
): Record<string, Record<string, unknown>> {
  return { ...(previous ?? {}), ...(next ?? {}) }
}

function mergeConfirmedStageIds(
  previous: readonly string[] | undefined,
  next: readonly string[] | undefined
): string[] {
  return [...new Set([...(previous ?? []), ...(next ?? [])])]
}

async function runSpecSuite(
  run: TestRun,
  spec: AgentSpec,
  previous: Map<number | undefined, StoredTestCase>,
  authored: number
): Promise<StoredTestCase[]> {
  const testCases: StoredTestCase[] = []
  const runnable = spec.examples.slice(0, MAX_TEST_CASES)
  for (const [index, example] of runnable.entries()) {
    const saved = previous.get(index)
    const generated = index >= authored || saved?.source === 'generated'
    const label = {
      index: index + 1,
      title: `Example ${index + 1}`,
      description: example.expectation,
      source: generated ? ('generated' as const) : ('example' as const),
    }
    if (saved?.status === 'ran' && saved.verdict === 'not-judged') {
      testCases.push(await regradeSavedCase(saved, spec, example))
      continue
    }
    testCases.push(await runSpecExample(run, spec, index, label))
  }
  return testCases
}

function failedRepair(error: unknown, leftoverFailures: number): TestRepairRecord {
  return {
    attempted: true,
    skippedReason: null,
    editCount: 0,
    runCount: 0,
    abortedReason: getErrorMessage(error, 'Repair failed'),
    redeployed: false,
    leftoverFailures,
  }
}

async function persistSuite(
  target: AgentTargetInput,
  run: TestRun,
  spec: AgentSpec | null,
  testCases: StoredTestCase[],
  extras: SuiteExtras,
  repair: TestRepairRecord | undefined,
  options: {
    keepUiWhenPassing: boolean
    clearUiOnRedeploy: boolean
    caseEdit: boolean
    updateUi?: boolean
  }
): Promise<StoredTestCasesResult> {
  const result = await writeTestCasesResult(run, testCases, repair, extras)
  await db.transaction(async (tx) => {
    const [locked] = await tx
      .select({
        staleFromStep: agentBuilder.staleFromStep,
        uiResult: agentBuilder.uiResult,
        spec: agentBuilder.spec,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .for('update')
      .limit(1)
    if (!locked) throw agentNotFound()
    const storedSpec = spec ?? readStoredSpec(target.agentId, locked.spec)
    const hadUi = Boolean(locked.uiResult)
    const open = suiteStillOpen(testCases, storedSpec !== null, extras.laterStages, storedSpec)
    const passing = !testsBlockUi({
      spec: storedSpec,
      staleFromStep: null,
      testCasesResult: result,
    })
    const keepUi = options.keepUiWhenPassing && hadUi && passing && !repair?.redeployed
    const clearUi =
      options.updateUi !== false &&
      ((options.clearUiOnRedeploy && Boolean(repair?.redeployed)) ||
        (options.keepUiWhenPassing && hadUi && !passing))
    await tx
      .update(agentBuilder)
      .set({
        testCasesResult: result,
        staleFromStep: options.caseEdit
          ? staleStepAfterCaseEdit(locked.staleFromStep ?? null, open)
          : staleStepAfterTestRun(locked.staleFromStep ?? null, hadUi, open, keepUi),
        ...(clearUi ? { uiResult: null } : {}),
      })
      .where(agentScope(target))
  })
  return result
}

async function repairSuite(params: {
  workspaceId: string
  agentId: string
  userId: string
  spec: AgentSpec | null
  testCases: StoredTestCase[]
  laterStages?: StoredTestCasesResult['laterStages']
  editedCase?: StoredTestCase
}): Promise<TestRepairRecord | undefined> {
  const judged = params.spec !== null
  const caseFailures = params.editedCase
    ? repairableTestFailures([params.editedCase], judged)
    : repairableTestFailures(params.testCases, judged)
  const stageFailures = failedLaterStages(params.laterStages)
  if (params.editedCase && caseFailures.length === 0 && stageFailures.length === 0) {
    return undefined
  }
  if (!params.editedCase && caseFailures.length === 0 && stageFailures.length === 0) {
    return undefined
  }
  if (params.editedCase && caseFailures.length === 0) {
    const firstStageOpen = suiteStillOpen(params.testCases, judged, undefined, null)
    if (firstStageOpen) return undefined
  }
  const specWorkflowId =
    caseFailures.length === 0 && stageFailures[0]
      ? stageWorkflowId(stageFailures[0].stageId)
      : undefined
  try {
    const repair = await repairFailedTests({
      workspaceId: params.workspaceId,
      agentId: params.agentId,
      userId: params.userId,
      spec: params.spec,
      testCases: params.editedCase ? [params.editedCase] : params.testCases,
      laterStages: params.laterStages,
      specWorkflowId,
    })
    return {
      ...repair,
      leftoverFailures:
        unexpectedTestFailures(params.testCases, judged).length +
        failedLaterStages(params.laterStages).length,
    }
  } catch (error) {
    logger.warn('Test repair failed after the suite was saved', {
      agentId: params.agentId,
      workspaceId: params.workspaceId,
      error: getErrorMessage(error),
    })
    return failedRepair(
      error,
      unexpectedTestFailures(params.testCases, judged).length +
        failedLaterStages(params.laterStages).length
    )
  }
}

async function maybeLaterStages(params: {
  spec: AgentSpec | null
  run: TestRun
  row: Awaited<ReturnType<typeof readAgentRow>>
  testCases: StoredTestCase[]
  stageInputs?: Record<string, Record<string, unknown>>
  confirmedStageIds?: string[]
}): Promise<SuiteExtras> {
  if (params.spec?.class !== 'multi-step') return {}
  const judged = true
  if (suiteStillOpen(params.testCases, judged, undefined, null)) {
    return {
      stageInputs: params.stageInputs,
      confirmedStageIds: params.confirmedStageIds,
    }
  }
  return runLaterStages({
    run: params.run,
    spec: params.spec,
    firstStageCases: params.testCases,
    specWorkflowIds: params.row.specWorkflowIds ?? null,
    linkedWorkflows: params.row.deployResult?.linkedWorkflows ?? [],
    stageInputs: params.stageInputs,
    confirmedStageIds: params.confirmedStageIds,
  })
}

async function loadPrdContent(workspaceId: string, prdPath: string | null): Promise<string> {
  if (!prdPath) return ''
  try {
    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop()
    if (!fileName) return ''
    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })
    if (!fileRecord) return ''
    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })
    return buffer.toString('utf-8')
  } catch {
    return ''
  }
}

/** The agent's last test run. */
export const readAgentTestCases = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.readTestCases,
  resolveContext: ({ input }: { input: AgentTargetInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context }): Promise<{ result: StoredTestCasesResult | null }> {
    const row = await readAgentRow({ workspaceId: context.workspaceId, agentId: input.agentId })
    return { result: row.testCasesResult ?? null }
  },
})

/**
 * Runs the agent's examples against its deployed workflow, after topping them up with generated
 * ones that are saved into the spec so the user can edit them. An example that needs a real link
 * or file, or whose link does not answer, waits for the user instead of running. An agent built
 * before the spec existed runs generated cases from its PRD, which nothing judges.
 */
export const runAgentTestCases = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.runTestCases,
  resolveContext: ({ input }: { input: AgentTargetInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<StoredTestCasesResult> {
    const userId = requireUserId(principal)
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const row = await readAgentRow(target)
    if (isBeforeTests(row.staleFromStep ?? null)) {
      throw new OrchestrationError('validation', 'Update the workflow before running tests.')
    }
    requireSuccessfulDeploy(row.deployResult ?? null)
    const run = await openTestRun(await runTarget(row, context.workspaceId, userId))

    let spec = readStoredSpec(input.agentId, row.spec)
    let testCases: StoredTestCase[]
    const authored = spec?.examples.length ?? 0
    if (spec) {
      if (authored < MAX_TEST_CASES) {
        const generated = await withGeneratedExamples(spec, MAX_TEST_CASES - authored)
        if (generated.added > 0) {
          const nextSpec = generated.spec
          const saved = await db.transaction((tx) =>
            saveAgentSpecInTransaction(tx, {
              ...target,
              userId,
              spec: nextSpec,
              expectedRevision: row.specRevision,
              source: 'test-cases',
            })
          )
          spec = saved.spec
        }
      }
      const previous = new Map(
        (row.testCasesResult?.testCases ?? []).map((tc) => [tc.exampleIndex, tc])
      )
      testCases = await runSpecSuite(run, spec, previous, authored)
    } else {
      const inputFormat = await loadStartInputFormat(run.target.workflowId)
      const executeBodyExample = withSelectedOutputs(
        buildStartExecuteBody(inputFormat, `Initial test run for ${row.agentName}: ${row.goals}`),
        run.selectedOutputs
      )
      const cases = await generateLegacyTestCases({
        agentName: row.agentName,
        goals: row.goals,
        prdContent: await loadPrdContent(context.workspaceId, row.prdPath ?? null),
        curlCommand: run.target.curlCommand,
        executeBodyExample,
        fieldList: describeStartFields(inputFormat),
        maxCases: MAX_TEST_CASES,
      })
      testCases = []
      for (const [index, sample] of cases.entries()) {
        const executeInput = asExecuteBody(sample.input, executeBodyExample)
        const inner = isRecordLike(executeInput.input) ? { ...executeInput.input } : null
        const sources = inner ? sourceFieldKeys(Object.keys(inner), row.goals) : []
        if (inner && sources.length > 0) {
          for (const key of sources) inner[key] = ''
          testCases.push(
            heldCase(
              {
                index: index + 1,
                title: sample.title,
                description: sample.description,
                exampleIndex: index,
                source: 'generated',
              },
              inner,
              sources,
              'Paste the article text or a link. Provide one of them.'
            )
          )
          continue
        }
        testCases.push(
          await executeTestCase(
            run,
            { index: index + 1, title: sample.title, description: sample.description },
            { executeInput }
          )
        )
      }
    }

    const stageInputs = mergeStageInputs(row.testCasesResult?.stageInputs, input.stageInputs)
    const confirmedStageIds = mergeConfirmedStageIds(
      row.testCasesResult?.confirmedStageIds,
      input.confirmStageIds
    )

    await persistSuite(target, run, spec, testCases, {}, undefined, {
      keepUiWhenPassing: true,
      clearUiOnRedeploy: false,
      caseEdit: false,
      updateUi: false,
    })

    let extras = await maybeLaterStages({
      spec,
      run,
      row,
      testCases,
      stageInputs,
      confirmedStageIds,
    })
    await persistSuite(target, run, spec, testCases, extras, undefined, {
      keepUiWhenPassing: true,
      clearUiOnRedeploy: false,
      caseEdit: false,
      updateUi: false,
    })

    let repair = await repairSuite({
      workspaceId: context.workspaceId,
      agentId: input.agentId,
      userId,
      spec,
      testCases,
      laterStages: extras.laterStages,
    })

    if (repair?.redeployed) {
      if (spec) {
        const previous = new Map(testCases.map((tc) => [tc.exampleIndex, tc] as const))
        testCases = await runSpecSuite(run, spec, previous, authored)
      } else {
        const rerun: StoredTestCase[] = []
        for (const current of testCases) {
          if (current.status === 'needs-input') {
            rerun.push(current)
            continue
          }
          let executeInput: Record<string, unknown> = {}
          try {
            const parsed: unknown = JSON.parse(current.inputPayload)
            if (isRecordLike(parsed)) executeInput = parsed
          } catch {}
          rerun.push(
            await executeTestCase(
              run,
              {
                index: current.index,
                title: current.title,
                description: current.description,
                exampleIndex: current.exampleIndex,
                source: current.source,
              },
              { executeInput }
            )
          )
        }
        testCases = rerun
      }
      extras = await maybeLaterStages({
        spec,
        run,
        row: await readAgentRow(target),
        testCases,
        stageInputs,
        confirmedStageIds,
      })
      repair = {
        ...repair,
        leftoverFailures:
          unexpectedTestFailures(testCases, spec !== null).length +
          failedLaterStages(extras.laterStages).length,
      }
    } else if (repair) {
      repair = {
        ...repair,
        leftoverFailures:
          unexpectedTestFailures(testCases, spec !== null).length +
          failedLaterStages(extras.laterStages).length,
      }
    }

    const result = await persistSuite(target, run, spec, testCases, extras, repair, {
      keepUiWhenPassing: true,
      clearUiOnRedeploy: true,
      caseEdit: false,
    })

    logger.info('Ran agent builder test cases', {
      agentId: input.agentId,
      workspaceId: context.workspaceId,
      count: testCases.length,
      waiting: testCases.filter((tc) => tc.status === 'needs-input').length,
      failedExamples: unexpectedTestFailures(testCases, spec !== null).length,
      repaired: repair?.attempted ?? false,
    })
    return result
  },
})

function firstIssue(error: { issues: Array<{ path: PropertyKey[]; message: string }> }): string {
  const issue = error.issues[0]
  if (!issue) return 'The test case is invalid'
  const path = issue.path.map(String).join('.')
  return path ? `${path}: ${issue.message}` : issue.message
}

/** Every file the example passes must be a workspace file no larger than the inline limit. */
async function checkExampleFiles(
  spec: AgentSpec,
  workspaceId: string,
  input: Record<string, unknown>
): Promise<void> {
  for (const field of realValueInputs(spec)) {
    if (field.kind !== 'files') continue
    const value = input[field.key]
    if (value === null || value === undefined) continue
    const references = readTestFileReferences(value)
    if (!references) {
      throw new OrchestrationError('validation', `${field.label}: choose one to five files`)
    }
    for (const reference of references) {
      const record = await getWorkspaceFile(workspaceId, reference.fileId)
      if (!record) {
        throw new OrchestrationError('validation', `"${reference.name}" is not in workspace Files`)
      }
      if (record.size > MAX_TEST_FILE_BYTES) {
        throw new OrchestrationError(
          'payload_too_large',
          `"${reference.name}" is larger than 10 MB, the limit for a test file`
        )
      }
    }
  }
}

/**
 * Runs one case of an agent built before the spec existed, after the user supplies the text or
 * link the generator is not allowed to invent. A bad pair or a dead link is returned and nothing
 * is saved.
 */
async function runLegacyTestCase(params: {
  input: UpdateAgentTestCaseInput
  workspaceId: string
  userId: string
  row: Awaited<ReturnType<typeof readAgentRow>>
}): Promise<UpdateAgentTestCaseResult> {
  const { input, row, userId, workspaceId } = params
  requireSuccessfulDeploy(row.deployResult ?? null)
  const existing = row.testCasesResult?.testCases ?? []
  const current = existing.find((testCase) => testCase.exampleIndex === input.exampleIndex)
  if (!current) throw new OrchestrationError('not_found', 'Test case not found')

  const fields: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input.input)) {
    fields[key] = typeof value === 'string' ? value.trim() : value
  }
  const sources =
    current.missingInputs && current.missingInputs.length > 0
      ? current.missingInputs
      : sourceFieldKeys(Object.keys(fields), row.goals)
  const entryError = sourceEntryError(fields, sources)
  if (entryError) {
    return {
      result: row.testCasesResult ?? null,
      revision: row.specRevision,
      linkIssues: [entryError],
    }
  }
  for (const key of sources) {
    const value = fields[key]
    if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) continue
    const check = await checkTestLink(value)
    if (!check.ok) {
      return {
        result: row.testCasesResult ?? null,
        revision: row.specRevision,
        linkIssues: [{ field: key, message: check.message }],
      }
    }
  }

  const run = await openTestRun(await runTarget(row, workspaceId, userId))
  const ran = await executeTestCase(
    run,
    {
      index: current.index,
      title: current.title,
      description: input.expectation,
      exampleIndex: input.exampleIndex,
      source: current.source ?? 'generated',
    },
    { executeInput: { input: fields } }
  )
  const target = { workspaceId, agentId: input.agentId }
  const merged = await db.transaction(async (tx) => {
    const [locked] = await tx
      .select({
        testCasesResult: agentBuilder.testCasesResult,
        staleFromStep: agentBuilder.staleFromStep,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .for('update')
      .limit(1)
    if (!locked) throw agentNotFound()
    const cases = locked.testCasesResult?.testCases ?? []
    const at = cases.findIndex((testCase) => testCase.exampleIndex === input.exampleIndex)
    const testCases =
      at >= 0 ? cases.map((testCase, index) => (index === at ? ran : testCase)) : [...cases, ran]
    return { locked, testCases }
  })

  await persistSuite(target, run, null, merged.testCases, {}, undefined, {
    keepUiWhenPassing: false,
    clearUiOnRedeploy: false,
    caseEdit: true,
    updateUi: false,
  })

  let testCases = merged.testCases
  let repair = await repairSuite({
    workspaceId,
    agentId: input.agentId,
    userId,
    spec: null,
    testCases,
    editedCase: ran,
  })
  if (repair?.redeployed) {
    const rerun: StoredTestCase[] = []
    for (const current of testCases) {
      if (current.status === 'needs-input') {
        rerun.push(current)
        continue
      }
      let executeInput: Record<string, unknown> = {}
      try {
        const parsed: unknown = JSON.parse(current.inputPayload)
        if (isRecordLike(parsed)) executeInput = parsed
      } catch {}
      rerun.push(
        await executeTestCase(
          run,
          {
            index: current.index,
            title: current.title,
            description: current.description,
            exampleIndex: current.exampleIndex,
            source: current.source,
          },
          { executeInput }
        )
      )
    }
    testCases = rerun
    repair = {
      ...repair,
      leftoverFailures: unexpectedTestFailures(testCases, false).length,
    }
  }
  const next = await persistSuite(target, run, null, testCases, {}, repair, {
    keepUiWhenPassing: false,
    clearUiOnRedeploy: true,
    caseEdit: true,
  })
  return { result: next, revision: row.specRevision, linkIssues: [] }
}

/**
 * Replaces one example's input and expectation, then re-runs only that case. Links are requested
 * first, outside the agent row lock, and a link that does not answer stops the edit before
 * anything is saved. The UI result is left alone: the input and output contract did not change.
 */
export const updateAgentTestCase = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.updateTestCase,
  resolveContext: ({ input }: { input: UpdateAgentTestCaseInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal }): Promise<UpdateAgentTestCaseResult> {
    const userId = requireUserId(principal)
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const row = await readAgentRow(target)
    const spec = readStoredSpec(input.agentId, row.spec)
    if (!spec) {
      if (row.specRevision !== input.expectedRevision) {
        throw new OrchestrationError(
          'conflict',
          'The spec changed since you opened the tests. Reload them and edit again.'
        )
      }
      return runLegacyTestCase({
        input,
        workspaceId: context.workspaceId,
        userId,
        row,
      })
    }
    if (row.specRevision !== input.expectedRevision) {
      throw new OrchestrationError(
        'conflict',
        'The spec changed since you opened the tests. Reload them and edit again.'
      )
    }
    if (input.exampleIndex >= spec.examples.length) {
      throw new OrchestrationError('not_found', 'Test case not found')
    }
    requireSuccessfulDeploy(row.deployResult ?? null)

    const normalized = normalizeExampleInput(spec, input.input)
    const pairIssues = exampleRealValueIssues(spec, normalized)
    if (pairIssues.length > 0) {
      throw new OrchestrationError('validation', pairIssues[0] ?? 'Example inputs are incomplete')
    }
    const confirmedInputs = confirmedRealValueKeys(spec, normalized)
    const examples = spec.examples.map((example, index) =>
      index === input.exampleIndex
        ? {
            input: normalized,
            expectation: input.expectation,
            ...(confirmedInputs.length > 0 ? { confirmedInputs } : {}),
          }
        : example
    )
    const parsed = agentSpecSchema.safeParse({ ...spec, examples })
    if (!parsed.success) throw new OrchestrationError('validation', firstIssue(parsed.error))
    const nextSpec = parsed.data
    const example = nextSpec.examples[input.exampleIndex]

    await checkExampleFiles(nextSpec, context.workspaceId, example.input)
    const linkIssues = await checkExampleLinks(nextSpec, example.input)
    if (linkIssues.length > 0) {
      return {
        result: row.testCasesResult ?? null,
        revision: row.specRevision,
        linkIssues,
      }
    }

    const run = await openTestRun(await runTarget(row, context.workspaceId, userId))
    const saved = await db.transaction((tx) =>
      saveAgentSpecInTransaction(tx, {
        ...target,
        userId,
        spec: nextSpec,
        expectedRevision: input.expectedRevision,
        source: 'test-cases',
      })
    )

    const existing = row.testCasesResult?.testCases ?? []
    const position = existing.findIndex((tc) => tc.exampleIndex === input.exampleIndex)
    const ran = await runSpecExample(run, saved.spec, input.exampleIndex, {
      index: position >= 0 ? existing[position].index : existing.length + 1,
      title: `Example ${input.exampleIndex + 1}`,
      description: example.expectation,
      source: 'example',
      linksChecked: true,
    })

    const merged = await db.transaction(async (tx) => {
      const [locked] = await tx
        .select({
          testCasesResult: agentBuilder.testCasesResult,
          staleFromStep: agentBuilder.staleFromStep,
        })
        .from(agentBuilder)
        .where(agentScope(target))
        .for('update')
        .limit(1)
      if (!locked) throw agentNotFound()
      const current = locked.testCasesResult?.testCases ?? []
      const at = current.findIndex((tc) => tc.exampleIndex === input.exampleIndex)
      const testCases =
        at >= 0 ? current.map((tc, index) => (index === at ? ran : tc)) : [...current, ran]
      return { locked, testCases }
    })

    const stageInputs = mergeStageInputs(row.testCasesResult?.stageInputs, input.stageInputs)
    const confirmedStageIds = mergeConfirmedStageIds(
      row.testCasesResult?.confirmedStageIds,
      input.confirmStageIds
    )
    let extras = await maybeLaterStages({
      spec: saved.spec,
      run,
      row,
      testCases: merged.testCases,
      stageInputs,
      confirmedStageIds,
    })
    await persistSuite(target, run, saved.spec, merged.testCases, extras, undefined, {
      keepUiWhenPassing: false,
      clearUiOnRedeploy: false,
      caseEdit: true,
      updateUi: false,
    })

    let testCases = merged.testCases
    let repair = await repairSuite({
      workspaceId: context.workspaceId,
      agentId: input.agentId,
      userId,
      spec: saved.spec,
      testCases,
      laterStages: extras.laterStages,
      editedCase: ran,
    })
    if (repair?.redeployed) {
      testCases = await runSpecSuite(
        run,
        saved.spec,
        new Map(testCases.map((tc) => [tc.exampleIndex, tc])),
        saved.spec.examples.length
      )
      extras = await maybeLaterStages({
        spec: saved.spec,
        run,
        row: await readAgentRow(target),
        testCases,
        stageInputs,
        confirmedStageIds,
      })
      repair = {
        ...repair,
        leftoverFailures:
          unexpectedTestFailures(testCases, true).length +
          failedLaterStages(extras.laterStages).length,
      }
    }
    const result = await persistSuite(target, run, saved.spec, testCases, extras, repair, {
      keepUiWhenPassing: false,
      clearUiOnRedeploy: true,
      caseEdit: true,
    })

    logger.info('Re-ran one agent test case', {
      agentId: input.agentId,
      workspaceId: context.workspaceId,
      exampleIndex: input.exampleIndex,
      status: ran.status,
      verdict: ran.verdict,
      repaired: repair?.attempted ?? false,
    })
    return { result, revision: saved.revision, linkIssues: [] }
  },
})
