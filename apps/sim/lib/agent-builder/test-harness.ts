import { db } from '@sim/db'
import { agentBuilder, workflowExecutionLogs } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { compareStrings } from '@sim/utils/string'
import { and, eq } from 'drizzle-orm'
import { applyAgentBuilderPatch } from '@/lib/agent-builder/apply-patch'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import {
  type AgentTestCasesResult,
  buildHarnessReport,
  type GeneratedHarnessCase,
  preservedHarnessFields,
} from '@/lib/agent-builder/harness-result'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import { loadAgentPrdContent } from '@/lib/agent-builder/prd-file'
import { buildWorkflowExecuteCurl } from '@/lib/agent-builder/response-mapping'
import { finalizeAgentBuilderWorkflows } from '@/lib/agent-builder/sanitize-built-workflow'
import {
  listStartFields,
  loadStartInputFormat,
  syncStartInputFormatFromPrd,
} from '@/lib/agent-builder/start-execute-input'
import {
  emptyLiveRecordIds,
  harvestRecordIds,
  isInvalidTestCase,
  judgeHarnessCase,
  mergeLiveRecordIds,
  requiredPrdOutputFields,
} from '@/lib/agent-builder/test-cases'
import {
  buildTestHarnessPrompt,
  TEST_HARNESS_DISABLED_TOOLS,
  type TestHarnessPromptParams,
} from '@/lib/agent-builder/workflow-build-prompts'
import { runSucceeded } from '@/lib/agent-builder/workflow-verify-pass'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { materializeExecutionData } from '@/lib/logs/execution/trace-store'
import { ensureWorkspaceFileFolderPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import { uploadWorkspaceFile } from '@/lib/uploads/contexts/workspace/file-manager'
import { performFullDeploy } from '@/lib/workflows/orchestration/deploy'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderTestHarness')

/** Same logical case rerun this many times with no workflow edit means the turn is stuck. */
const HARNESS_CASE_RERUNS_WITHOUT_EDIT = 3
/** One suite pass, follow-ups, and a rerun. A longer turn with no edit is stuck. */
const HARNESS_RUNS_WITHOUT_EDIT_PER_CASE = 4
const HARNESS_MIN_RUNS_WITHOUT_EDIT = 20
const THREAD_ID_KEYS = new Set([
  'conversationid',
  'conversation_id',
  'threadid',
  'thread_id',
  'sessionid',
  'session_id',
])

type HarnessTestCase = {
  index: number
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
  inputFilePath: string
  outputFilePath: string
  workflowId: string
  status: 'ran'
  passed?: boolean
  error?: string | null
  expectedFailure?: boolean
  expectedStatus?: '2xx' | 'non-2xx'
  expectedResult?: string
  fixAttempted?: boolean
}

type AgentBuilderTestCasesPayload = AgentTestCasesResult

type HarnessRun = {
  workflowId: string
  input: Record<string, unknown>
  success: boolean
  output: unknown
  error?: string
}

type RunTestHarnessPassParams = TestHarnessPromptParams & {
  agentId: string
  userId: string
  workspaceId: string
  userPermission: string
  onEvent?: (event: LocalCopilotStreamEvent) => void
}

function extractPrdToolsSection(prdContent: string | null): string | null {
  if (!prdContent) return null
  const match = prdContent.match(/(^##\s+(?:6\.\s*)?Tools[^\n]*\n[\s\S]*?)(?=\n##\s+|\s*$)/im)
  const section = match?.[1]?.trim()
  return section && section.length > 0 ? section : null
}

async function loadPrdContent(workspaceId: string, prdPath: string | null): Promise<string | null> {
  const content = await loadAgentPrdContent(workspaceId, prdPath)
  return content.length > 0 ? content : null
}

async function connectedCredentialsSummary(workspaceId: string, userId: string): Promise<string> {
  try {
    const accessibleCreds = await getAccessibleOAuthCredentials(workspaceId, userId)
    const userCreds = accessibleCreds.filter(
      (cred) => cred.ownerUserId === userId || cred.type === 'service_account'
    )
    return userCreds
      .map(
        (cred) =>
          `- providerId: "${cred.providerId}" -> credentialId: "${cred.id}" (${cred.displayName || cred.type})`
      )
      .join('\n')
  } catch {
    return ''
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readWorkflowInput(args: Record<string, unknown> | undefined): Record<string, unknown> {
  if (!args) return {}
  if (isRecord(args.workflow_input)) return args.workflow_input
  if (isRecord(args.input)) return args.input
  return args
}

function readWorkflowId(args: Record<string, unknown> | undefined, fallback: string): string {
  return typeof args?.workflowId === 'string' && args.workflowId.trim()
    ? args.workflowId.trim()
    : fallback
}

function inputKey(run: HarnessRun): string {
  return `${run.workflowId}:${JSON.stringify(run.input)}`
}

function logicalCaseKey(workflowId: string, input: Record<string, unknown>): string {
  const fields = fieldBag(input)
  const chatTurn = typeof fields.message === 'string' && fields.message.trim().length > 0
  const cleaned: Record<string, unknown> = {}
  for (const key of Object.keys(fields).sort(compareStrings)) {
    const lowered = key.trim().toLowerCase()
    if (lowered === 'history') continue
    if (chatTurn && THREAD_ID_KEYS.has(lowered)) continue
    cleaned[key] = fields[key]
  }
  return `${workflowId}:${JSON.stringify(cleaned)}`
}

function collapseReruns(runs: HarnessRun[]): HarnessRun[] {
  const latestByInput = new Map<string, HarnessRun>()
  const order: string[] = []
  for (const run of runs) {
    const key = inputKey(run)
    if (!latestByInput.has(key)) order.push(key)
    latestByInput.set(key, run)
  }
  return order.flatMap((key) => {
    const run = latestByInput.get(key)
    return run ? [run] : []
  })
}

function fieldBag(input: Record<string, unknown>): Record<string, unknown> {
  return isRecord(input.input) ? input.input : input
}

function hasHarnessFileValue(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(
      (item) =>
        isRecord(item) &&
        (typeof item.id === 'string' ||
          typeof item.key === 'string' ||
          typeof item.url === 'string')
    )
  }
  return (
    isRecord(value) &&
    (typeof value.id === 'string' || typeof value.key === 'string' || typeof value.url === 'string')
  )
}

const NO_FILE_CASE = /\b(without|no)\b[\s\w]{0,24}\bfiles?\b/i
const FILE_CASE =
  /\b(upload|uploads|uploaded|attach|attached|attachment|attachments|pdf|csv|xlsx?|docx?|spreadsheet|file case|file input|with (a |an )?(file|files)|using (a |an )?(file|files))\b/i

function isFileStartField(type: string): boolean {
  return type === 'file[]' || type === 'files' || type === 'file'
}

/** Optional file fields may stay empty when the case does not use a file. */
function caseNeedsFileField(
  field: { required?: boolean },
  title: string,
  description: string
): boolean {
  if (field.required === false) return false
  if (field.required === true) return true
  const text = `${title} ${description}`
  if (NO_FILE_CASE.test(text)) return false
  return FILE_CASE.test(text)
}

async function missingHappyPathFiles(
  run: HarnessRun,
  title: string,
  description: string
): Promise<string[]> {
  if (isInvalidTestCase(title, description)) return []
  const fields = listStartFields(await loadStartInputFormat(run.workflowId))
  const values = fieldBag(run.input)
  return fields.flatMap((field) => {
    if (!isFileStartField(field.type)) return []
    if (!caseNeedsFileField(field, title, description)) return []
    return hasHarnessFileValue(values[field.name]) ? [] : [field.name]
  })
}

function statusCodeForRun(run: HarnessRun): number {
  if (isRecord(run.output)) {
    const status = run.output.statusCode ?? run.output.status
    if (typeof status === 'number' && status >= 100 && status <= 599) return status
  }
  return run.success && runSucceeded(run.output) ? 200 : 500
}

function outputBodyForRun(run: HarnessRun): string {
  if (run.output === undefined) {
    return JSON.stringify({ error: run.error ?? 'Workflow run failed' }, null, 2)
  }
  if (typeof run.output === 'string') return run.output
  try {
    return JSON.stringify(run.output, null, 2)
  } catch {
    return String(run.output)
  }
}

function readExecutionId(output: unknown): string {
  return isRecord(output) && typeof output.executionId === 'string' ? output.executionId : ''
}

/** Copilot truncates large run_workflow results; persist the stored execution instead. */
async function hydrateHarnessRun(run: HarnessRun, workspaceId: string): Promise<HarnessRun> {
  const executionId = readExecutionId(run.output)
  if (!executionId) return run

  for (let attempt = 0; attempt < 4; attempt++) {
    const [row] = await db
      .select({
        status: workflowExecutionLogs.status,
        executionData: workflowExecutionLogs.executionData,
        workspaceId: workflowExecutionLogs.workspaceId,
      })
      .from(workflowExecutionLogs)
      .where(
        and(
          eq(workflowExecutionLogs.executionId, executionId),
          eq(workflowExecutionLogs.workflowId, run.workflowId)
        )
      )
      .limit(1)

    if (row?.executionData && (row.status === 'completed' || row.status === 'failed')) {
      const data = await materializeExecutionData(row.executionData as Record<string, unknown>, {
        workspaceId: row.workspaceId || workspaceId,
        workflowId: run.workflowId,
        executionId,
      })
      const success = row.status === 'completed'
      const error = typeof data.error === 'string' ? data.error : run.error
      return {
        ...run,
        success,
        output: {
          executionId,
          success,
          output: data.finalOutput ?? null,
          ...(error ? { error } : {}),
        },
        ...(error ? { error } : {}),
      }
    }

    if (attempt < 3) await sleep(200)
  }

  return run
}

function parseCaseManifest(summary: string): Array<{
  title: string
  description: string
  run: number
  workflowId?: string
  expectedStatus?: '2xx' | 'non-2xx'
  expectedResult?: string
}> {
  const marker = summary.lastIndexOf('TEST_CASES_JSON')
  const source = marker >= 0 ? summary.slice(marker + 'TEST_CASES_JSON'.length) : summary
  const match = /\[[\s\S]*\]/.exec(source)
  if (!match) return []
  try {
    const parsed: unknown = JSON.parse(match[0])
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      if (!isRecord(item)) return []
      if (typeof item.title !== 'string' || typeof item.description !== 'string') return []
      if (typeof item.run !== 'number' || !Number.isInteger(item.run) || item.run < 1) return []
      const workflowId =
        typeof item.workflowId === 'string' && item.workflowId.trim()
          ? item.workflowId.trim()
          : undefined
      const expectedStatus =
        item.expectedStatus === '2xx' || item.expectedStatus === 'non-2xx'
          ? item.expectedStatus
          : undefined
      const expectedResult =
        typeof item.expectedResult === 'string' && item.expectedResult.trim()
          ? item.expectedResult.trim()
          : undefined
      return [
        {
          title: item.title,
          description: item.description,
          run: item.run,
          ...(workflowId ? { workflowId } : {}),
          ...(expectedStatus ? { expectedStatus } : {}),
          ...(expectedResult ? { expectedResult } : {}),
        },
      ]
    })
  } catch {
    return []
  }
}

async function applyProposedPatch(params: {
  patchId: string
  userId: string
  workspaceId: string
  workflowId: string
}) {
  await applyAgentBuilderPatch(params)
}

function payloadFromCurl(curlCommand: string): Record<string, unknown> {
  const payloadMatch = /-d '([\s\S]*)'$/.exec(curlCommand)
  if (!payloadMatch?.[1]) return {}
  try {
    const parsed: unknown = JSON.parse(payloadMatch[1].replaceAll(`'\\''`, "'"))
    return isRecord(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function executePayloadFromHarnessInput(input: Record<string, unknown>): Record<string, unknown> {
  if ('input' in input) return input
  return { input }
}

function curlWithPayload(curlCommand: string, payload: Record<string, unknown>): string | null {
  const executeUrl = /curl -X POST "([^"]+)"/.exec(curlCommand)?.[1]
  const apiKey = /X-API-Key: ([^"]+)/.exec(curlCommand)?.[1]
  if (!executeUrl || !apiKey) return null
  const userEmail = /X-Sim-Email: ([^"]+)/.exec(curlCommand)?.[1]
  const previous = payloadFromCurl(curlCommand)
  return buildWorkflowExecuteCurl({
    executeUrl,
    apiKey,
    ...(userEmail ? { userEmail } : {}),
    payload: {
      ...executePayloadFromHarnessInput(payload),
      ...(previous.selectedOutputs ? { selectedOutputs: previous.selectedOutputs } : {}),
      ...(previous.stream
        ? {
            stream: previous.stream,
            includeSteps: previous.includeSteps,
            ...(previous.sections ? { sections: previous.sections } : {}),
          }
        : {}),
    },
  })
}

function sampleCaseForWorkflow(
  cases: HarnessTestCase[],
  workflowId: string
): HarnessTestCase | undefined {
  const owned = cases.filter((item) => item.workflowId === workflowId)
  return (
    [...owned]
      .reverse()
      .find(
        (item) =>
          !isInvalidTestCase(item.title, item.description) &&
          item.statusCode >= 200 &&
          item.statusCode < 300
      ) ?? [...owned].reverse()[0]
  )
}

async function refreshDeploySample(params: {
  agentId: string
  workspaceId: string
  userId: string
  workflowId: string
}) {
  const [agent] = await db
    .select({
      deployResult: agentBuilder.deployResult,
    })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)

  const deployResult = agent?.deployResult
  if (!agent || !deployResult) return

  const redeploy = await performFullDeploy({
    workflowId: params.workflowId,
    userId: params.userId,
  })
  const linkedWorkflows: NonNullable<(typeof deployResult)['linkedWorkflows']> = []
  for (const linked of deployResult.linkedWorkflows ?? []) {
    const linkedRedeploy = await performFullDeploy({
      workflowId: linked.workflowId,
      userId: params.userId,
    })
    linkedWorkflows.push({
      ...linked,
      deploymentVersion: linkedRedeploy.version ?? linked.deploymentVersion,
    })
  }

  await db
    .update(agentBuilder)
    .set({
      deployResult: {
        ...deployResult,
        deploymentVersion: redeploy.version ?? deployResult.deploymentVersion,
        ...(linkedWorkflows.length > 0 ? { linkedWorkflows } : {}),
      },
    })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
}

/** Writes each workflow's deploy sample from the harness run that used live ids. */
async function applyHarnessDeploySamples(params: {
  agentId: string
  workspaceId: string
  userId: string
  workflowId: string
  cases: HarnessTestCase[]
}) {
  const [agent] = await db
    .select({
      agentName: agentBuilder.agentName,
      deployResult: agentBuilder.deployResult,
    })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)

  const deployResult = agent?.deployResult
  if (!agent || !deployResult?.curlCommand) return

  const folderSegments = ['agent-builder', toAgentSlug(agent.agentName)]
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: params.workspaceId,
    userId: params.userId,
    pathSegments: folderSegments,
  })

  const primaryCase = sampleCaseForWorkflow(params.cases, params.workflowId)
  let nextDeploy = { ...deployResult }
  if (primaryCase) {
    let payload: Record<string, unknown> = {}
    try {
      const parsed: unknown = JSON.parse(primaryCase.inputPayload)
      if (isRecord(parsed)) payload = parsed
    } catch {}
    const curlCommand = curlWithPayload(deployResult.curlCommand, payload)
    const uploaded = await uploadWorkspaceFile(
      params.workspaceId,
      params.userId,
      Buffer.from(primaryCase.outputBody, 'utf-8'),
      `${toAgentSlug(agent.agentName)}-response.json`,
      'application/json',
      { folderId, notifyWorkspaceChange: true }
    )
    nextDeploy = {
      ...nextDeploy,
      ...(curlCommand ? { curlCommand } : {}),
      executeStatus: primaryCase.statusCode,
      responseFilePath: `${folderSegments.join('/')}/${uploaded.name}`,
      responseFileName: uploaded.name,
    }
  }

  const linkedWorkflows: NonNullable<(typeof deployResult)['linkedWorkflows']> = []
  for (const linked of deployResult.linkedWorkflows ?? []) {
    const linkedCase = sampleCaseForWorkflow(params.cases, linked.workflowId)
    const linkedCurl = linked.curlCommand?.trim() ?? ''
    if (!linkedCase || !linkedCurl) {
      linkedWorkflows.push(linked)
      continue
    }
    let payload: Record<string, unknown> = {}
    try {
      const parsed: unknown = JSON.parse(linkedCase.inputPayload)
      if (isRecord(parsed)) payload = parsed
    } catch {}
    const curlCommand = curlWithPayload(linkedCurl, payload)
    const uploaded = await uploadWorkspaceFile(
      params.workspaceId,
      params.userId,
      Buffer.from(linkedCase.outputBody, 'utf-8'),
      `${toAgentSlug(agent.agentName)}-${toAgentSlug(linked.workflowName)}-${linked.workflowId.slice(-6)}-response.json`,
      'application/json',
      { folderId, notifyWorkspaceChange: true }
    )
    linkedWorkflows.push({
      ...linked,
      ...(curlCommand ? { curlCommand } : {}),
      executeStatus: linkedCase.statusCode,
      responseFilePath: `${folderSegments.join('/')}/${uploaded.name}`,
      responseFileName: uploaded.name,
      error: null,
    })
  }

  await db
    .update(agentBuilder)
    .set({
      deployResult: {
        ...nextDeploy,
        ...(linkedWorkflows.length > 0 ? { linkedWorkflows } : {}),
      },
    })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
}

function withDeployedCurls(docContent: string, curlCommand: string): string {
  const nextBlock = `## Base cURL Request\n\n\`\`\`bash\n${curlCommand}\n\`\`\``
  if (/## Base cURL Request\n\n```bash\n[\s\S]*?```/.test(docContent)) {
    return docContent.replace(/## Base cURL Request\n\n```bash\n[\s\S]*?```/, nextBlock)
  }
  return docContent
}

/** Writes the deployed execute curls into a saved test-case document after deploy. */
export async function refreshSavedTestCaseDocumentCurls(params: {
  agentId: string
  workspaceId: string
  userId: string
  curlCommand: string
}): Promise<void> {
  const curlCommand = params.curlCommand.trim()
  if (!curlCommand) return

  const [agent] = await db
    .select({
      agentName: agentBuilder.agentName,
      testCasesResult: agentBuilder.testCasesResult,
    })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)

  const saved = agent?.testCasesResult
  if (!agent || !saved?.docContent) return

  const docContent = withDeployedCurls(saved.docContent, curlCommand)
  if (docContent === saved.docContent) return

  const agentSlug = toAgentSlug(agent.agentName)
  const folderSegments = ['agent-builder', agentSlug, 'test-cases']
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: params.workspaceId,
    userId: params.userId,
    pathSegments: folderSegments,
  })
  const uploadedDoc = await uploadWorkspaceFile(
    params.workspaceId,
    params.userId,
    Buffer.from(docContent, 'utf-8'),
    `${agentSlug}-test-cases.md`,
    'text/markdown',
    { folderId, notifyWorkspaceChange: true }
  )

  await db
    .update(agentBuilder)
    .set({
      testCasesResult: {
        ...saved,
        docFilePath: `${folderSegments.join('/')}/${uploadedDoc.name}`,
        docFileName: uploadedDoc.name,
        docContent,
      },
    })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
}

function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
}

function testCaseDoc(params: {
  agentName: string
  workflowId: string
  curlCommand: string
  linkedWorkflows?: Array<{ id: string; name: string }>
  cases: HarnessTestCase[]
  error?: string
}): string {
  return [
    `# Test Cases — ${params.agentName}`,
    '',
    `**Workflow ID:** \`${params.workflowId}\``,
    ...(params.linkedWorkflows && params.linkedWorkflows.length > 0
      ? [
          '**Linked workflows:**',
          ...params.linkedWorkflows.map((workflow) => `- ${workflow.name}: \`${workflow.id}\``),
        ]
      : []),
    `**Generated At:** ${new Date().toISOString()}`,
    '',
    '## Base cURL Request',
    '',
    '```bash',
    params.curlCommand || 'Deploy the workflow before running test cases.',
    '```',
    '',
    ...(params.error ? ['## Harness error', '', params.error, ''] : []),
    ...params.cases.flatMap((tc) => [
      `## Test Case ${tc.index}: ${tc.title}`,
      '',
      tc.description,
      '',
      `- **Workflow ID:** \`${tc.workflowId}\``,
      `- **Expected status:** \`${tc.expectedStatus ?? (tc.expectedFailure ? 'non-2xx' : '2xx')}\``,
      `- **Expected result:** ${tc.expectedResult ?? tc.description}`,
      `- **Obtained HTTP Status:** \`${tc.statusCode}\``,
      `- **Result:** ${tc.passed === false ? 'Failed' : 'Passed'}`,
      `- **Input File:** \`${tc.inputFilePath}\``,
      `- **Output File:** \`${tc.outputFilePath}\``,
      '',
      '### Input',
      '```json',
      tc.inputPayload,
      '```',
      '',
      `### Obtained API response (HTTP ${tc.statusCode})`,
      '```json',
      tc.outputBody,
      '```',
      '',
    ]),
  ].join('\n')
}

async function judgeHarnessRuns(params: {
  runs: HarnessRun[]
  summary: string
  workspaceId: string
  prdContent: string | null
  editCount?: number
}): Promise<HarnessTestCase[]> {
  const collapsed = collapseReruns(params.runs)
  const manifest = parseCaseManifest(params.summary)
  const selected =
    manifest.length > 0
      ? manifest.flatMap((entry) => {
          const named = params.runs[entry.run - 1]
          if (!named) return []
          const latest = [...params.runs].reverse().find((run) => inputKey(run) === inputKey(named))
          return [{ entry, run: latest ?? named }]
        })
      : collapsed.map((run, index) => ({
          entry: {
            title: `Test case ${index + 1}`,
            description: 'Executed by the Agent Builder test harness.',
            run: index + 1,
            workflowId: run.workflowId,
          },
          run,
        }))

  const requiredFields = requiredPrdOutputFields(params.prdContent)
  let live = emptyLiveRecordIds()
  let writerSucceeded = false
  const testCases: HarnessTestCase[] = []

  for (let i = 0; i < selected.length; i++) {
    const item = selected[i]
    if (!item) continue
    const run = await hydrateHarnessRun(item.run, params.workspaceId)
    const missingFiles = await missingHappyPathFiles(run, item.entry.title, item.entry.description)
    const inputPayload = JSON.stringify(run.input, null, 2)
    const outputBody =
      missingFiles.length > 0
        ? JSON.stringify(
            {
              error: `Happy-path case is missing file input: ${missingFiles.join(', ')}`,
              output: run.output ?? null,
            },
            null,
            2
          )
        : outputBodyForRun(run)
    const statusCode = missingFiles.length > 0 ? 500 : statusCodeForRun(run)
    const liveIds = [...live.created, ...live.listed]
    const judged = judgeHarnessCase({
      title: item.entry.title,
      description: item.entry.description,
      status: 'ran',
      statusCode,
      outputBody,
      expectedStatus: item.entry.expectedStatus,
      expectedResult: item.entry.expectedResult,
      liveIds,
      writerSucceeded,
      requiredFields,
    })
    const expectedFailure = judged.expectedStatus === 'non-2xx'
    live = mergeLiveRecordIds(live, harvestRecordIds(outputBody, statusCode))
    if (!expectedFailure && judged.passed) writerSucceeded = true
    testCases.push({
      index: i + 1,
      title: item.entry.title,
      description: item.entry.description,
      inputPayload,
      statusCode,
      outputBody,
      inputFilePath: '',
      outputFilePath: '',
      workflowId: run.workflowId,
      status: 'ran',
      expectedFailure,
      expectedStatus: judged.expectedStatus,
      expectedResult: judged.expectedResult,
      passed: judged.passed,
      error: judged.error,
      fixAttempted: (params.editCount ?? 0) > 0 && !judged.passed,
    })
  }

  return testCases
}

async function leftoverHappyPaths(
  runs: HarnessRun[],
  summary: string,
  workspaceId: string,
  prdContent: string | null
): Promise<Array<{ title: string; expected: string; obtained: string }>> {
  const judged = await judgeHarnessRuns({
    runs,
    summary,
    workspaceId,
    prdContent,
  })
  return judged.flatMap((item) => {
    if (item.passed !== false) return []
    return [
      {
        title: item.title,
        expected: `${item.expectedStatus ?? '2xx'}: ${item.expectedResult ?? item.description}`,
        obtained: `HTTP ${item.statusCode}: ${item.outputBody.slice(0, 240)}`,
      },
    ]
  })
}

function leftoverKey(leftovers: Array<{ title: string }>): string {
  return leftovers
    .map((item) => item.title)
    .sort(compareStrings)
    .join('|')
}

async function runOneHarnessTurn(
  params: RunTestHarnessPassParams,
  promptParams: TestHarnessPromptParams
): Promise<{
  runs: HarnessRun[]
  summary: string
  editCount: number
  stalled: boolean
}> {
  const pending = new Map<string, { workflowId: string; input: Record<string, unknown> }>()
  const runs: HarnessRun[] = []
  const patchIds: Array<{ patchId: string; workflowId: string }> = []
  const editedWorkflowIds = new Set<string>()
  const logicalRunCounts = new Map<string, number>()
  const controller = new AbortController()
  const runBudget = Math.max(
    HARNESS_MIN_RUNS_WITHOUT_EDIT,
    (promptParams.savedCases?.length ?? 8) * HARNESS_RUNS_WITHOUT_EDIT_PER_CASE
  )
  let summary = ''
  let editCount = 0
  let stalled = false
  let runsSinceEdit = 0

  try {
    for await (const event of runLocalCopilotAgent({
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId: params.workflowId,
      message: buildTestHarnessPrompt(promptParams),
      userPermission: params.userPermission,
      config: getAgentBuilderModelConfig(),
      disabledTools: [...TEST_HARNESS_DISABLED_TOOLS],
      forceServerWorkflowRuns: true,
      signal: controller.signal,
      ...(params.deployed ? { forceDeployedWorkflowRuns: true } : {}),
    })) {
      params.onEvent?.(event)

      if (event.type === 'text_delta' && event.content) {
        summary += event.content
      } else if (event.type === 'patch_proposed' && event.patchId) {
        const patchWorkflowId = event.workflowId || params.workflowId
        patchIds.push({
          patchId: event.patchId,
          workflowId: patchWorkflowId,
        })
        await applyProposedPatch({
          patchId: event.patchId,
          userId: params.userId,
          workspaceId: params.workspaceId,
          workflowId: patchWorkflowId,
        })
        editedWorkflowIds.add(patchWorkflowId)
      } else if (event.type === 'tool_call_start') {
        if (event.toolName === 'run_workflow') {
          pending.set(event.toolCallId, {
            workflowId: readWorkflowId(event.args, params.workflowId),
            input: readWorkflowInput(event.args),
          })
        } else if (event.toolName === 'edit_workflow') {
          editCount += 1
          editedWorkflowIds.add(readWorkflowId(event.args, params.workflowId))
        }
      } else if (event.type === 'tool_call_result' && event.toolName === 'edit_workflow') {
        if (event.success) {
          logicalRunCounts.clear()
          runsSinceEdit = 0
          const editedWorkflowId = [...editedWorkflowIds].at(-1) ?? params.workflowId
          await applyHeldInlineToolSecrets({
            agentId: params.agentId,
            workflowIds: [editedWorkflowId],
            retainHold: true,
          })
          if (params.deployed) {
            const redeploy = await performFullDeploy({
              workflowId: editedWorkflowId,
              userId: params.userId,
            })
            if (!redeploy.success) {
              logger.warn('Could not redeploy workflow after harness fix', {
                workflowId: editedWorkflowId,
                error: redeploy.error,
              })
            }
          }
        }
      } else if (event.type === 'tool_call_result' && event.toolName === 'run_workflow') {
        const started = pending.get(event.toolCallId)
        const workflowId = started?.workflowId ?? params.workflowId
        const input = started?.input ?? {}
        runs.push({
          workflowId,
          input,
          success: event.success,
          output: event.output,
          ...(event.error ? { error: event.error } : {}),
        })
        pending.delete(event.toolCallId)
        runsSinceEdit += 1
        const fields = fieldBag(input)
        if (Object.keys(fields).length > 0) {
          const caseKey = logicalCaseKey(workflowId, input)
          const caseRuns = (logicalRunCounts.get(caseKey) ?? 0) + 1
          logicalRunCounts.set(caseKey, caseRuns)
          if (caseRuns >= HARNESS_CASE_RERUNS_WITHOUT_EDIT) {
            stalled = true
            logger.warn('Test harness stopped repeating the same case', {
              workflowId,
              caseRuns,
            })
            controller.abort()
            break
          }
        }
        if (runsSinceEdit >= runBudget) {
          stalled = true
          logger.warn('Test harness stopped after too many runs without a workflow fix', {
            workflowId,
            runsSinceEdit,
            runBudget,
          })
          controller.abort()
          break
        }
      }
    }
  } catch (error) {
    if (!controller.signal.aborted) {
      const message = error instanceof Error ? error.message : String(error)
      summary += `\n${message}`
      logger.warn('Test harness threw', { workflowId: params.workflowId, error: message })
    }
  }

  if (params.deployed && (editCount > 0 || patchIds.length > 0)) {
    for (const workflowId of editedWorkflowIds) {
      const redeploy = await performFullDeploy({
        workflowId,
        userId: params.userId,
      })
      if (!redeploy.success) {
        logger.warn('Could not redeploy workflow after harness patches', {
          workflowId,
          error: redeploy.error,
        })
      }
    }
    await refreshDeploySample(params)
  }

  return { runs, summary, editCount, stalled }
}

/**
 * Runs the Copilot suite, then one continuation for leftover failures.
 * Stops when leftovers clear, the same cases still fail, or a turn repeats a case.
 */
async function runTestHarnessPass(params: RunTestHarnessPassParams): Promise<{
  runs: HarnessRun[]
  summary: string
  editCount: number
  abortedReason: string | null
}> {
  let runs: HarnessRun[] = []
  let summary = ''
  let editCount = 0
  let abortedReason: string | null = null
  let previousLeftoverKey: string | null = null
  let leftoverFailures: TestHarnessPromptParams['leftoverFailures']

  while (true) {
    const turn = await runOneHarnessTurn(params, {
      ...params,
      leftoverFailures,
    })
    editCount += turn.editCount
    if (turn.runs.length > 0) {
      runs = turn.runs
      summary = turn.summary
    } else if (!summary) {
      summary = turn.summary
    }
    if (turn.stalled) {
      abortedReason =
        'The test harness stopped after repeating cases without a workflow fix.'
      break
    }

    const leftovers = await leftoverHappyPaths(
      runs,
      summary,
      params.workspaceId,
      params.prdContent
    )
    if (leftovers.length === 0) break
    const key = leftoverKey(leftovers)
    if (previousLeftoverKey !== null && key === previousLeftoverKey) break
    previousLeftoverKey = key
    leftoverFailures = leftovers
  }

  return { runs, summary, editCount, abortedReason }
}

async function persistTestHarnessResult(params: {
  agentId: string
  workspaceId: string
  userId: string
  agentName: string
  workflowId: string
  curlCommand: string
  linkedWorkflows?: Array<{ id: string; name: string }>
  deployed?: boolean
  runs: HarnessRun[]
  summary: string
  error?: string
  editCount?: number
  abortedReason?: string | null
  prdContent?: string | null
}): Promise<AgentBuilderTestCasesPayload> {
  const judged = await judgeHarnessRuns({
    runs: params.runs,
    summary: params.summary,
    workspaceId: params.workspaceId,
    prdContent: params.prdContent ?? null,
    editCount: params.editCount,
  })

  const agentSlug = toAgentSlug(params.agentName)
  const folderSegments = ['agent-builder', agentSlug, 'test-cases']
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: params.workspaceId,
    userId: params.userId,
    pathSegments: folderSegments,
  })

  const testCases: HarnessTestCase[] = []
  for (const judgedCase of judged) {
    const uploadedInput = await uploadWorkspaceFile(
      params.workspaceId,
      params.userId,
      Buffer.from(judgedCase.inputPayload, 'utf-8'),
      `test-case-${judgedCase.index}-input.json`,
      'application/json',
      { folderId, notifyWorkspaceChange: true }
    )
    const uploadedOutput = await uploadWorkspaceFile(
      params.workspaceId,
      params.userId,
      Buffer.from(judgedCase.outputBody, 'utf-8'),
      `test-case-${judgedCase.index}-output.json`,
      'application/json',
      { folderId, notifyWorkspaceChange: true }
    )
    testCases.push({
      ...judgedCase,
      inputFilePath: `${folderSegments.join('/')}/${uploadedInput.name}`,
      outputFilePath: `${folderSegments.join('/')}/${uploadedOutput.name}`,
    })
  }

  const docContent = testCaseDoc({
    agentName: params.agentName,
    workflowId: params.workflowId,
    curlCommand: params.curlCommand,
    linkedWorkflows: params.linkedWorkflows,
    cases: testCases,
    error: params.error,
  })
  const uploadedDoc = await uploadWorkspaceFile(
    params.workspaceId,
    params.userId,
    Buffer.from(docContent, 'utf-8'),
    `${agentSlug}-test-cases.md`,
    'text/markdown',
    { folderId, notifyWorkspaceChange: true }
  )

  const [previousRow] = await db
    .select({ testCasesResult: agentBuilder.testCasesResult })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  const previous = previousRow?.testCasesResult ?? null
  const editCount = params.editCount ?? 0
  const harness = buildHarnessReport({
    cases: testCases,
    fixRounds: editCount,
    capReached: false,
  })

  const payload: AgentBuilderTestCasesPayload = {
    docFilePath: `${folderSegments.join('/')}/${uploadedDoc.name}`,
    docFileName: uploadedDoc.name,
    docContent,
    testCases,
    harness,
    ...preservedHarnessFields(previous),
    needsWorkflowRepair: false,
  }

  await db
    .update(agentBuilder)
    .set({ testCasesResult: payload })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )

  if (params.deployed) {
    await applyHarnessDeploySamples({
      agentId: params.agentId,
      workspaceId: params.workspaceId,
      userId: params.userId,
      workflowId: params.workflowId,
      cases: testCases,
    })
  }

  return payload
}

export async function runAgentTestHarness(params: {
  agentId: string
  workspaceId: string
  userId: string
  userPermission: string
  agentName: string
  goals: string
  workflowId: string
  workflowIds?: string[]
  prdPath: string | null
  curlCommand?: string | null
  deployed?: boolean
  savedCases?: GeneratedHarnessCase[]
  onEvent?: (event: LocalCopilotStreamEvent) => void
}): Promise<AgentBuilderTestCasesPayload> {
  const curlCommand = params.curlCommand ?? ''
  const deployed = params.deployed === true
  try {
    const prdContent = await loadPrdContent(params.workspaceId, params.prdPath)
    const ownedForSync = [params.workflowId, ...(params.workflowIds ?? [])]
    if (prdContent) {
      for (const ownedWorkflowId of ownedForSync) {
        await syncStartInputFormatFromPrd(ownedWorkflowId, prdContent)
      }
    }
    const finalizedWorkflowIds = await finalizeAgentBuilderWorkflows({
      primaryWorkflowId: params.workflowId,
      workflowIds: [params.workflowId, ...(params.workflowIds ?? [])],
    })
    await db
      .update(agentBuilder)
      .set({ workflowIds: finalizedWorkflowIds })
      .where(eq(agentBuilder.id, params.agentId))
    const linkedWorkflows = await loadActiveAgentWorkflows(
      params.workspaceId,
      finalizedWorkflowIds.filter((id) => id !== params.workflowId)
    )
    const [savedRow] = await db
      .select({ testCasesResult: agentBuilder.testCasesResult })
      .from(agentBuilder)
      .where(eq(agentBuilder.id, params.agentId))
      .limit(1)
    const savedFromRow = savedRow?.testCasesResult?.testCases.flatMap((item) => {
      let input: Record<string, unknown> = {}
      try {
        const parsed: unknown = JSON.parse(item.inputPayload)
        if (isRecord(parsed)) input = parsed
      } catch {}
      return [
        {
          title: item.title,
          description: item.description,
          input,
          workflowId: item.workflowId,
          workflowName: item.workflowName,
        },
      ]
    })
    const savedUnrun = params.savedCases ?? savedFromRow
    return await runAndPersistTestHarness({
      agentId: params.agentId,
      workspaceId: params.workspaceId,
      userId: params.userId,
      userPermission: params.userPermission,
      agentName: params.agentName,
      workflowId: params.workflowId,
      goals: params.goals,
      prdContent,
      prdToolsSection: extractPrdToolsSection(prdContent),
      connectedCredentialsSummary: await connectedCredentialsSummary(
        params.workspaceId,
        params.userId
      ),
      curlCommand,
      deployed,
      linkedWorkflows,
      savedCases: savedUnrun && savedUnrun.length > 0 ? savedUnrun : undefined,
      onEvent: params.onEvent,
    })
  } catch (error) {
    const message = getErrorMessage(error, 'The test harness failed.')
    return persistTestHarnessResult({
      agentId: params.agentId,
      workspaceId: params.workspaceId,
      userId: params.userId,
      agentName: params.agentName,
      workflowId: params.workflowId,
      curlCommand,
      linkedWorkflows: [],
      runs: [],
      summary: '',
      error: message,
    })
  }
}

async function runAndPersistTestHarness(
  params: RunTestHarnessPassParams & {
    agentName: string
    curlCommand: string
  }
): Promise<AgentBuilderTestCasesPayload> {
  const outcome = await runTestHarnessPass(params)
  const error =
    outcome.abortedReason ??
    (outcome.runs.length === 0 ? 'The test harness did not run any workflow cases.' : undefined)
  return persistTestHarnessResult({
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    userId: params.userId,
    agentName: params.agentName,
    workflowId: params.workflowId,
    curlCommand: params.curlCommand,
    linkedWorkflows: params.linkedWorkflows,
    deployed: params.deployed,
    runs: outcome.runs,
    summary: outcome.summary,
    error,
    editCount: outcome.editCount,
    abortedReason: outcome.abortedReason,
    prdContent: params.prdContent,
  })
}
