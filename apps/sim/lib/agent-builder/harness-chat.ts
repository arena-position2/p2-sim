import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq } from 'drizzle-orm'
import { compileAgentSpec, extractJsonObject } from '@/lib/agent-builder/agent-spec'
import { applyAgentBuilderPatch } from '@/lib/agent-builder/apply-patch'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import {
  type AgentHarnessChatMessage,
  type AgentTestCasesResult,
  clearedTestCasesResult,
  preservedHarnessFields,
} from '@/lib/agent-builder/harness-result'
import { isHarnessAbortError } from '@/lib/agent-builder/harness-run'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import { loadAgentSpec, saveAgentSpec } from '@/lib/agent-builder/spec-store'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import { runAgentTestHarness } from '@/lib/agent-builder/test-harness'
import { specApiContractLines } from '@/lib/agent-builder/workflow-build-prompts'
import { isBareWorkflowShell } from '@/lib/agent-builder/workflow-shell'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import {
  appendMessage,
  createConversation,
  getMessages,
} from '@/local-copilot/lib/persistence/store'
import type { LocalCopilotMessageContent, LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderHarnessChat')
const UPDATED_PRD_START = '<UPDATED_PRD>'
const UPDATED_PRD_END = '</UPDATED_PRD>'
const UPDATED_CASES_START = '<UPDATED_TEST_CASES>'
const UPDATED_CASES_END = '</UPDATED_TEST_CASES>'

interface HarnessChatTurnParams {
  agentId: string
  workspaceId: string
  userId: string
  userPermission: string
  message: string
  cookieHeader?: string
  userEmail?: string
  signal?: AbortSignal
  onEvent?: (event: LocalCopilotStreamEvent) => void
}

function extractTagged(raw: string, start: string, end: string): string | null {
  const startIdx = raw.indexOf(start)
  if (startIdx === -1) return null
  const endIdx = raw.indexOf(end, startIdx + start.length)
  const body =
    endIdx === -1
      ? raw.slice(startIdx + start.length).trim()
      : raw.slice(startIdx + start.length, endIdx).trim()
  return body.length > 0 ? body : null
}

function stripTagged(raw: string): string {
  return raw
    .replace(new RegExp(`${UPDATED_PRD_START}[\\s\\S]*?${UPDATED_PRD_END}`, 'g'), '')
    .replace(new RegExp(`${UPDATED_CASES_START}[\\s\\S]*?${UPDATED_CASES_END}`, 'g'), '')
    .trim()
}

function interpretChatArtifacts(assistantText: string): { updatedPrd: string | null } {
  return { updatedPrd: extractTagged(assistantText, UPDATED_PRD_START, UPDATED_PRD_END) }
}

function serializeChat(rows: Awaited<ReturnType<typeof getMessages>>): AgentHarnessChatMessage[] {
  return rows
    .filter((row) => row.role === 'user' || row.role === 'assistant')
    .map((row) => {
      const content = row.content as LocalCopilotMessageContent
      return {
        id: row.id,
        role: row.role as 'user' | 'assistant',
        text: content.text ?? '',
        createdAt: row.createdAt.toISOString(),
      }
    })
}

function asTestCasesResult(
  value: AgentTestCasesResult | null | undefined
): AgentTestCasesResult | null {
  return value ?? null
}

const HARNESS_CHAT_DISABLED_TOOLS = [
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
] as const

function isSuiteRerunRequest(message: string): boolean {
  const text = message.trim().toLowerCase()
  if (!text) return false
  if (/^(re-?run|re-?test)(\s+(the\s+)?(tests?|test cases|suite|cases))?\.?$/.test(text)) {
    return true
  }
  if (/^(please\s+)?(re-?)?run(\s+(the\s+)?)?(owned\s+)?(workflows?|agents?)\.?$/.test(text)) {
    return true
  }
  return (
    (/\b(re-?run|re-?test|retry)\b/.test(text) &&
      /\b(tests?|test cases|suite|cases|workflows?|agents?)\b/.test(text)) ||
    /\brun\b[\s\S]{0,40}\b(the\s+)?(test cases|suite|workflows|agents)\b/.test(text)
  )
}

function isHarnessFixRequest(message: string): boolean {
  return /\b(fix|repair)\b/.test(message.trim().toLowerCase())
}

function suiteReply(result: AgentTestCasesResult | null): string {
  const harness = result?.harness
  if (!harness) return 'The test suite did not produce a report.'
  const lines = [`Reran the test suite: ${harness.passed} passed, ${harness.failed} failed.`]
  for (const item of harness.leftover) {
    lines.push(`- ${item.title}${item.error ? `: ${item.error}` : ''}`)
  }
  return lines.join('\n')
}

async function runOwnedHarnessSuite(params: {
  agent: {
    id: string
    agentName: string
    goals: string
    status: string
    workflowId: string | null
    prdPath: string | null
    deployResult: {
      curlCommand?: string | null
      linkedWorkflows?: Array<{ curlCommand?: string | null }>
    } | null
  }
  workspaceId: string
  userId: string
  userPermission: string
  workflowIds: string[]
  cookieHeader?: string
  userEmail?: string
  signal?: AbortSignal
  onEvent?: (event: LocalCopilotStreamEvent) => void
}): Promise<AgentTestCasesResult> {
  if (!params.agent.workflowId) throw new Error('Workflow has not been created for this agent yet')
  const deployed =
    params.agent.status === 'DEPLOYED' && Boolean(params.agent.deployResult?.curlCommand?.trim())
  return runAgentTestHarness({
    agentId: params.agent.id,
    workspaceId: params.workspaceId,
    userId: params.userId,
    userPermission: params.userPermission,
    agentName: params.agent.agentName,
    goals: params.agent.goals,
    workflowId: params.agent.workflowId,
    workflowIds: params.workflowIds,
    prdPath: params.agent.prdPath ?? null,
    curlCommand: deployed
      ? joinDeployCurls({
          curlCommand: params.agent.deployResult?.curlCommand ?? null,
          linkedWorkflows: params.agent.deployResult?.linkedWorkflows ?? [],
        })
      : null,
    deployed,
    cookieHeader: params.cookieHeader,
    userEmail: params.userEmail,
    signal: params.signal,
    onEvent: params.onEvent,
  })
}

/** Loads the harness chat transcript for Agent and Test. */
export async function loadHarnessChat(params: {
  agentId: string
  workspaceId: string
}): Promise<{ conversationId: string | null; messages: AgentHarnessChatMessage[] }> {
  const [agent] = await db
    .select()
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  const previous = asTestCasesResult(agent?.testCasesResult)
  const conversationId = previous?.harnessConversationId ?? null
  if (!conversationId) return { conversationId: null, messages: previous?.harnessChat ?? [] }
  return { conversationId, messages: serializeChat(await getMessages(conversationId)) }
}

/**
 * One harness chat turn: Copilot can run and edit owned workflows; a suite
 * rerun or a fix request also runs the server harness, which repairs leftovers.
 */
export async function runHarnessChatTurn(params: HarnessChatTurnParams): Promise<{
  conversationId: string
  messages: AgentHarnessChatMessage[]
  reply: string
  testCasesResult: AgentTestCasesResult | null
  needsRedeploy: boolean
}> {
  const [agent] = await db
    .select()
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  if (!agent) throw new Error('Agent not found')
  if (!agent.workflowId) throw new Error('Workflow has not been created for this agent yet')

  const previous = asTestCasesResult(agent.testCasesResult)
  let conversationId = previous?.harnessConversationId ?? null
  if (!conversationId) {
    const config = getAgentBuilderModelConfig()
    conversationId = await createConversation({
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId: agent.workflowId,
      title: `${agent.agentName} harness`,
      model: config.model,
      provider: config.provider,
    })
  }

  await db
    .update(agentBuilder)
    .set({
      testCasesResult: {
        docFilePath: previous?.docFilePath ?? '',
        docFileName: previous?.docFileName ?? '',
        docContent: previous?.docContent ?? '',
        testCases: previous?.testCases ?? [],
        harness: previous?.harness,
        ...preservedHarnessFields(previous),
        harnessConversationId: conversationId,
      },
    })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )

  await appendMessage({
    conversationId,
    role: 'user',
    content: { text: params.message },
  })

  const ownedIds = Array.from(
    new Set(
      [agent.workflowId, ...(Array.isArray(agent.workflowIds) ? agent.workflowIds : [])].filter(
        (id): id is string => Boolean(id)
      )
    )
  )

  try {
    params.signal?.throwIfAborted()
    return await runHarnessChatTurnWork({
      ...params,
      agent,
      previous,
      conversationId,
      ownedIds,
    })
  } catch (error) {
    if (!isHarnessAbortError(error, params.signal)) throw error
    await appendMessage({
      conversationId,
      role: 'assistant',
      content: { text: 'Stopped.' },
    })
    const chatMessages = serializeChat(await getMessages(conversationId))
    await db
      .update(agentBuilder)
      .set({
        testCasesResult: {
          docFilePath: previous?.docFilePath ?? '',
          docFileName: previous?.docFileName ?? '',
          docContent: previous?.docContent ?? '',
          testCases: previous?.testCases ?? [],
          harness: previous?.harness,
          ...preservedHarnessFields(previous),
          harnessChat: chatMessages,
          harnessConversationId: conversationId,
        },
      })
      .where(
        and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
      )
    return {
      conversationId,
      messages: chatMessages,
      reply: 'Stopped.',
      testCasesResult: previous,
      needsRedeploy: false,
    }
  }
}

async function runHarnessChatTurnWork(
  params: HarnessChatTurnParams & {
    agent: typeof agentBuilder.$inferSelect
    previous: AgentTestCasesResult | null
    conversationId: string
    ownedIds: string[]
  }
): Promise<{
  conversationId: string
  messages: AgentHarnessChatMessage[]
  reply: string
  testCasesResult: AgentTestCasesResult | null
  needsRedeploy: boolean
}> {
  const { agent, previous, conversationId, ownedIds } = params
  if (!agent.workflowId) throw new Error('Workflow has not been created for this agent yet')

  if (isSuiteRerunRequest(params.message)) {
    let testCasesResult: AgentTestCasesResult | null = previous
    try {
      testCasesResult = await runOwnedHarnessSuite({
        agent,
        workspaceId: params.workspaceId,
        userId: params.userId,
        userPermission: params.userPermission,
        workflowIds: ownedIds,
        cookieHeader: params.cookieHeader,
        userEmail: params.userEmail,
        signal: params.signal,
        onEvent: params.onEvent,
      })
    } catch (error) {
      if (isHarnessAbortError(error, params.signal)) throw error
      logger.warn('Harness chat could not rerun the test suite', {
        agentId: params.agentId,
        error: error instanceof Error ? error.message : 'unknown',
      })
    }
    const reply = suiteReply(testCasesResult)
    await appendMessage({
      conversationId,
      role: 'assistant',
      content: { text: reply },
    })
    const chatMessages = serializeChat(await getMessages(conversationId))
    const [latestRow] = await db
      .select({ testCasesResult: agentBuilder.testCasesResult })
      .from(agentBuilder)
      .where(
        and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
      )
      .limit(1)
    const latestResult = asTestCasesResult(latestRow?.testCasesResult) ?? testCasesResult
    if (latestResult) {
      await db
        .update(agentBuilder)
        .set({
          testCasesResult: {
            ...latestResult,
            harnessChat: chatMessages,
            harnessConversationId: conversationId,
          },
        })
        .where(
          and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
        )
    }
    return {
      conversationId,
      messages: chatMessages,
      reply,
      testCasesResult: latestResult,
      needsRedeploy: false,
    }
  }

  const workflows = await loadActiveAgentWorkflows(params.workspaceId, ownedIds)
  const loadedSpec = await loadAgentSpec({
    workspaceId: params.workspaceId,
    prdPath: agent.prdPath ?? null,
    agentName: agent.agentName,
    agentId: params.agentId,
  })
  const prdContent = loadedSpec?.markdown ?? ''
  const failedCases = (previous?.testCases ?? []).filter((item) => item.passed === false)
  const prompt = [
    `User request:\n${params.message}`,
    '',
    'You are the Agent Builder harness. Inspect the owned workflows and apply the user request.',
    'You may call create_workflow, edit_workflow, delete_workflow, run_workflow, get_workflow_run_options, user_table, and file tools.',
    'Run only owned workflows. A single run_workflow call is not the compiled test suite.',
    'If a run or a failing case shows a graph or mapping error, edit that owned workflow.',
    'The server reruns the test suite after you change a workflow or the spec, and after a fix request.',
    `Primary workflowId: ${agent.workflowId}`,
    `Owned workflows:\n${workflows.map((workflow) => `- ${workflow.name} (${workflow.id})`).join('\n')}`,
    'Edit, rename, or delete only those owned workflowIds.',
    'Call create_workflow only when the spec now names an execute API that has no owned workflowId.',
    'When you edit a workflow that is not the primary, pass that workflowId to edit_workflow.',
    ...specApiContractLines(loadedSpec ? JSON.stringify(loadedSpec.stored.spec) : undefined),
    previous?.harness
      ? `\nLast test report: ${previous.harness.passed} passed, ${previous.harness.failed} failed.`
      : '',
    failedCases.length
      ? `\nFailing cases:\n${failedCases
          .map(
            (item) =>
              `- ${item.index}. ${item.title}: ${item.error ?? 'failed'} (${item.workflowId ?? ''})`
          )
          .join('\n')}`
      : '',
    '',
    'If you change the contract, wrap the complete updated spec JSON in <UPDATED_PRD> tags.',
    'The server compiles cases from the confirmed spec. Reply with what you changed and what still fails.',
  ]
    .filter(Boolean)
    .join('\n')

  let assistantText = ''
  const proposedPatchIds: string[] = []
  const createdWorkflowIds: string[] = []
  let workflowEdited = false
  for await (const event of runLocalCopilotAgent({
    userId: params.userId,
    workspaceId: params.workspaceId,
    workflowId: agent.workflowId,
    message: prompt,
    userPermission: params.userPermission,
    config: getAgentBuilderModelConfig(),
    conversationId,
    persistLocally: false,
    forceServerWorkflowRuns: true,
    restrictWorkflowIds: ownedIds,
    disabledTools: [...HARNESS_CHAT_DISABLED_TOOLS],
    signal: params.signal,
    ...(agent.deployResult?.curlCommand ? { forceDeployedWorkflowRuns: true } : {}),
  })) {
    params.onEvent?.(event)
    if (event.type === 'text_delta' && event.content) assistantText += event.content
    else if (event.type === 'patch_proposed' && event.patchId) {
      proposedPatchIds.push(event.patchId)
      await applyAgentBuilderPatch({
        patchId: event.patchId,
        userId: params.userId,
        workspaceId: params.workspaceId,
        workflowId: event.workflowId || agent.workflowId || '',
        allowedWorkflowIds: [...ownedIds, ...createdWorkflowIds],
      })
    } else if (
      event.type === 'tool_call_result' &&
      (event.toolName === 'edit_workflow' || event.toolName === 'delete_workflow') &&
      event.success
    ) {
      workflowEdited = true
    } else if (
      event.type === 'tool_call_result' &&
      event.toolName === 'create_workflow' &&
      event.success &&
      event.output &&
      typeof event.output === 'object' &&
      typeof (event.output as { workflowId?: unknown }).workflowId === 'string'
    ) {
      createdWorkflowIds.push((event.output as { workflowId: string }).workflowId)
    }
  }

  for (const createdWorkflowId of createdWorkflowIds) {
    if (!(await isBareWorkflowShell(createdWorkflowId))) continue
    const populatePatches: string[] = []
    for await (const event of runLocalCopilotAgent({
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId: createdWorkflowId,
      message: [
        `Populate the linked Arena workflow (workflowId: ${createdWorkflowId}) for the agent "${agent.agentName}".`,
        `The primary workflowId is ${agent.workflowId}.`,
        'This workflow still has only a Start block. Add every block the PRD requires and wire it end-to-end.',
        `Pass workflowId ${createdWorkflowId} on every edit_workflow, get_workflow_context, and validate_workflow call.`,
        prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      userPermission: params.userPermission,
      config: getAgentBuilderModelConfig(),
      forceServerWorkflowRuns: true,
      restrictWorkflowIds: [...ownedIds, createdWorkflowId],
      signal: params.signal,
    })) {
      params.onEvent?.(event)
      if (event.type === 'text_delta' && event.content) assistantText += event.content
      else if (event.type === 'patch_proposed' && event.patchId) {
        populatePatches.push(event.patchId)
        await applyAgentBuilderPatch({
          patchId: event.patchId,
          userId: params.userId,
          workspaceId: params.workspaceId,
          workflowId: event.workflowId || createdWorkflowId,
          allowedWorkflowIds: [...ownedIds, createdWorkflowId],
        })
      }
    }
    if (populatePatches.length > 0) workflowEdited = true
  }

  const artifacts = interpretChatArtifacts(assistantText)

  let nextPrdPath = agent.prdPath
  let needsRedeploy = proposedPatchIds.length > 0 || createdWorkflowIds.length > 0 || workflowEdited
  if (artifacts.updatedPrd) {
    const compiled = compileAgentSpec(extractJsonObject(artifacts.updatedPrd))
    if (!compiled.ok) {
      throw new Error(compiled.errors.join(' ') || 'Updated spec did not compile.')
    }
    const saved = await saveAgentSpec({
      workspaceId: params.workspaceId,
      userId: params.userId,
      agentName: agent.agentName,
      agentId: params.agentId,
      spec: compiled.spec,
      confirmed: false,
      existingPrdPath: agent.prdPath ?? null,
    })
    nextPrdPath = saved.prdPath
    needsRedeploy = true
    await db
      .update(agentBuilder)
      .set({
        prdPath: nextPrdPath,
        requiredTools: compiled.spec.tools,
        ...(hasBuiltArtifact(agent)
          ? { staleFromStep: 'tools' as const }
          : { staleFromStep: null }),
      })
      .where(
        and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
      )
  }

  const [latest] = await db
    .select({ workflowIds: agentBuilder.workflowIds, workflowId: agentBuilder.workflowId })
    .from(agentBuilder)
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )
    .limit(1)
  const latestOwnedIds = Array.from(
    new Set([
      latest?.workflowId ?? agent.workflowId,
      ...(Array.isArray(latest?.workflowIds) ? latest.workflowIds : ownedIds),
      ...createdWorkflowIds,
    ])
  )
  const nextWorkflowIds = (await loadActiveAgentWorkflows(params.workspaceId, latestOwnedIds)).map(
    (workflow) => workflow.id
  )
  const reply = stripTagged(assistantText) || 'Updated the agent from your request.'
  await appendMessage({
    conversationId,
    role: 'assistant',
    content: { text: reply },
  })

  const chatMessages = serializeChat(await getMessages(conversationId))
  await db
    .update(agentBuilder)
    .set({
      prdPath: nextPrdPath,
      workflowIds: nextWorkflowIds,
      ...(needsRedeploy && !artifacts.updatedPrd ? { staleFromStep: 'test' as const } : {}),
      testCasesResult: {
        ...(needsRedeploy
          ? clearedTestCasesResult(previous, {
              needsWorkflowRepair: artifacts.updatedPrd ? true : previous?.needsWorkflowRepair,
            })
          : {
              docFilePath: previous?.docFilePath ?? '',
              docFileName: previous?.docFileName ?? '',
              docContent: previous?.docContent ?? '',
              testCases: previous?.testCases ?? [],
              harness: previous?.harness,
              ...preservedHarnessFields(previous),
            }),
        harnessChat: chatMessages,
        harnessConversationId: conversationId,
      },
    })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )

  let testCasesResult: AgentTestCasesResult | null = previous
  const shouldRerunSuite =
    !artifacts.updatedPrd && (needsRedeploy || isHarnessFixRequest(params.message))
  if (shouldRerunSuite) {
    try {
      testCasesResult = await runOwnedHarnessSuite({
        agent: { ...agent, prdPath: nextPrdPath },
        workspaceId: params.workspaceId,
        userId: params.userId,
        userPermission: params.userPermission,
        workflowIds: nextWorkflowIds,
        cookieHeader: params.cookieHeader,
        userEmail: params.userEmail,
        signal: params.signal,
        onEvent: params.onEvent,
      })
    } catch (error) {
      if (isHarnessAbortError(error, params.signal)) throw error
      logger.warn('Harness chat could not rerun the test suite', {
        agentId: params.agentId,
        error: error instanceof Error ? error.message : 'unknown',
      })
    }
  }

  logger.info('Completed agent builder harness chat turn', {
    agentId: params.agentId,
    workspaceId: params.workspaceId,
    conversationId,
    createdWorkflows: createdWorkflowIds.length,
  })

  return {
    conversationId,
    messages: chatMessages,
    reply,
    testCasesResult: artifacts.updatedPrd ? null : testCasesResult,
    needsRedeploy,
  }
}
