import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { generateShortId } from '@sim/utils/id'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { readStoredSpec } from '@/lib/agent-builder/application/spec'
import { judgeExampleRun } from '@/lib/agent-builder/compile/example-judge'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import {
  selectedOutputsFromCurlCommand,
  withSelectedOutputs,
} from '@/lib/agent-builder/response-mapping'
import { type AgentSpec, CHAT_CONVERSATION_KEY, renderAgentPrd } from '@/lib/agent-builder/spec'
import {
  buildStartExecuteBody,
  describeStartFields,
  loadStartInputFormat,
} from '@/lib/agent-builder/start-execute-input'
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
  /** Set for a spec example, which is judged against it. */
  example?: AgentSpec['examples'][number]
}

function exampleCases(spec: AgentSpec): GeneratedSampleCase[] {
  return spec.examples.slice(0, MAX_TEST_CASES).map((example, index) => ({
    title: `Example ${index + 1}`,
    description: example.expectation,
    input: {
      input:
        spec.class === 'chat'
          ? { ...example.input, [CHAT_CONVERSATION_KEY]: `test-${generateShortId()}` }
          : example.input,
    },
    example,
  }))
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

    return NextResponse.json({
      result: agent.testCasesResult ?? null,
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
    const { workspaceId } = parsed.data.body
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
    const spec = readStoredSpec(agentId, agent.spec)
    const prdContent = spec
      ? renderAgentPrd(spec)
      : await loadPrdContent(workspaceId, agent.prdPath ?? null)
    const curlCommand = agent.deployResult?.curlCommand ?? ''
    const selectedOutputs = selectedOutputsFromCurlCommand(curlCommand)
    const inputFormat = await loadStartInputFormat(workflowId)
    const executeBodyExample = withSelectedOutputs(
      buildStartExecuteBody(inputFormat, `Initial test run for ${agent.agentName}: ${agent.goals}`),
      selectedOutputs
    )

    const examples = spec ? exampleCases(spec) : []
    const generatedCases =
      examples.length >= MAX_TEST_CASES
        ? []
        : await generateSampleTestCases({
            agentName: agent.agentName,
            goals: agent.goals,
            prdContent,
            curlCommand,
            executeBodyExample,
            fieldList: describeStartFields(inputFormat),
          })
    const sampleCases = [...examples, ...generatedCases].slice(0, MAX_TEST_CASES)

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

    const executedCases: Array<{
      index: number
      title: string
      description: string
      inputPayload: string
      statusCode: number
      outputBody: string
      inputFilePath: string
      outputFilePath: string
      verdict?: 'pass' | 'fail'
      reason?: string
    }> = []

    for (let i = 0; i < sampleCases.length; i++) {
      const sample = sampleCases[i]
      const tcNum = i + 1
      const executeBody = {
        ...withSelectedOutputs(asExecuteBody(sample.input, executeBodyExample), selectedOutputs),
        stream: false,
        includeSteps: false,
      }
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

      let statusCode = 200
      let outputBody = ''
      try {
        // boundary-raw-fetch: invoke deployed workflow execute endpoint for test case execution
        const execRes = await fetch(internalExecuteUrl, {
          method: 'POST',
          headers: {
            'X-API-Key': plainApiKey,
            ...(userEmail ? { 'X-Sim-Email': userEmail } : {}),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(executeBody),
        })
        statusCode = execRes.status
        // Persist and show exactly what the execute API returned (pretty-print JSON only).
        const rawText = await execRes.text()
        try {
          outputBody = JSON.stringify(JSON.parse(rawText), null, 2)
        } catch {
          outputBody = rawText
        }
      } catch (error) {
        statusCode = 500
        outputBody = JSON.stringify(
          { error: getErrorMessage(error, 'Failed to execute workflow') },
          null,
          2
        )
      }

      const uploadedOutput = await uploadWorkspaceFile(
        workspaceId,
        userId,
        Buffer.from(outputBody, 'utf-8'),
        `test-case-${tcNum}-output.json`,
        'application/json',
        { folderId, notifyWorkspaceChange: true }
      )
      const outputFilePath = `${folderSegments.join('/')}/${uploadedOutput.name}`

      const judged =
        spec && sample.example
          ? await judgeExampleRun({
              spec,
              example: sample.example,
              statusCode,
              responseBody: outputBody,
            })
          : null

      executedCases.push({
        index: tcNum,
        title: sample.title,
        description: sample.description,
        inputPayload: inputJson,
        statusCode,
        outputBody,
        inputFilePath,
        outputFilePath,
        ...(judged ?? {}),
      })
    }

    const docSections = [
      `# Test Cases — ${agent.agentName}`,
      '',
      `**Workflow ID:** \`${workflowId}\``,
      `**Endpoint:** \`POST ${executeUrl}\``,
      `**Generated At:** ${new Date().toISOString()}`,
      '',
      '## Base cURL Request',
      '',
      '```bash',
      curlCommand ||
        `curl -X POST "${executeUrl}" -H "X-API-Key: <API_KEY>" -H "Content-Type: application/json" -d '{"input": "..."}'`,
      '```',
      '',
      ...executedCases.flatMap((tc) => [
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
      ]),
    ]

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
      failedExamples: executedCases.filter((tc) => tc.verdict === 'fail').length,
      docFilePath,
    })

    return NextResponse.json(testCasesPayload)
  }
)
