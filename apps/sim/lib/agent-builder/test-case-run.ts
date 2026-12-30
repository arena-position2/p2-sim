import { runOutsideTransactionContext } from '@sim/db'
import type { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { generateShortId } from '@sim/utils/id'
import { judgeExampleRun } from '@/lib/agent-builder/compile/example-judge'
import { toAgentSlug } from '@/lib/agent-builder/prd-file'
import {
  selectedOutputsFromCurlCommand,
  withSelectedOutputs,
} from '@/lib/agent-builder/response-mapping'
import { type AgentSpec, CHAT_CONVERSATION_KEY, CHAT_FILES_KEY } from '@/lib/agent-builder/spec'
import type { TestRepairRecord } from '@/lib/agent-builder/test-gate'
import {
  exampleLinks,
  exampleRealValueIssues,
  inputForTestRun,
  MAX_TEST_FILE_BYTES,
  missingRealValues,
  readTestFileReferences,
  realValueInputs,
  sourcePairKeys,
} from '@/lib/agent-builder/test-inputs'
import { checkTestLink } from '@/lib/agent-builder/test-link-check.server'
import { performCreateWorkspaceApiKey } from '@/lib/api-key/orchestration'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { getBaseUrl, getInternalApiBaseUrl } from '@/lib/core/utils/urls'
import { ensureWorkspaceFileFolderPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFile,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'

const logger = createLogger('AgentBuilderTestCaseRun')

/** A test run's key lives one day, the shortest lifetime a key may be issued with. */
const TEST_KEY_LIFETIME_MS = 24 * 60 * 60 * 1000 + 60 * 1000

export type StoredTestCasesResult = NonNullable<typeof agentBuilder.$inferSelect.testCasesResult>
export type StoredTestCase = StoredTestCasesResult['testCases'][number]

export interface TestRunTarget {
  workspaceId: string
  userId: string
  userEmail: string
  agentName: string
  workflowId: string
  curlCommand: string
}

/** Everything one test run shares across its cases: the key, the endpoint, and the folders. */
export interface TestRun {
  target: TestRunTarget
  apiKey: string
  executeUrl: string
  internalExecuteUrl: string
  selectedOutputs: string[]
  folderSegments: string[]
  folderId: string | null
  inputFolderId: string | null
}

/** Points an open test run at another workflow owned by the same agent, reusing its key. */
export function retargetTestRun(run: TestRun, workflowId: string, curlCommand: string): TestRun {
  return {
    ...run,
    target: { ...run.target, workflowId, curlCommand },
    executeUrl: `${getBaseUrl()}/api/workflows/${workflowId}/execute`,
    internalExecuteUrl: `${getInternalApiBaseUrl()}/api/workflows/${workflowId}/execute`,
    selectedOutputs: selectedOutputsFromCurlCommand(curlCommand),
  }
}

export async function openTestRun(target: TestRunTarget): Promise<TestRun> {
  const apiKeyResult = await performCreateWorkspaceApiKey({
    workspaceId: target.workspaceId,
    userId: target.userId,
    name: `${target.agentName} Test Cases Key (${Date.now().toString(36)})`,
    expiresAt: new Date(Date.now() + TEST_KEY_LIFETIME_MS).toISOString(),
  })
  if (!apiKeyResult.success || !apiKeyResult.key) {
    throw new OrchestrationError(
      'internal',
      apiKeyResult.error ?? 'Failed to create an API key for the test run'
    )
  }

  const folderSegments = ['agent-builder', toAgentSlug(target.agentName), 'test-cases']
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: target.workspaceId,
    userId: target.userId,
    pathSegments: folderSegments,
  })
  const inputs = await ensureWorkspaceFileFolderPath({
    workspaceId: target.workspaceId,
    userId: target.userId,
    pathSegments: [...folderSegments, 'inputs'],
  })

  return {
    target,
    apiKey: apiKeyResult.key.key,
    executeUrl: `${getBaseUrl()}/api/workflows/${target.workflowId}/execute`,
    internalExecuteUrl: `${getInternalApiBaseUrl()}/api/workflows/${target.workflowId}/execute`,
    selectedOutputs: selectedOutputsFromCurlCommand(target.curlCommand),
    folderSegments,
    folderId: folderId ?? null,
    inputFolderId: inputs.folderId ?? null,
  }
}

async function uploadRunFile(run: TestRun, name: string, content: string): Promise<string> {
  const uploaded = await uploadWorkspaceFile(
    run.target.workspaceId,
    run.target.userId,
    Buffer.from(content, 'utf-8'),
    name,
    'application/json',
    { folderId: run.folderId, notifyWorkspaceChange: true }
  )
  return `${run.folderSegments.join('/')}/${uploaded.name}`
}

async function callExecute(run: TestRun, body: Record<string, unknown>) {
  try {
    // boundary-raw-fetch: invoke deployed workflow execute endpoint for test case execution
    const response = await fetch(run.internalExecuteUrl, {
      method: 'POST',
      headers: {
        'X-API-Key': run.apiKey,
        ...(run.target.userEmail ? { 'X-Sim-Email': run.target.userEmail } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    const rawText = await response.text()
    let outputBody = rawText
    try {
      outputBody = JSON.stringify(JSON.parse(rawText), null, 2)
    } catch {}
    return { statusCode: response.status, outputBody }
  } catch (error) {
    return {
      statusCode: 500,
      outputBody: JSON.stringify(
        { error: getErrorMessage(error, 'Failed to execute workflow') },
        null,
        2
      ),
    }
  }
}

interface CaseLabel {
  index: number
  title: string
  description: string
  exampleIndex?: number
  source?: StoredTestCase['source']
}

/**
 * Executes one case and stores its input and output as workspace files. `displayInput` is what
 * the input file and the card show; it differs from `executeInput` only when files travel inline.
 */
export async function executeTestCase(
  run: TestRun,
  label: CaseLabel,
  params: {
    executeInput: Record<string, unknown>
    displayInput?: Record<string, unknown>
    judge?: { spec: AgentSpec; example: AgentSpec['examples'][number] }
  }
): Promise<StoredTestCase> {
  const envelope = (input: Record<string, unknown>) => ({
    ...withSelectedOutputs(input, run.selectedOutputs),
    stream: false,
    includeSteps: false,
  })
  const executeBody = envelope(params.executeInput)
  const inputPayload = JSON.stringify(envelope(params.displayInput ?? params.executeInput), null, 2)

  const inputFilePath = await uploadRunFile(
    run,
    `test-case-${label.index}-input.json`,
    inputPayload
  )
  const { statusCode, outputBody } = await callExecute(run, executeBody)
  const outputFilePath = await uploadRunFile(
    run,
    `test-case-${label.index}-output.json`,
    outputBody
  )
  const judged = params.judge
    ? await judgeExampleRun({ ...params.judge, statusCode, responseBody: outputBody })
    : null

  return {
    ...label,
    inputPayload,
    statusCode,
    outputBody,
    inputFilePath,
    outputFilePath,
    status: 'ran',
    ...(judged ?? {}),
  }
}

/** Regrades a saved case without executing the workflow again. */
export async function regradeSavedCase(
  saved: StoredTestCase,
  spec: AgentSpec,
  example: AgentSpec['examples'][number]
): Promise<StoredTestCase> {
  if (saved.status === 'needs-input' || saved.verdict !== 'not-judged') return saved
  const judged = await judgeExampleRun({
    spec,
    example,
    statusCode: saved.statusCode,
    responseBody: saved.outputBody,
  })
  return { ...saved, ...judged }
}

export function heldCase(
  label: CaseLabel,
  input: Record<string, unknown>,
  missingInputs: string[],
  heldReason?: string
): StoredTestCase {
  return {
    ...label,
    inputPayload: JSON.stringify({ input }, null, 2),
    statusCode: 0,
    outputBody: '',
    inputFilePath: '',
    outputFilePath: '',
    status: 'needs-input',
    missingInputs,
    ...(heldReason ? { heldReason } : {}),
  }
}

/** A link of one example that did not answer, with the message the user sees under its field. */
export interface TestLinkIssue {
  field: string
  message: string
}

/** Requests every link of an example; run inside the workspace's outbound scope. */
export async function checkExampleLinks(
  spec: AgentSpec,
  input: Record<string, unknown>
): Promise<TestLinkIssue[]> {
  const checks = await Promise.all(
    [...exampleLinks(spec, input)].map(async ([field, url]) => ({
      field,
      check: await checkTestLink(url),
    }))
  )
  return checks.flatMap(({ field, check }) => (check.ok ? [] : [{ field, message: check.message }]))
}

type ResolvedFiles =
  | { ok: true; files: Map<string, Array<Record<string, unknown>>> }
  | { ok: false; field: string; message: string }

/**
 * Reads every file an example passes from workspace Files and inlines it as base64: a key-
 * authenticated execute resolves only files of its own run, so a reference by id is refused.
 */
async function resolveExampleFiles(
  run: TestRun,
  spec: AgentSpec,
  input: Record<string, unknown>
): Promise<ResolvedFiles> {
  const files = new Map<string, Array<Record<string, unknown>>>()
  for (const field of realValueInputs(spec)) {
    if (field.kind !== 'files') continue
    const references = readTestFileReferences(input[field.key])
    if (!references) continue
    const inlined: Array<Record<string, unknown>> = []
    for (const reference of references) {
      const record = await getWorkspaceFile(run.target.workspaceId, reference.fileId)
      if (!record) {
        return {
          ok: false,
          field: field.key,
          message: `"${reference.name}" is no longer in workspace Files. Upload it again.`,
        }
      }
      if (record.size > MAX_TEST_FILE_BYTES) {
        return {
          ok: false,
          field: field.key,
          message: `"${reference.name}" is larger than 10 MB.`,
        }
      }
      const buffer = await fetchWorkspaceFileBuffer(record, { maxBytes: MAX_TEST_FILE_BYTES })
      const mime = record.type || reference.mimeType || 'application/octet-stream'
      inlined.push({
        type: 'file',
        name: record.name,
        mime,
        data: `data:${mime};base64,${buffer.toString('base64')}`,
      })
    }
    files.set(field.key, inlined)
  }
  return { ok: true, files }
}

function isEmptyValue(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  )
}

/**
 * Runs `spec.examples[exampleIndex]`. An example that still needs pasted text, a real link, or a
 * file, or whose link does not answer, is held as `needs-input` instead of run, so no case is
 * judged on a made-up value. Link checks need the workspace's outbound scope.
 */
export async function runSpecExample(
  run: TestRun,
  spec: AgentSpec,
  exampleIndex: number,
  label: Omit<CaseLabel, 'exampleIndex'> & {
    /** The caller already requested this example's links and every one answered. */
    linksChecked?: boolean
  }
): Promise<StoredTestCase> {
  const example = spec.examples[exampleIndex]
  const { linksChecked, ...rest } = label
  const caseLabel = { ...rest, exampleIndex }
  const input = inputForTestRun(spec, example)
  const issues = exampleRealValueIssues(spec, input)
  if (issues.length > 0) {
    const missing = missingRealValues(spec, input).filter(
      (key) => !sourcePairKeys(spec).includes(key)
    )
    const pair = sourcePairKeys(spec)
    return heldCase(
      caseLabel,
      input,
      missing.length > 0 ? missing : pair.length > 0 ? pair : missingRealValues(spec, input),
      issues[0]
    )
  }

  const linkIssues = linksChecked ? [] : await checkExampleLinks(spec, input)
  if (linkIssues.length > 0) {
    return heldCase(
      caseLabel,
      input,
      linkIssues.map((issue) => issue.field),
      linkIssues.map((issue) => issue.message).join(' ')
    )
  }

  const resolved = await resolveExampleFiles(run, spec, input)
  if (!resolved.ok) return heldCase(caseLabel, input, [resolved.field], resolved.message)

  const optionalKeys = new Set(spec.inputs.filter((i) => !i.required).map((i) => i.key))
  const pairKeys = new Set(sourcePairKeys(spec))
  const values: Record<string, unknown> = {}
  const display: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    if ((optionalKeys.has(key) || pairKeys.has(key)) && isEmptyValue(value)) continue
    values[key] = resolved.files.get(key) ?? value
    display[key] = value
  }
  if (spec.class === 'chat') {
    const conversationId = `test-${generateShortId()}`
    values[CHAT_CONVERSATION_KEY] = conversationId
    display[CHAT_CONVERSATION_KEY] = conversationId
    values[CHAT_FILES_KEY] = []
    display[CHAT_FILES_KEY] = []
  }

  return executeTestCase(run, caseLabel, {
    executeInput: { input: values },
    displayInput: { input: display },
    judge: { spec, example },
  })
}

/** Writes the run's markdown summary to workspace Files and returns the stored result. */
export async function writeTestCasesResult(
  run: TestRun,
  testCases: StoredTestCase[],
  repair?: TestRepairRecord,
  extras?: {
    laterStages?: StoredTestCasesResult['laterStages']
    stageInputs?: StoredTestCasesResult['stageInputs']
    confirmedStageIds?: string[]
  }
): Promise<StoredTestCasesResult> {
  const { target } = run
  const docSections = [
    `# Test Cases — ${target.agentName}`,
    '',
    `**Workflow ID:** \`${target.workflowId}\``,
    `**Endpoint:** \`POST ${run.executeUrl}\``,
    `**Generated At:** ${new Date().toISOString()}`,
    '',
    '## Base cURL Request',
    '',
    '```bash',
    target.curlCommand ||
      `curl -X POST "${run.executeUrl}" -H "X-API-Key: <API_KEY>" -H "Content-Type: application/json" -d '{"input": "..."}'`,
    '```',
    '',
    ...testCases.flatMap((tc) =>
      tc.status === 'needs-input'
        ? [
            `## Test Case ${tc.index}: ${tc.title}`,
            '',
            tc.description,
            '',
            `- **Status:** Waiting for a real value for ${(tc.missingInputs ?? []).join(', ')}`,
            ...(tc.heldReason ? [`- **Reason:** ${tc.heldReason}`] : []),
            '',
          ]
        : [
            `## Test Case ${tc.index}: ${tc.title}`,
            '',
            tc.description,
            '',
            `- **HTTP Status:** \`${tc.statusCode}\``,
            ...(tc.verdict ? [`- **Verdict:** ${tc.verdict} — ${tc.reason ?? ''}`] : []),
            `- **Input File:** \`${tc.inputFilePath}\``,
            `- **Output File:** \`${tc.outputFilePath}\``,
            '',
            '### Input',
            '```json',
            tc.inputPayload,
            '```',
            '',
            `### API response (HTTP ${tc.statusCode})`,
            '```json',
            tc.outputBody,
            '```',
            '',
          ]
    ),
    ...(extras?.laterStages ?? []).flatMap((stage) =>
      stage.status === 'needs-input' || stage.status === 'needs-confirm'
        ? [
            `## Stage: ${stage.title}`,
            '',
            `- **Status:** ${
              stage.status === 'needs-confirm'
                ? 'Waiting for confirmation before this stage runs'
                : `Waiting for a real value for ${(stage.missingInputs ?? []).join(', ')}`
            }`,
            ...(stage.heldReason ? [`- **Reason:** ${stage.heldReason}`] : []),
            '',
          ]
        : [
            `## Stage: ${stage.title}`,
            '',
            `- **HTTP Status:** \`${stage.statusCode}\``,
            ...(stage.verdict ? [`- **Verdict:** ${stage.verdict} — ${stage.reason ?? ''}`] : []),
            `- **Input File:** \`${stage.inputFilePath}\``,
            `- **Output File:** \`${stage.outputFilePath}\``,
            '',
            '### Input',
            '```json',
            stage.inputPayload,
            '```',
            '',
            `### API response (HTTP ${stage.statusCode})`,
            '```json',
            stage.outputBody,
            '```',
            '',
          ]
    ),
  ]

  const docContent = docSections.join('\n')
  // File writes use the global pool; callers may hold the agent row lock.
  const uploadedDoc = await runOutsideTransactionContext(() =>
    uploadWorkspaceFile(
      target.workspaceId,
      target.userId,
      Buffer.from(docContent, 'utf-8'),
      `${toAgentSlug(target.agentName)}-test-cases.md`,
      'text/markdown',
      { folderId: run.folderId, notifyWorkspaceChange: true }
    )
  )
  logger.info('Wrote agent test cases', {
    workflowId: target.workflowId,
    count: testCases.length,
    waiting: testCases.filter((tc) => tc.status === 'needs-input').length,
  })
  return {
    docFilePath: `${run.folderSegments.join('/')}/${uploadedDoc.name}`,
    docFileName: uploadedDoc.name,
    docContent,
    ...(run.inputFolderId ? { inputFolderId: run.inputFolderId } : {}),
    testCases,
    ...(repair ? { repair } : {}),
    ...(extras?.laterStages ? { laterStages: extras.laterStages } : {}),
    ...(extras?.stageInputs ? { stageInputs: extras.stageInputs } : {}),
    ...(extras?.confirmedStageIds ? { confirmedStageIds: extras.confirmedStageIds } : {}),
  }
}
