import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import {
  selectedOutputsFromCurlCommand,
  withSelectedOutputs,
} from '@/lib/agent-builder/response-mapping'
import {
  buildStartExecuteBody,
  describeStartFields,
  listStartFields,
  loadStartInputFormat,
} from '@/lib/agent-builder/start-execute-input'
import {
  applyUserInputs,
  bindLiveRecordIds,
  caseNeedsReboundId,
  emptyLiveRecordIds,
  harvestRecordIds,
  isInvalidTestCase,
  type LiveRecordIds,
  type MissingUserInput,
  mergeLiveRecordIds,
  mergeLockedInputs,
  missingInputNames,
  missingUserInputs,
  orderTestCases,
  readCaseAction,
  readCaseRecordIds,
  userValueKind,
} from '@/lib/agent-builder/test-cases'
import { checkTestLink } from '@/lib/agent-builder/test-link.server'
import {
  generateAgentBuilderTestCasesContract,
  getAgentBuilderTestCasesContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { performCreateWorkspaceApiKey } from '@/lib/api-key/orchestration'
import { getSession } from '@/lib/auth'
import { getBaseUrl, getInternalApiBaseUrl } from '@/lib/core/utils/urls'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { checkWorkspaceAccess, getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderTestCasesAPI')

const MAX_PRD_BYTES = 2 * 1024 * 1024
/** One live execute per PRD operation, plus an invalid input, without unbounded API calls. */
const MAX_TEST_CASES = 6
const MIN_TEST_CASES = 2

interface GeneratedSampleCase {
  title: string
  description: string
  input: Record<string, unknown>
}

function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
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

function varyExecuteBody(
  body: Record<string, unknown>,
  agentName: string,
  goals: string
): Record<string, unknown> {
  if (typeof body.input === 'string') {
    return { input: `Edge case for ${agentName}: ${goals}` }
  }
  if (body.input && typeof body.input === 'object' && !Array.isArray(body.input)) {
    const next: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body.input)) {
      next[key] = typeof value === 'string' ? `Edge: ${value}` : value
    }
    return { input: next }
  }
  return body
}

/**
 * Generated cases sometimes put Start fields at the top of `input` and
 * sometimes nest them under `input.input`. The execute call needs the same
 * envelope as the deploy curl: `{ input: <field object or goal sentence> }`.
 */
function asExecuteBody(
  input: Record<string, unknown>,
  example: Record<string, unknown>
): Record<string, unknown> {
  if ('input' in input) return input
  if (example.input && typeof example.input === 'object') return { input }
  return input
}

type StoredTestCase = {
  index: number
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
  inputFilePath: string
  outputFilePath: string
  status?: 'ran' | 'needs-input'
  missingInputs?: Array<string | MissingUserInput>
  lockedInputs?: string[]
}

function parsePayload(text: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(text)
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

function liveIdsFromCases(cases: StoredTestCase[]): LiveRecordIds {
  let live = emptyLiveRecordIds()
  for (const sample of cases) {
    if (sample.status === 'needs-input') continue
    live = mergeLiveRecordIds(live, harvestRecordIds(sample.outputBody, sample.statusCode))
  }
  return live
}

function coerceFillValues(
  values: Record<string, unknown>,
  fields: Array<{ name: string; type: string }>
): Record<string, unknown> {
  const next: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(values)) {
    const field = fields.find((entry) => entry.name === name)
    if (!field || typeof value !== 'string') {
      next[name] = value
      continue
    }
    const typed = value.trim()
    if (field.type === 'number') {
      if (!typed) {
        next[name] = value
        continue
      }
      const parsed = Number(typed)
      next[name] = Number.isFinite(parsed) ? parsed : value
      continue
    }
    if (field.type === 'boolean') {
      if (typed === 'true') next[name] = true
      else if (typed === 'false') next[name] = false
      else next[name] = value
      continue
    }
    if (field.type === 'object' || field.type === 'array' || field.type === 'file[]') {
      try {
        next[name] = JSON.parse(typed) as unknown
      } catch {
        next[name] = value
      }
      continue
    }
    next[name] = value
  }
  return next
}

function rememberDeleteIds(cases: StoredTestCase[], usedDeleteIds: Set<string>): void {
  for (const sample of cases) {
    if (sample.status === 'needs-input') continue
    const input = parsePayload(sample.inputPayload)
    if (readCaseAction(input) !== 'delete') continue
    for (const id of readCaseRecordIds(input)) usedDeleteIds.add(id)
  }
}

async function executeWorkflowCase(params: {
  internalExecuteUrl: string
  apiKey: string
  userEmail: string
  executeBody: Record<string, unknown>
}): Promise<{ statusCode: number; outputBody: string }> {
  try {
    // boundary-raw-fetch: invoke deployed workflow execute endpoint for test case execution
    const execRes = await fetch(params.internalExecuteUrl, {
      method: 'POST',
      headers: {
        'X-API-Key': params.apiKey,
        ...(params.userEmail ? { 'X-Sim-Email': params.userEmail } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params.executeBody),
    })
    const rawText = await execRes.text()
    try {
      return {
        statusCode: execRes.status,
        outputBody: JSON.stringify(JSON.parse(rawText), null, 2),
      }
    } catch {
      return { statusCode: execRes.status, outputBody: rawText }
    }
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

function testCaseDocSections(params: {
  agentName: string
  workflowId: string
  executeUrl: string
  curlCommand: string
  cases: StoredTestCase[]
}): string[] {
  return [
    `# Test Cases — ${params.agentName}`,
    '',
    `**Workflow ID:** \`${params.workflowId}\``,
    `**Endpoint:** \`POST ${params.executeUrl}\``,
    `**Generated At:** ${new Date().toISOString()}`,
    '',
    '## Base cURL Request',
    '',
    '```bash',
    params.curlCommand ||
      `curl -X POST "${params.executeUrl}" -H "X-API-Key: <API_KEY>" -H "Content-Type: application/json" -d '{"input": "..."}'`,
    '```',
    '',
    ...params.cases.flatMap((tc) =>
      tc.status === 'needs-input'
        ? [
            `## Test Case ${tc.index}: ${tc.title}`,
            '',
            tc.description,
            '',
            `- **Status:** Waiting for ${missingInputNames(tc.missingInputs).join(', ')}`,
            '',
            '### Input',
            '```json',
            tc.inputPayload,
            '```',
            '',
          ]
        : [
            `## Test Case ${tc.index}: ${tc.title}`,
            '',
            tc.description,
            '',
            `- **HTTP Status:** \`${tc.statusCode}\``,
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
  ]
}

async function generateSampleTestCases(params: {
  agentName: string
  goals: string
  prdContent: string
  curlCommand: string
  executeBodyExample: Record<string, unknown>
  fieldList: string
}): Promise<GeneratedSampleCase[]> {
  const fallback: GeneratedSampleCase[] = [
    {
      title: 'Standard Happy Path Input',
      description: `Validates core end-to-end execution of ${params.agentName} with a typical realistic request.`,
      input: params.executeBodyExample,
    },
    {
      title: 'Edge Case / Targeted Input',
      description: `Validates ${params.agentName} with a narrower, high-specificity request and constraints.`,
      input: varyExecuteBody(params.executeBodyExample, params.agentName, params.goals),
    },
  ]

  try {
    const { config, provider } = getAgentBuilderProvider()
    let raw = ''
    for await (const chunk of provider.chatCompletionStream({
      model: config.model,
      temperature: 0.3,
      maxTokens: 4000,
      messages: [
        {
          role: 'system',
          content: [
            'You are a QA engineer designing API test cases for an Arena workflow agent.',
            'Read the Agent PRD and list every user-facing operation it describes. Emit one realistic test case per operation.',
            'A todo or CRUD app that creates, lists, updates, and deletes should include those four, plus one invalid or empty input.',
            'A single-action agent gets a happy path and one edge or invalid input. Do not invent operations the PRD does not describe.',
            `Return between ${MIN_TEST_CASES} and ${MAX_TEST_CASES} cases.`,
            'Each case "input" is the full JSON request body. It must be an object whose "input" property is an object keyed by the Start field names, with values matching each field type.',
            'When the only Start field is the reserved string named input, "input" is a string instead of an object.',
            'For update, delete, or read, leave record id fields empty. Do not invent a UUID or row id. The runner fills those from an earlier create or list response.',
            'For a link or file field, use null. Do not invent a URL or a file. The user will provide the real value.',
            'Respond ONLY with a valid JSON array of objects matching this exact shape:',
            '[{"title": "string", "description": "string", "input": { "input": { "<start field>": "<value>" } }}]',
            'Do not wrap in markdown fences or add any explanation.',
          ].join('\n'),
        },
        {
          role: 'user',
          content: [
            `Agent Name: ${params.agentName}`,
            `Goals: ${params.goals}`,
            `\nStart fields:\n${params.fieldList}`,
            `\nExample request body:\n${JSON.stringify(params.executeBodyExample)}`,
            params.curlCommand ? `\nWorkflow cURL:\n${params.curlCommand}` : '',
            params.prdContent ? `\nAgent PRD:\n${params.prdContent.slice(0, 6000)}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
    })) {
      if (chunk.type === 'text' && chunk.content) {
        raw += chunk.content
      }
    }

    const match = /\[[\s\S]*\]/.exec(raw.trim())
    if (!match) return fallback

    const parsed = JSON.parse(match[0]) as unknown
    if (!Array.isArray(parsed)) return fallback

    const valid = parsed
      .flatMap((item): GeneratedSampleCase[] => {
        if (typeof item !== 'object' || item === null) return []
        const record = item as { title?: unknown; description?: unknown; input?: unknown }
        if (typeof record.title !== 'string' || typeof record.description !== 'string') return []
        if (typeof record.input === 'string') {
          return [
            {
              title: record.title,
              description: record.description,
              input: { input: record.input },
            },
          ]
        }
        if (
          typeof record.input === 'object' &&
          record.input !== null &&
          !Array.isArray(record.input)
        ) {
          return [
            {
              title: record.title,
              description: record.description,
              input: record.input as Record<string, unknown>,
            },
          ]
        }
        return []
      })
      .slice(0, MAX_TEST_CASES)

    return valid.length >= MIN_TEST_CASES ? valid : fallback
  } catch (error) {
    logger.warn('Falling back to default sample test cases', {
      error: getErrorMessage(error),
    })
    return fallback
  }
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderTestCasesContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const startFields = agent.workflowId
      ? listStartFields(await loadStartInputFormat(agent.workflowId))
      : []

    return NextResponse.json({
      result: agent.testCasesResult
        ? { ...agent.testCasesResult, startFields }
        : null,
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(generateAgentBuilderTestCasesContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, fills } = parsed.data.body
    const userId = session.user.id

    const access = await checkWorkspaceAccess(workspaceId, userId)
    if (!access.hasAccess || (!access.canWrite && !access.canAdmin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    if (!agent.workflowId) {
      return NextResponse.json(
        { error: 'Workflow has not been created for this agent yet' },
        { status: 400 }
      )
    }

    const workflowId = agent.workflowId
    const prdContent = await loadPrdContent(workspaceId, agent.prdPath ?? null)
    const curlCommand = agent.deployResult?.curlCommand ?? ''
    const selectedOutputs = selectedOutputsFromCurlCommand(curlCommand)
    const inputFormat = await loadStartInputFormat(workflowId)
    const executeBodyExample = withSelectedOutputs(
      buildStartExecuteBody(inputFormat, `Initial test run for ${agent.agentName}: ${agent.goals}`),
      selectedOutputs
    )

    const startFields = listStartFields(inputFormat)
    const filling = Array.isArray(fills) && fills.length > 0
    if (filling && !agent.testCasesResult) {
      return NextResponse.json(
        { error: 'Generate test cases before filling inputs.' },
        { status: 400 }
      )
    }

    const sampleCases = filling
      ? []
      : orderTestCases(
          await generateSampleTestCases({
            agentName: agent.agentName,
            goals: agent.goals,
            prdContent,
            curlCommand,
            executeBodyExample,
            fieldList: describeStartFields(inputFormat),
          })
        )

    const keyName = `${agent.agentName} Test Cases Key (${Date.now().toString(36)})`
    const apiKeyResult = await performCreateWorkspaceApiKey({
      workspaceId,
      userId,
      name: keyName,
    })

    if (!apiKeyResult.success || !apiKeyResult.key) {
      return NextResponse.json(
        { error: apiKeyResult.error ?? 'Failed to create API key for test cases' },
        { status: 500 }
      )
    }

    const plainApiKey = apiKeyResult.key.key
    const executeUrl = `${getBaseUrl()}/api/workflows/${workflowId}/execute`
    const internalExecuteUrl = `${getInternalApiBaseUrl()}/api/workflows/${workflowId}/execute`
    const userEmail = session.user.email ?? ''

    const agentSlug = toAgentSlug(agent.agentName)
    const folderSegments = ['agent-builder', agentSlug, 'test-cases']
    const { folderId } = await ensureWorkspaceFileFolderPath({
      workspaceId,
      userId,
      pathSegments: folderSegments,
    })

    const executedCases: StoredTestCase[] = filling
      ? [...(agent.testCasesResult?.testCases ?? [])]
      : []
    let liveIds = liveIdsFromCases(executedCases)
    const usedDeleteIds = new Set<string>()
    if (filling) rememberDeleteIds(executedCases, usedDeleteIds)

    const persistCase = async (
      tcNum: number,
      title: string,
      description: string,
      executeBody: Record<string, unknown>,
      held: MissingUserInput[],
      lockedInputs?: string[]
    ): Promise<StoredTestCase> => {
      const inputJson = JSON.stringify(executeBody, null, 2)
      const uploadedInput = await uploadWorkspaceFile(
        workspaceId,
        userId,
        Buffer.from(inputJson, 'utf-8'),
        `test-case-${tcNum}-input.json`,
        'application/json',
        { folderId, notifyWorkspaceChange: true }
      )
      const inputFilePath = `${folderSegments.join('/')}/${uploadedInput.name}`
      if (held.length > 0) {
        return {
          index: tcNum,
          title,
          description,
          inputPayload: inputJson,
          statusCode: 0,
          outputBody: '',
          inputFilePath,
          outputFilePath: '',
          status: 'needs-input',
          missingInputs: held,
          ...(lockedInputs && lockedInputs.length > 0 ? { lockedInputs } : {}),
        }
      }
      const ran = await executeWorkflowCase({
        internalExecuteUrl,
        apiKey: plainApiKey,
        userEmail,
        executeBody,
      })
      const uploadedOutput = await uploadWorkspaceFile(
        workspaceId,
        userId,
        Buffer.from(ran.outputBody, 'utf-8'),
        `test-case-${tcNum}-output.json`,
        'application/json',
        { folderId, notifyWorkspaceChange: true }
      )
      liveIds = mergeLiveRecordIds(liveIds, harvestRecordIds(ran.outputBody, ran.statusCode))
      return {
        index: tcNum,
        title,
        description,
        inputPayload: inputJson,
        statusCode: ran.statusCode,
        outputBody: ran.outputBody,
        inputFilePath,
        outputFilePath: `${folderSegments.join('/')}/${uploadedOutput.name}`,
        status: 'ran',
        ...(lockedInputs && lockedInputs.length > 0 ? { lockedInputs } : {}),
      }
    }

    if (filling) {
      for (const fill of fills ?? []) {
        const current = executedCases.find((sample) => sample.index === fill.index)
        if (!current) {
          return NextResponse.json(
            { error: `Test case ${fill.index} was not found.` },
            { status: 404 }
          )
        }
        const fillValues = coerceFillValues(fill.values, startFields)
        for (const [name, value] of Object.entries(fillValues)) {
          const field = startFields.find((entry) => entry.name === name)
          if (!field || userValueKind(field) !== 'url' || typeof value !== 'string') continue
          if (!value.trim()) continue
          const checked = await checkTestLink(value)
          if (!checked.ok) {
            return NextResponse.json({ error: checked.message }, { status: 400 })
          }
        }
        const lockedInputs = mergeLockedInputs(current.lockedInputs, Object.keys(fillValues))
        const merged = applyUserInputs(parsePayload(current.inputPayload), fillValues)
        const invalid = isInvalidTestCase(current.title, current.description)
        const bound = bindLiveRecordIds(merged, liveIds, {
          invalid,
          usedIds: usedDeleteIds,
          lockedKeys: lockedInputs,
        })
        const executeBody = {
          ...withSelectedOutputs(asExecuteBody(bound, executeBodyExample), selectedOutputs),
          stream: false,
          includeSteps: false,
        }
        const held = invalid ? [] : missingUserInputs(executeBody, startFields)
        const next = await persistCase(
          current.index,
          current.title,
          current.description,
          executeBody,
          held,
          lockedInputs
        )
        const at = executedCases.findIndex((sample) => sample.index === fill.index)
        if (at >= 0) executedCases[at] = next
        if (next.status !== 'needs-input' && readCaseAction(bound) === 'delete') {
          for (const id of readCaseRecordIds(bound)) usedDeleteIds.add(id)
        }
      }

      liveIds = liveIdsFromCases(executedCases)
      usedDeleteIds.clear()
      rememberDeleteIds(executedCases, usedDeleteIds)
      const laterCases = [...executedCases].sort((left, right) => left.index - right.index)
      for (const current of laterCases) {
        if (current.status === 'needs-input') continue
        const invalid = isInvalidTestCase(current.title, current.description)
        const parsed = parsePayload(current.inputPayload)
        if (!caseNeedsReboundId(parsed, liveIds, invalid, current.lockedInputs)) continue
        const bound = bindLiveRecordIds(parsed, liveIds, {
          invalid,
          usedIds: usedDeleteIds,
          lockedKeys: current.lockedInputs,
        })
        const executeBody = {
          ...withSelectedOutputs(asExecuteBody(bound, executeBodyExample), selectedOutputs),
          stream: false,
          includeSteps: false,
        }
        const held = invalid ? [] : missingUserInputs(executeBody, startFields)
        const next = await persistCase(
          current.index,
          current.title,
          current.description,
          executeBody,
          held,
          current.lockedInputs
        )
        const at = executedCases.findIndex((sample) => sample.index === current.index)
        if (at >= 0) executedCases[at] = next
        if (next.status !== 'needs-input' && readCaseAction(bound) === 'delete') {
          for (const id of readCaseRecordIds(bound)) usedDeleteIds.add(id)
        }
      }
    } else {
      for (let i = 0; i < sampleCases.length; i++) {
        const sample = sampleCases[i]
        const tcNum = i + 1
        const invalid = isInvalidTestCase(sample.title, sample.description)
        const bound = bindLiveRecordIds(asExecuteBody(sample.input, executeBodyExample), liveIds, {
          invalid,
          usedIds: usedDeleteIds,
        })
        const executeBody = {
          ...withSelectedOutputs(bound, selectedOutputs),
          stream: false,
          includeSteps: false,
        }
        const held = invalid ? [] : missingUserInputs(executeBody, startFields)
        const next = await persistCase(tcNum, sample.title, sample.description, executeBody, held)
        executedCases.push(next)
        if (next.status !== 'needs-input' && readCaseAction(bound) === 'delete') {
          for (const id of readCaseRecordIds(bound)) usedDeleteIds.add(id)
        }
      }
    }

    const docSections = testCaseDocSections({
      agentName: agent.agentName,
      workflowId,
      executeUrl,
      curlCommand,
      cases: executedCases,
    })

    const docContent = docSections.join('\n')
    const uploadedDoc = await uploadWorkspaceFile(
      workspaceId,
      userId,
      Buffer.from(docContent, 'utf-8'),
      `${agentSlug}-test-cases.md`,
      'text/markdown',
      { folderId, notifyWorkspaceChange: true }
    )
    const docFilePath = `${folderSegments.join('/')}/${uploadedDoc.name}`

    const testCasesPayload = {
      docFilePath,
      docFileName: uploadedDoc.name,
      docContent,
      testCases: executedCases,
    }

    await db
      .update(agentBuilder)
      .set({
        testCasesResult: testCasesPayload,
        ...(agent.uiResult ? { uiResult: null, staleFromStep: 'ui' as const } : {}),
      })
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

    logger.info('Generated and executed agent builder test cases', {
      agentId,
      workflowId,
      workspaceId,
      count: executedCases.length,
      docFilePath,
    })

    return NextResponse.json({ ...testCasesPayload, startFields })
  }
)
