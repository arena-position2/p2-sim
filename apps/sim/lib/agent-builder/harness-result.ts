import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'

export interface AgentHarnessChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  createdAt: string
}

export interface AgentHarnessReport {
  passed: number
  failed: number
  capReached: boolean
  fixRounds: number
  leftover: Array<{ index: number; title: string; error: string | null }>
}

export interface GeneratedHarnessCase {
  title: string
  description: string
  input: Record<string, unknown>
  workflowName?: string
  workflowId?: string
  expectedStatus?: '2xx' | 'non-2xx'
  expectedResult?: string
}

export interface AgentHarnessCase {
  index: number
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
  inputFilePath: string
  outputFilePath: string
  workflowId?: string
  workflowName?: string
  status?: 'ran' | 'needs-input'
  missingInputs?: Array<string | { name: string; kind: 'url' | 'files' }>
  lockedInputs?: string[]
  passed?: boolean
  error?: string | null
  fixAttempted?: boolean
  expectedFailure?: boolean
  expectedStatus?: '2xx' | 'non-2xx'
  expectedResult?: string
}

export interface AgentTestCasesResult {
  docFilePath: string
  docFileName: string
  docContent: string
  testCases: AgentHarnessCase[]
  harness?: AgentHarnessReport
  prdFingerprint?: string
  workflowsPrdFingerprint?: string
  needsWorkflowRepair?: boolean
  harnessChat?: AgentHarnessChatMessage[]
  harnessConversationId?: string | null
}

type HarnessPersistFields = {
  docFilePath?: string
  docFileName?: string
  docContent?: string
  testCases?: Array<{ statusCode: number }>
  harnessChat?: AgentHarnessChatMessage[]
  harnessConversationId?: string | null
  needsWorkflowRepair?: boolean
  prdFingerprint?: string
  workflowsPrdFingerprint?: string
}

/** Chat and repair flags that must survive a test-suite rewrite. */
export function preservedHarnessFields(
  previous: HarnessPersistFields | null | undefined
): Pick<
  AgentTestCasesResult,
  | 'harnessChat'
  | 'harnessConversationId'
  | 'needsWorkflowRepair'
  | 'prdFingerprint'
  | 'workflowsPrdFingerprint'
> {
  return {
    ...(previous?.harnessChat ? { harnessChat: previous.harnessChat } : {}),
    ...(previous?.harnessConversationId
      ? { harnessConversationId: previous.harnessConversationId }
      : {}),
    ...(previous?.needsWorkflowRepair === true ? { needsWorkflowRepair: true } : {}),
    ...(previous?.prdFingerprint ? { prdFingerprint: previous.prdFingerprint } : {}),
    ...(previous?.workflowsPrdFingerprint
      ? { workflowsPrdFingerprint: previous.workflowsPrdFingerprint }
      : {}),
  }
}

/** Empty suite that keeps harness chat after a workflow or PRD change. */
export function clearedTestCasesResult(
  previous: HarnessPersistFields | null | undefined,
  extras?: Partial<AgentTestCasesResult>
): AgentTestCasesResult {
  return {
    docFilePath: previous?.docFilePath ?? '',
    docFileName: previous?.docFileName ?? '',
    docContent: previous?.docContent ?? '',
    testCases: [],
    ...preservedHarnessFields(previous),
    ...extras,
  }
}

export function hasExecutedTestCases(result: HarnessPersistFields | null | undefined): boolean {
  return Boolean(result?.testCases?.some((item) => item.statusCode !== 0))
}

/** Pass/fail summary the Test step shows after the suite, including leftovers after the cap. */
export function buildHarnessReport(params: {
  cases: AgentHarnessCase[]
  fixRounds: number
  capReached: boolean
}): AgentHarnessReport {
  const leftover = params.cases.flatMap((item) => {
    if (!caseFailedUnexpectedly(item)) return []
    return [
      {
        index: item.index,
        title: item.title,
        error: item.error ?? (item.outputBody.trim() ? item.outputBody.slice(0, 400) : null),
      },
    ]
  })
  return {
    passed: params.cases.length - leftover.length,
    failed: leftover.length,
    capReached: params.capReached,
    fixRounds: params.fixRounds,
    leftover,
  }
}
