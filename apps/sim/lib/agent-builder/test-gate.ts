import type { AgentSpec } from '@/lib/agent-builder/spec'

/** One saved case, as Test stores it. */
export interface TestGateCase {
  status?: 'ran' | 'needs-input'
  verdict?: 'pass' | 'fail' | 'not-judged'
  statusCode: number
  title?: string
  reason?: string
  outputBody?: string
  inputPayload?: string
  failureKind?: 'http' | 'schema' | 'expectation'
}

/** One later wizard stage, stored once per suite. */
export interface TestGateStage {
  stageId: string
  title?: string
  status?: 'ran' | 'needs-input' | 'needs-confirm'
  verdict?: 'pass' | 'fail' | 'not-judged'
  statusCode: number
  reason?: string
  outputBody?: string
  inputPayload?: string
  failureKind?: 'http' | 'schema' | 'expectation'
}

export interface TestGateResult {
  testCases: TestGateCase[]
  laterStages?: TestGateStage[]
}

export interface TestRepairRecord {
  attempted: boolean
  skippedReason: string | null
  editCount: number
  runCount: number
  abortedReason: string | null
  redeployed: boolean
  leftoverFailures: number
}

function httpFailed(statusCode: number): boolean {
  return statusCode < 200 || statusCode >= 300
}

function isWaitingStatus(status: TestGateCase['status'] | TestGateStage['status']): boolean {
  return status === 'needs-input' || status === 'needs-confirm'
}

/**
 * A case the suite could run, whose result is not a pass. Waiting cases and unfinished grading
 * are excluded: those still need a real value or another grade of the saved output.
 */
function isUnexpectedTestFailure(testCase: TestGateCase, judged: boolean): boolean {
  if (testCase.status === 'needs-input') return false
  if (testCase.verdict === 'not-judged') return false
  if (judged) {
    return testCase.verdict !== 'pass' || httpFailed(testCase.statusCode)
  }
  return httpFailed(testCase.statusCode)
}

function isRepairableFailure(testCase: TestGateCase, judged: boolean): boolean {
  if (!isUnexpectedTestFailure(testCase, judged)) return false
  if (!judged) return true
  if (testCase.failureKind === 'expectation') return false
  if (testCase.failureKind === 'http' || testCase.failureKind === 'schema') return true
  return httpFailed(testCase.statusCode)
}

function stageFailed(stage: TestGateStage): boolean {
  if (isWaitingStatus(stage.status)) return false
  if (stage.verdict === 'not-judged') return false
  return stage.verdict !== 'pass' || httpFailed(stage.statusCode)
}

export function unexpectedTestFailures(
  testCases: readonly TestGateCase[],
  judged: boolean
): TestGateCase[] {
  return testCases.filter((testCase) => isUnexpectedTestFailure(testCase, judged))
}

export function repairableTestFailures(
  testCases: readonly TestGateCase[],
  judged: boolean
): TestGateCase[] {
  return testCases.filter((testCase) => isRepairableFailure(testCase, judged))
}

export function waitingTestCases(testCases: readonly TestGateCase[]): TestGateCase[] {
  return testCases.filter((testCase) => testCase.status === 'needs-input')
}

export function unjudgedTestCases(testCases: readonly TestGateCase[]): TestGateCase[] {
  return testCases.filter(
    (testCase) => testCase.status !== 'needs-input' && testCase.verdict === 'not-judged'
  )
}

export function waitingLaterStages(stages: readonly TestGateStage[] | undefined): TestGateStage[] {
  return (stages ?? []).filter((stage) => isWaitingStatus(stage.status))
}

export function failedLaterStages(stages: readonly TestGateStage[] | undefined): TestGateStage[] {
  return (stages ?? []).filter(stageFailed)
}

/** Records agents keep a live table; a verify run would write it. */
export function skipsTestRepair(spec: AgentSpec | null): boolean {
  return spec?.class === 'records'
}

/**
 * True when an earlier step still has to be rebuilt before the compiled screen can be saved.
 * Records list tests do not stale the UI; `prd`, `tools`, and `workflow` still do.
 */
export function staleBlocksCompiledUi(params: {
  spec: AgentSpec | null
  staleFromStep: string | null
}): boolean {
  const stale = params.staleFromStep
  if (!stale || stale === 'ui') return false
  if (params.spec?.class === 'records' && stale === 'test') return false
  return true
}

function laterStagesOpen(result: TestGateResult | null): boolean {
  if (!result?.laterStages) return false
  return (
    waitingLaterStages(result.laterStages).length > 0 ||
    failedLaterStages(result.laterStages).length > 0
  )
}

/**
 * UI stays closed until every required case has run and passed. Records agents compile from
 * table endpoints and do not wait on a judged example suite.
 */
export function testsBlockUi(params: {
  spec: AgentSpec | null
  staleFromStep: string | null
  testCasesResult: TestGateResult | null
}): boolean {
  if (params.spec?.class === 'records') return false
  if (
    params.staleFromStep === 'prd' ||
    params.staleFromStep === 'tools' ||
    params.staleFromStep === 'workflow' ||
    params.staleFromStep === 'test'
  ) {
    return true
  }
  const result = params.testCasesResult
  if (!result || result.testCases.length === 0) return true
  if (waitingTestCases(result.testCases).length > 0) return true
  if (unjudgedTestCases(result.testCases).length > 0) return true
  if (unexpectedTestFailures(result.testCases, params.spec !== null).length > 0) return true
  if (params.spec?.class === 'multi-step') {
    if (!result.laterStages) return true
    return laterStagesOpen(result)
  }
  return false
}

export function uiBlockedReason(params: {
  spec: AgentSpec | null
  staleFromStep: string | null
  testCasesResult: TestGateResult | null
}): string | null {
  if (!testsBlockUi(params)) return null
  if (params.spec?.class === 'records') return null
  if (waitingTestCases(params.testCasesResult?.testCases ?? []).length > 0) {
    return 'Give the waiting cases a real value, then run them before you generate the UI.'
  }
  if (waitingLaterStages(params.testCasesResult?.laterStages).length > 0) {
    const waiting = waitingLaterStages(params.testCasesResult?.laterStages)
    if (waiting.some((stage) => stage.status === 'needs-confirm')) {
      return 'Confirm the later stage that uses tools, then run it before you generate the UI.'
    }
    return 'Give the later stage a real value, then run it before you generate the UI.'
  }
  if (unjudgedTestCases(params.testCasesResult?.testCases ?? []).length > 0) {
    return 'Grading did not finish. Run the tests again to grade the saved results.'
  }
  if (
    unexpectedTestFailures(params.testCasesResult?.testCases ?? [], params.spec !== null).length > 0
  ) {
    return 'Every required test case must pass before you generate the UI.'
  }
  if (failedLaterStages(params.testCasesResult?.laterStages).length > 0) {
    return 'Every later stage must pass before you generate the UI.'
  }
  if (params.spec?.class === 'multi-step' && !params.testCasesResult?.laterStages) {
    return 'Run the later stages before you generate the UI.'
  }
  if (params.staleFromStep === 'test') {
    return 'The workflow changed since this run. Run all again before you generate the UI.'
  }
  if (!params.testCasesResult) {
    return 'Run the test cases before you generate the UI.'
  }
  return 'Finish the earlier steps before you generate the UI.'
}

/** Failure text the verify pass can act on. Truncated so the prompt stays bounded. */
export function testFailureContext(
  failures: readonly TestGateCase[],
  stages: readonly TestGateStage[] = []
): string {
  const caseLines = failures.slice(0, 6).map((testCase, index) => {
    const title = testCase.title?.trim() || `Case ${index + 1}`
    const reason = testCase.reason?.trim() || `HTTP ${testCase.statusCode}`
    const input = (testCase.inputPayload ?? '').slice(0, 800)
    const body = (testCase.outputBody ?? '').slice(0, 800)
    return [`${title}: ${reason}`, input ? `Input:\n${input}` : '', body ? `Output:\n${body}` : '']
      .filter(Boolean)
      .join('\n')
  })
  const stageLines = stages.slice(0, 6).map((stage) => {
    const title = stage.title?.trim() || stage.stageId
    const reason = stage.reason?.trim() || `HTTP ${stage.statusCode}`
    const input = (stage.inputPayload ?? '').slice(0, 800)
    const body = (stage.outputBody ?? '').slice(0, 800)
    return [`${title}: ${reason}`, input ? `Input:\n${input}` : '', body ? `Output:\n${body}` : '']
      .filter(Boolean)
      .join('\n')
  })
  return ['These deployed test cases failed:', ...caseLines, ...stageLines]
    .join('\n\n')
    .slice(0, 8000)
}
