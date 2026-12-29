import type { AgentSpec } from '@/lib/agent-builder/spec'

/** One saved case, as Test stores it. */
export interface TestGateCase {
  status?: 'ran' | 'needs-input'
  verdict?: 'pass' | 'fail' | 'not-judged'
  statusCode: number
  title?: string
  reason?: string
  outputBody?: string
}

export interface TestGateResult {
  testCases: TestGateCase[]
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

/**
 * A case the suite could run, whose result is not a pass. Waiting cases are excluded: those
 * still need a real value from the user.
 */
function isUnexpectedTestFailure(testCase: TestGateCase, judged: boolean): boolean {
  if (testCase.status === 'needs-input') return false
  if (judged) {
    return testCase.verdict !== 'pass' || httpFailed(testCase.statusCode)
  }
  return httpFailed(testCase.statusCode)
}

export function unexpectedTestFailures(
  testCases: readonly TestGateCase[],
  judged: boolean
): TestGateCase[] {
  return testCases.filter((testCase) => isUnexpectedTestFailure(testCase, judged))
}

export function waitingTestCases(testCases: readonly TestGateCase[]): TestGateCase[] {
  return testCases.filter((testCase) => testCase.status === 'needs-input')
}

/** Records agents keep a live table; a verify run would write it. */
export function skipsTestRepair(spec: AgentSpec | null): boolean {
  return spec?.class === 'records'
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
  return unexpectedTestFailures(result.testCases, params.spec !== null).length > 0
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
  if (
    unexpectedTestFailures(params.testCasesResult?.testCases ?? [], params.spec !== null).length > 0
  ) {
    return 'Every required test case must pass before you generate the UI.'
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
export function testFailureContext(failures: readonly TestGateCase[]): string {
  const lines = failures.slice(0, 6).map((testCase, index) => {
    const title = testCase.title?.trim() || `Case ${index + 1}`
    const reason = testCase.reason?.trim() || `HTTP ${testCase.statusCode}`
    const body = (testCase.outputBody ?? '').slice(0, 800)
    return [`${title}: ${reason}`, body ? `Output:\n${body}` : ''].filter(Boolean).join('\n')
  })
  return ['These deployed test cases failed:', ...lines].join('\n\n').slice(0, 8000)
}
