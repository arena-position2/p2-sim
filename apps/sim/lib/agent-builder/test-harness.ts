import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import {
  type AgentSpec,
  type CompiledHarnessCase,
  compileHarnessCases,
  type ExecuteEnvelope,
  executeEnvelopeForWorkflow,
  toAgentSlug as specAgentSlug,
  withJsonRenderHappyAssertions,
} from '@/lib/agent-builder/agent-spec'
import { applyAgentBuilderPatch } from '@/lib/agent-builder/apply-patch'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { freezeAgentGraphs } from '@/lib/agent-builder/graph-freeze'
import { collectSpecGraphIssues, ownedGraphHash } from '@/lib/agent-builder/graph-gate'
import { stampedAgentHasThinking } from '@/lib/agent-builder/graph-stamp'
import {
  type AgentTestCasesResult,
  buildHarnessReport,
  preservedHarnessFields,
} from '@/lib/agent-builder/harness-result'
import {
  type HarnessRun,
  isHarnessAbortError,
  isHarnessStreamProtocolError,
  runHarnessCase,
} from '@/lib/agent-builder/harness-run'
import {
  assignOwnedWorkflowsToSpecApis,
  loadActiveAgentWorkflows,
} from '@/lib/agent-builder/linked-workflows'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import { populateSpecWorkflow } from '@/lib/agent-builder/populate-spec-workflow'
import { buildWorkflowExecuteCurl } from '@/lib/agent-builder/response-mapping'
import { finalizeAgentBuilderWorkflows } from '@/lib/agent-builder/sanitize-built-workflow'
import { requireConfirmedAgentSpec } from '@/lib/agent-builder/spec-store'
import {
  bindDependsOn,
  fillDummyInputs,
  judgeCompiledHarnessCase,
  stampSuiteToken,
  workflowForCase,
} from '@/lib/agent-builder/suite-judge'
import {
  buildHarnessFixPrompt,
  buildHarnessRepairPrompt,
  MAX_TEST_HARNESS_FIX_ROUNDS,
  TEST_HARNESS_DISABLED_TOOLS,
  type TestHarnessPromptParams,
} from '@/lib/agent-builder/workflow-build-prompts'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { ensureWorkspaceFileFolderPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import { uploadWorkspaceFile } from '@/lib/uploads/contexts/workspace/file-manager'
import { performFullDeploy } from '@/lib/workflows/orchestration/deploy'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderTestHarness')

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
  executionId?: string
  runState?: 'draft' | 'deployed'
}

type AgentBuilderTestCasesPayload = AgentTestCasesResult

type RunTestHarnessPassParams = TestHarnessPromptParams & {
  agentId: string
  userId: string
  workspaceId: string
  userPermission: string
  spec: AgentSpec
  cookieHeader?: string
  userEmail?: string
  signal?: AbortSignal
  onEvent?: (event: LocalCopilotStreamEvent) => void
}

type HarnessSuiteCase = CompiledHarnessCase & {
  workflowId: string
  input: Record<string, unknown>
  envelope: ExecuteEnvelope
  fillError?: string
  suiteToken?: string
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

async function applyProposedPatch(params: {
  patchId: string
  userId: string
  workspaceId: string
  workflowId: string
  allowedWorkflowIds: string[]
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
      ...(previous.stream
        ? {
            stream: previous.stream,
            ...(previous.includeSteps ? { includeSteps: previous.includeSteps } : {}),
            ...(previous.includeThinking ? { includeThinking: previous.includeThinking } : {}),
            ...(previous.includeToolCalls ? { includeToolCalls: previous.includeToolCalls } : {}),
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
        (item) => item.expectedFailure !== true && item.statusCode >= 200 && item.statusCode < 300
      ) ?? [...owned].reverse()[0]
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

  const folderSegments = ['agent-builder', specAgentSlug(agent.agentName)]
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
      `${specAgentSlug(agent.agentName)}-response.json`,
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
      `${specAgentSlug(agent.agentName)}-${specAgentSlug(linked.workflowName)}-${linked.workflowId.slice(-6)}-response.json`,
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

function emitHarnessText(
  onEvent: ((event: LocalCopilotStreamEvent) => void) | undefined,
  content: string
) {
  onEvent?.({ type: 'text_delta', content: `${content}\n` })
}

function ownedWorkflows(params: RunTestHarnessPassParams): Array<{ id: string; name: string }> {
  return [{ id: params.workflowId, name: params.agentName }, ...(params.linkedWorkflows ?? [])]
}

async function collectGraphIssues(
  params: RunTestHarnessPassParams
): Promise<Array<{ workflowId: string; name: string; issues: string[] }>> {
  return collectSpecGraphIssues({
    spec: params.spec,
    workspaceId: params.workspaceId,
    primaryWorkflowId: params.workflowId,
    workflowIds: ownedWorkflows(params).map((workflow) => workflow.id),
  })
}

async function repairOwnedGraphIssues(
  params: RunTestHarnessPassParams,
  graphIssues: Array<{ workflowId: string; name: string; issues: string[] }>
): Promise<{ summary: string; editCount: number }> {
  emitHarnessText(params.onEvent, 'Repairing workflows before the suite runs.')
  const assigned = assignOwnedWorkflowsToSpecApis(
    params.spec.workflows.map((workflow) => workflow.name),
    ownedWorkflows(params),
    params.workflowId
  )
  for (const issue of graphIssues) {
    if (issue.workflowId === params.workflowId) continue
    const specName =
      assigned.find((entry) => entry.workflowId === issue.workflowId)?.specName ?? issue.name
    await populateSpecWorkflow({
      specName,
      workflowId: issue.workflowId,
      primaryWorkflowId: params.workflowId,
      userId: params.userId,
      workspaceId: params.workspaceId,
      userPermission: params.userPermission,
      specJson: params.specJson ?? JSON.stringify(params.spec),
      specWorkflowInventory: '',
      prdContent: params.prdContent,
      issues: issue.issues,
      onEvent: params.onEvent,
      restrictWorkflowIds: ownedWorkflows(params).map((workflow) => workflow.id),
      signal: params.signal,
    })
  }
  params.signal?.throwIfAborted()
  await reloadOwnedWorkflows(params)
  const remaining = await collectGraphIssues(params)
  const primaryIssues = remaining.filter((issue) => issue.workflowId === params.workflowId)
  if (primaryIssues.length === 0) return { summary: '', editCount: 0 }
  const repair = await runCopilotHarnessTurn(
    params,
    buildHarnessRepairPrompt({ ...params, graphIssues: primaryIssues })
  )
  await reloadOwnedWorkflows(params)
  return { summary: repair.summary, editCount: repair.editCount }
}

function resolveCaseWorkflow(
  sample: CompiledHarnessCase,
  params: RunTestHarnessPassParams
): { workflowId: string } | { error: string } {
  const owned = ownedWorkflows(params)
  const assigned = assignOwnedWorkflowsToSpecApis(
    params.spec.workflows.map((workflow) => workflow.name),
    owned,
    params.workflowId
  )
  const match = assigned.find(
    (entry) => entry.specName.trim().toLowerCase() === sample.workflowName.trim().toLowerCase()
  )
  if (match) return { workflowId: match.workflowId }
  return {
    error: `Spec workflow "${sample.workflowName}" is missing from the owned graphs.`,
  }
}

async function loadHarnessGraph(
  workflowId: string
): Promise<{ blocks: unknown; edges: unknown } | null> {
  const loaded = await loadWorkflowFromNormalizedTables(workflowId)
  if (!loaded) return null
  return { blocks: loaded.blocks, edges: loaded.edges }
}

async function compileSuiteCases(params: RunTestHarnessPassParams): Promise<HarnessSuiteCase[]> {
  const compiled = compileHarnessCases(params.spec)
  const token = `t${Date.now().toString(36)}`
  const graphs = new Map<string, { blocks: unknown; edges: unknown } | null>()
  const suite: HarnessSuiteCase[] = []
  for (const sample of compiled) {
    const workflow = workflowForCase(params.spec, sample)
    const resolved = resolveCaseWorkflow(sample, params)
    if ('error' in resolved) {
      suite.push({
        ...sample,
        workflowId: params.workflowId,
        input: sample.input,
        envelope: executeEnvelopeForWorkflow(workflow),
        fillError: resolved.error,
        description: `${sample.description} ${resolved.error}`,
      })
      continue
    }
    if (!graphs.has(resolved.workflowId)) {
      graphs.set(resolved.workflowId, await loadHarnessGraph(resolved.workflowId))
    }
    const graph = graphs.get(resolved.workflowId) ?? null
    const envelope = executeEnvelopeForWorkflow(workflow, graph ?? undefined)
    const assertions = withJsonRenderHappyAssertions(
      sample.assertions,
      workflow,
      graph,
      sample.kind
    ).filter((assertion) => {
      if (assertion.type !== 'thinkingPresent') return true
      const blocks =
        graph && isRecord(graph.blocks)
          ? Object.values(graph.blocks).flatMap((block) =>
              isRecord(block) && typeof block.type === 'string'
                ? [{ type: block.type, subBlocks: block.subBlocks }]
                : []
            )
          : []
      return stampedAgentHasThinking(blocks)
    })
    const filled = await fillDummyInputs({
      workflow,
      sample,
      workspaceId: params.workspaceId,
      userId: params.userId,
      agentSlug: specAgentSlug(params.agentName),
    })
    if (filled.error) {
      suite.push({
        ...sample,
        assertions,
        workflowId: resolved.workflowId,
        input: filled.input,
        envelope,
        fillError: filled.error,
        description: `${sample.description} ${filled.error}`,
      })
      continue
    }
    suite.push({
      ...sample,
      assertions,
      workflowId: resolved.workflowId,
      input: stampSuiteToken(filled.input, token),
      envelope,
      suiteToken: token,
    })
  }
  return suite
}

async function reloadOwnedWorkflows(params: RunTestHarnessPassParams): Promise<void> {
  const [row] = await db
    .select({ workflowIds: agentBuilder.workflowIds })
    .from(agentBuilder)
    .where(eq(agentBuilder.id, params.agentId))
    .limit(1)
  const ids = Array.from(
    new Set([
      params.workflowId,
      ...(row?.workflowIds ?? []),
      ...(params.linkedWorkflows ?? []).map((item) => item.id),
    ])
  )
  const finalizedWorkflowIds = await finalizeAgentBuilderWorkflows({
    primaryWorkflowId: params.workflowId,
    workflowIds: ids,
  })
  await db
    .update(agentBuilder)
    .set({ workflowIds: finalizedWorkflowIds })
    .where(eq(agentBuilder.id, params.agentId))
  params.linkedWorkflows = await loadActiveAgentWorkflows(
    params.workspaceId,
    finalizedWorkflowIds.filter((id) => id !== params.workflowId)
  )
}

async function judgeHarnessRuns(params: {
  suite: HarnessSuiteCase[]
  runs: HarnessRun[]
  editCount?: number
}): Promise<HarnessTestCase[]> {
  // liveToken for chained cases is the earlier obtained wire body or suite token.
  const testCases: HarnessTestCase[] = []
  for (let i = 0; i < params.suite.length; i++) {
    const sample = params.suite[i]
    if (!sample) continue
    const run =
      params.runs[i] ??
      ({
        workflowId: sample.workflowId,
        input: sample.input,
        success: false,
        output: { error: 'The harness did not run this case.' },
        error: 'The harness did not run this case.',
        statusCode: 500,
        outputBody: JSON.stringify({ error: 'The harness did not run this case.' }, null, 2),
        responseStyle: 'sync',
        runState: 'draft',
        streamSections: [],
        thinkingSeen: false,
        toolCallsSeen: false,
      } satisfies HarnessRun)
    const liveToken = sample.dependsOn ? sample.suiteToken : undefined
    const didNotRun = params.runs[i] === undefined
    const judged = sample.fillError
      ? {
          passed: false,
          error: sample.fillError,
          expectedStatus: sample.expectedStatus,
          expectedResult: sample.expectedResult,
        }
      : didNotRun
        ? {
            passed: false,
            error: 'The harness did not run this case.',
            expectedStatus: sample.expectedStatus,
            expectedResult: sample.expectedResult,
          }
        : judgeCompiledHarnessCase({
            sample,
            run,
            liveToken: sample.dependsOn ? liveToken : undefined,
          })
    testCases.push({
      index: i + 1,
      title: sample.title,
      description: sample.description,
      inputPayload: JSON.stringify(run.input, null, 2),
      statusCode: run.statusCode,
      outputBody: run.outputBody,
      inputFilePath: '',
      outputFilePath: '',
      workflowId: run.workflowId,
      status: 'ran',
      expectedFailure: judged.expectedStatus === 'non-2xx',
      expectedStatus: judged.expectedStatus,
      expectedResult: judged.expectedResult,
      passed: judged.passed,
      error: judged.error,
      fixAttempted: (params.editCount ?? 0) > 0 && !judged.passed,
      ...(run.executionId ? { executionId: run.executionId } : {}),
      runState: run.runState,
    })
  }
  return testCases
}

function leftoversFromJudged(
  judged: HarnessTestCase[]
): Array<{ title: string; expected: string; obtained: string; workflowId: string }> {
  return judged.flatMap((item) => {
    if (item.passed !== false) return []
    return [
      {
        title: item.title,
        expected: `${item.expectedStatus ?? '2xx'}: ${item.expectedResult ?? item.description}`,
        obtained: `HTTP ${item.statusCode} ${item.runState ?? 'draft'}${
          item.executionId ? ` execution ${item.executionId}` : ''
        }: ${item.outputBody}`,
        workflowId: item.workflowId,
      },
    ]
  })
}

async function runCopilotHarnessTurn(
  params: RunTestHarnessPassParams,
  message: string,
  workflowId = params.workflowId
): Promise<{
  summary: string
  editCount: number
  changed: boolean
  editedWorkflowIds: string[]
}> {
  const patchIds: Array<{ patchId: string; workflowId: string }> = []
  const editedWorkflowIds = new Set<string>()
  const createdWorkflowIds: string[] = []
  let summary = ''
  let editCount = 0
  let redeployError: string | null = null

  try {
    for await (const event of runLocalCopilotAgent({
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId,
      message,
      userPermission: params.userPermission,
      config: getAgentBuilderModelConfig(),
      disabledTools: [...TEST_HARNESS_DISABLED_TOOLS],
      forceServerWorkflowRuns: true,
      restrictWorkflowIds: ownedWorkflows(params).map((workflow) => workflow.id),
      signal: params.signal,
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
          allowedWorkflowIds: ownedWorkflows(params).map((workflow) => workflow.id),
        })
        editedWorkflowIds.add(patchWorkflowId)
      } else if (event.type === 'tool_call_start' && event.toolName === 'edit_workflow') {
        editCount += 1
        editedWorkflowIds.add(
          typeof event.args?.workflowId === 'string' && event.args.workflowId.trim()
            ? event.args.workflowId.trim()
            : params.workflowId
        )
      } else if (event.type === 'tool_call_result' && event.toolName === 'create_workflow') {
        if (event.success && isRecord(event.output)) {
          const createdId =
            typeof event.output.workflowId === 'string' ? event.output.workflowId.trim() : ''
          if (createdId) createdWorkflowIds.push(createdId)
        }
      } else if (event.type === 'tool_call_result' && event.toolName === 'edit_workflow') {
        if (event.success) {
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
              redeployError =
                redeploy.error ??
                `Could not redeploy workflow ${editedWorkflowId} after a harness fix.`
              throw new Error(redeployError)
            }
          }
        }
      }
    }
  } catch (error) {
    if (isHarnessAbortError(error, params.signal)) throw error
    const messageText = error instanceof Error ? error.message : String(error)
    if (redeployError) throw error
    summary += `\n${messageText}`
    logger.warn('Test harness Copilot turn threw', {
      workflowId: params.workflowId,
      error: messageText,
    })
  }

  if (createdWorkflowIds.length > 0) {
    const [row] = await db
      .select({ workflowIds: agentBuilder.workflowIds })
      .from(agentBuilder)
      .where(eq(agentBuilder.id, params.agentId))
      .limit(1)
    await db
      .update(agentBuilder)
      .set({
        workflowIds: Array.from(
          new Set([params.workflowId, ...(row?.workflowIds ?? []), ...createdWorkflowIds])
        ),
      })
      .where(eq(agentBuilder.id, params.agentId))
    await reloadOwnedWorkflows(params)
  }

  return {
    summary,
    editCount,
    changed: editCount > 0 || patchIds.length > 0,
    editedWorkflowIds: Array.from(editedWorkflowIds),
  }
}

async function runHarnessSuite(
  params: RunTestHarnessPassParams,
  suite: HarnessSuiteCase[]
): Promise<HarnessRun[]> {
  const obtainedByCaseId = new Map<string, unknown>()
  const runs: HarnessRun[] = []
  for (const sample of suite) {
    params.signal?.throwIfAborted()
    if (sample.fillError) {
      const output = { error: sample.fillError }
      runs.push({
        workflowId: sample.workflowId,
        input: sample.input,
        success: false,
        output,
        error: sample.fillError,
        statusCode: 500,
        outputBody: JSON.stringify(output, null, 2),
        responseStyle: workflowForCase(params.spec, sample).responseStyle,
        runState: params.deployed ? 'deployed' : 'draft',
        streamSections: [],
        thinkingSeen: false,
        toolCallsSeen: false,
      })
      continue
    }
    const bound = bindDependsOn(sample.input, sample.dependsOn, obtainedByCaseId)
    if (bound.error) {
      const output = { error: bound.error }
      runs.push({
        workflowId: sample.workflowId,
        input: sample.input,
        success: false,
        output,
        error: bound.error,
        statusCode: 500,
        outputBody: JSON.stringify(output, null, 2),
        responseStyle: workflowForCase(params.spec, sample).responseStyle,
        runState: params.deployed ? 'deployed' : 'draft',
        streamSections: [],
        thinkingSeen: false,
        toolCallsSeen: false,
      })
      continue
    }
    const input = bound.input
    const workflow = workflowForCase(params.spec, sample)
    const run = await runHarnessCase({
      workflowId: sample.workflowId,
      input,
      deployed: params.deployed,
      responseStyle: workflow.responseStyle,
      envelope: sample.envelope,
      cookieHeader: params.cookieHeader,
      curlCommand: params.curlCommand,
      userEmail: params.userEmail,
      signal: params.signal,
      onEvent: params.onEvent,
    })
    runs.push(run)
    obtainedByCaseId.set(sample.id, run.output)
  }
  return runs
}

function graphIssueText(issues: Array<{ name: string; issues: string[] }>): string {
  return issues.flatMap((item) => item.issues.map((issue) => `${item.name}: ${issue}`)).join(' ')
}

async function compileDraftSuite(params: RunTestHarnessPassParams): Promise<HarnessSuiteCase[]> {
  return (await compileSuiteCases(params)).filter((sample) => {
    if (params.deployed) return true
    return workflowForCase(params.spec, sample).responseStyle !== 'async'
  })
}

async function freezeHarnessGraphs(params: RunTestHarnessPassParams) {
  return freezeAgentGraphs({
    spec: params.spec,
    workspaceId: params.workspaceId,
    userId: params.userId,
    sessionId: params.userId,
    agentId: params.agentId,
    primaryWorkflowId: params.workflowId,
    workflowIds: ownedWorkflows(params).map((workflow) => workflow.id),
  })
}

/**
 * Server-owned harness: keep repairing graph issues and leftover cases in one
 * loop until the suite passes, a round stalls twice, or the round cap is hit.
 */
async function runTestHarnessPass(params: RunTestHarnessPassParams): Promise<{
  suite: HarnessSuiteCase[]
  runs: HarnessRun[]
  summary: string
  editCount: number
  abortedReason: string | null
  judged: HarnessTestCase[]
  capReached: boolean
}> {
  let editCount = 0
  let summary = ''
  let abortedReason: string | null = null
  let capReached = false
  let fixRounds = 0
  let repairRetry = false
  let leftoverRetry = false
  let suite: HarnessSuiteCase[] = []
  let runs: HarnessRun[] = []
  let judged: HarnessTestCase[] = []

  const seenHashes = new Set<string>()
  let frozen = await freezeHarnessGraphs(params)
  let graphIssues = frozen.issues
  seenHashes.add(await ownedGraphHash(ownedWorkflows(params).map((workflow) => workflow.id)))

  while (!abortedReason) {
    params.signal?.throwIfAborted()
    if (graphIssues.length > 0) {
      if (fixRounds >= MAX_TEST_HARNESS_FIX_ROUNDS) {
        capReached = true
        abortedReason = graphIssueText(graphIssues)
        break
      }
      const beforeHash = await ownedGraphHash(ownedWorkflows(params).map((workflow) => workflow.id))
      const repaired = await repairOwnedGraphIssues(params, graphIssues)
      summary += repaired.summary
      editCount += repaired.editCount
      if (repairRetry) {
        const primaryIssues = graphIssues.filter((issue) => issue.workflowId === params.workflowId)
        if (primaryIssues.length > 0) {
          const retry = await runCopilotHarnessTurn(
            params,
            buildHarnessRepairPrompt({ ...params, graphIssues: primaryIssues, retry: true })
          )
          summary += retry.summary
          editCount += retry.editCount
          await reloadOwnedWorkflows(params)
        }
      }
      frozen = await freezeHarnessGraphs(params)
      graphIssues = frozen.issues
      const afterHash = await ownedGraphHash(ownedWorkflows(params).map((workflow) => workflow.id))
      fixRounds += 1
      if (graphIssues.length === 0) {
        repairRetry = false
        seenHashes.add(afterHash)
        continue
      }
      if (afterHash === beforeHash || seenHashes.has(afterHash)) {
        if (!repairRetry) {
          repairRetry = true
          continue
        }
        abortedReason = graphIssueText(graphIssues)
        break
      }
      seenHashes.add(afterHash)
      repairRetry = false
      continue
    }

    suite = await compileDraftSuite(params)
    emitHarnessText(
      params.onEvent,
      runs.length === 0
        ? `Running ${suite.length} test cases.`
        : `Rerunning ${suite.length} test cases.`
    )
    runs = suite.length > 0 ? await runHarnessSuite(params, suite) : []
    judged = await judgeHarnessRuns({ suite, runs, editCount })
    const leftovers = leftoversFromJudged(judged)
    if (leftovers.length === 0) break

    if (fixRounds >= MAX_TEST_HARNESS_FIX_ROUNDS) {
      capReached = true
      abortedReason = 'The test harness stopped after the repair round cap.'
      break
    }

    emitHarnessText(params.onEvent, 'Fixing leftover test cases.')
    const beforeHash = await ownedGraphHash(ownedWorkflows(params).map((workflow) => workflow.id))
    const leftoverWorkflowIds = Array.from(new Set(leftovers.map((item) => item.workflowId)))
    let leftoverChanged = false
    const leftoverEditedIds = new Set<string>()
    const runLeftoverFixes = async (retry: boolean) => {
      leftoverChanged = false
      leftoverEditedIds.clear()
      for (const leftoverWorkflowId of leftoverWorkflowIds) {
        const leftoverFailures = leftovers.filter((item) => item.workflowId === leftoverWorkflowId)
        const fix = await runCopilotHarnessTurn(
          { ...params, workflowId: leftoverWorkflowId },
          buildHarnessFixPrompt({
            ...params,
            workflowId: leftoverWorkflowId,
            leftoverFailures,
            retry,
          }),
          leftoverWorkflowId
        )
        summary += fix.summary
        editCount += fix.editCount
        leftoverChanged = leftoverChanged || fix.changed
        for (const editedId of fix.editedWorkflowIds) leftoverEditedIds.add(editedId)
      }
    }
    await runLeftoverFixes(leftoverRetry)
    await reloadOwnedWorkflows(params)
    frozen = await freezeHarnessGraphs(params)
    graphIssues = frozen.issues
    if (graphIssues.length > 0) {
      leftoverRetry = false
      fixRounds += 1
      continue
    }
    if (params.deployed) {
      const redeployIds = new Set([
        ...leftoverEditedIds,
        ...ownedWorkflows(params).map((workflow) => workflow.id),
      ])
      for (const workflowId of redeployIds) {
        const redeploy = await performFullDeploy({
          workflowId,
          userId: params.userId,
        })
        if (!redeploy.success) {
          abortedReason =
            redeploy.error ?? `Could not redeploy workflow ${workflowId} after a harness fix.`
          break
        }
      }
      if (abortedReason) break
    }
    const afterHash = await ownedGraphHash(ownedWorkflows(params).map((workflow) => workflow.id))
    if (!leftoverChanged || afterHash === beforeHash || seenHashes.has(afterHash)) {
      if (!leftoverRetry) {
        leftoverRetry = true
        continue
      }
      abortedReason = leftovers.every((item) => isHarnessStreamProtocolError(item.obtained))
        ? 'The test harness could not read the execute stream.'
        : leftoverChanged
          ? 'The test harness stopped because the graph hash did not change.'
          : 'The test harness stopped because the leftover cases were not edited.'
      break
    }
    seenHashes.add(afterHash)
    leftoverRetry = false
    fixRounds += 1
  }

  if (suite.length === 0 || judged.length === 0) {
    suite = await compileDraftSuite(params)
    judged = await judgeHarnessRuns({ suite, runs, editCount })
  }

  return { suite, runs, summary, editCount, abortedReason, judged, capReached }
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
  suite: HarnessSuiteCase[]
  runs: HarnessRun[]
  judged?: HarnessTestCase[]
  error?: string
  editCount?: number
  capReached?: boolean
}): Promise<AgentBuilderTestCasesPayload> {
  const judged =
    params.judged ??
    (await judgeHarnessRuns({
      suite: params.suite,
      runs: params.runs,
      editCount: params.editCount,
    }))

  const agentSlug = specAgentSlug(params.agentName)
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

  for (const linked of params.linkedWorkflows ?? []) {
    if (params.runs.length === 0) break
    if (params.runs.some((run) => run.workflowId === linked.id)) continue
    const index = testCases.length + 1
    const outputBody = JSON.stringify(
      { error: `Linked workflow ${linked.name} was not run.` },
      null,
      2
    )
    testCases.push({
      index,
      title: `Run ${linked.name}`,
      description: `Run the PRD cases for ${linked.name}.`,
      inputPayload: '{}',
      statusCode: 500,
      outputBody,
      inputFilePath: '',
      outputFilePath: '',
      workflowId: linked.id,
      status: 'ran',
      expectedFailure: false,
      expectedStatus: '2xx',
      expectedResult: `PRD cases on ${linked.name}`,
      passed: false,
      error: `Linked workflow ${linked.name} was not run.`,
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
    capReached: params.capReached === true,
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
  cookieHeader?: string
  userEmail?: string
  signal?: AbortSignal
  onEvent?: (event: LocalCopilotStreamEvent) => void
}): Promise<AgentBuilderTestCasesPayload> {
  const curlCommand = params.curlCommand ?? ''
  const deployed = params.deployed === true
  try {
    const loaded = await requireConfirmedAgentSpec({
      workspaceId: params.workspaceId,
      prdPath: params.prdPath,
      agentName: params.agentName,
      agentId: params.agentId,
    })
    const spec = loaded.stored.spec
    const prdContent = loaded.markdown
    const frozen = await freezeAgentGraphs({
      spec,
      workspaceId: params.workspaceId,
      userId: params.userId,
      sessionId: params.userId,
      agentId: params.agentId,
      primaryWorkflowId: params.workflowId,
      workflowIds: [params.workflowId, ...(params.workflowIds ?? [])],
    })
    await db
      .update(agentBuilder)
      .set({ workflowIds: frozen.workflowIds })
      .where(eq(agentBuilder.id, params.agentId))
    const linkedWorkflows = await loadActiveAgentWorkflows(
      params.workspaceId,
      frozen.workflowIds.filter((id) => id !== params.workflowId)
    )
    return await runAndPersistTestHarness({
      agentId: params.agentId,
      workspaceId: params.workspaceId,
      userId: params.userId,
      userPermission: params.userPermission,
      agentName: params.agentName,
      workflowId: params.workflowId,
      goals: params.goals,
      spec,
      prdContent,
      specJson: JSON.stringify(spec),
      prdToolsSection: spec.tools.join(', '),
      connectedCredentialsSummary: await connectedCredentialsSummary(
        params.workspaceId,
        params.userId
      ),
      curlCommand,
      deployed,
      linkedWorkflows,
      cookieHeader: params.cookieHeader,
      userEmail: params.userEmail,
      signal: params.signal,
      onEvent: params.onEvent,
    })
  } catch (error) {
    if (isHarnessAbortError(error, params.signal)) throw error
    const message = getErrorMessage(error, 'The test harness failed.')
    return persistTestHarnessResult({
      agentId: params.agentId,
      workspaceId: params.workspaceId,
      userId: params.userId,
      agentName: params.agentName,
      workflowId: params.workflowId,
      curlCommand,
      linkedWorkflows: [],
      suite: [],
      runs: [],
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
  const draftAsyncOnly =
    params.deployed !== true && outcome.suite.length === 0 && !outcome.abortedReason
  const error =
    outcome.abortedReason ??
    (outcome.runs.length === 0 && !draftAsyncOnly
      ? 'The test harness did not run any workflow cases.'
      : undefined)
  return persistTestHarnessResult({
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    userId: params.userId,
    agentName: params.agentName,
    workflowId: params.workflowId,
    curlCommand: params.curlCommand,
    linkedWorkflows: params.linkedWorkflows,
    deployed: params.deployed,
    suite: outcome.suite,
    runs: outcome.runs,
    judged: outcome.judged,
    error,
    editCount: outcome.editCount,
    capReached: outcome.capReached,
  })
}
