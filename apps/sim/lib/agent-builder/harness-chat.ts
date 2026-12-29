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
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import { loadAgentSpec, saveAgentSpec } from '@/lib/agent-builder/spec-store'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import { runAgentTestHarness } from '@/lib/agent-builder/test-harness'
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
 * One harness chat turn: Copilot tools can change workflows and APIs; the turn
 * can also rewrite the PRD or the test-case suite, then rerun the report.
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
  const workflows = await loadActiveAgentWorkflows(params.workspaceId, ownedIds)
  const loadedSpec = await loadAgentSpec({
    workspaceId: params.workspaceId,
    prdPath: agent.prdPath ?? null,
    agentName: agent.agentName,
  })
  const prdContent = loadedSpec?.markdown ?? ''
  const deployedCurls = joinDeployCurls({
    curlCommand: agent.deployResult?.curlCommand ?? null,
    linkedWorkflows: agent.deployResult?.linkedWorkflows ?? [],
  })
  const prompt = [
    'You are the Agent Builder harness. You have the same workflow, table, file, and run tools as Mothership.',
    'The user may ask to change PRD structure, workflows, APIs, or test cases. Inspect the current artifacts, decide what must change, and apply it.',
    'You may call create_workflow, edit_workflow, delete_workflow, user_table, run_workflow, and file tools.',
    `Primary workflowId: ${agent.workflowId}`,
    `Owned workflows:\n${workflows.map((workflow) => `- ${workflow.name} (${workflow.id})`).join('\n')}`,
    'Edit, rename, or delete only those owned workflowIds.',
    'Call create_workflow only when the PRD now names an execute API that has no owned workflowId.',
    'When you edit a workflow that is not the primary, pass that workflowId to edit_workflow.',
    deployedCurls ? `\nDeployed APIs:\n${deployedCurls}` : '',
    previous?.harness
      ? `\nLast test report: ${previous.harness.passed} passed, ${previous.harness.failed} failed.`
      : '',
    previous?.testCases.length
      ? `\nSaved cases:\n${previous.testCases
          .map(
            (item) =>
              `- ${item.index}. ${item.title} [${item.passed === false ? 'failed' : item.statusCode ? 'ran' : 'saved'}] ${item.workflowName ?? item.workflowId ?? ''}`
          )
          .join('\n')}`
      : '',
    prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
    '',
    'If you change the contract, wrap the COMPLETE updated spec JSON in <UPDATED_PRD> tags.',
    'Do not invent a new suite. The server compiles cases from the confirmed spec.',
    'Reply with what you changed and what still fails.',
    '',
    `User request:\n${params.message}`,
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
  if (needsRedeploy && !artifacts.updatedPrd) {
    const deployed = agent.status === 'DEPLOYED' && Boolean(agent.deployResult?.curlCommand?.trim())
    try {
      testCasesResult = await runAgentTestHarness({
        agentId: params.agentId,
        workspaceId: params.workspaceId,
        userId: params.userId,
        userPermission: params.userPermission,
        agentName: agent.agentName,
        goals: agent.goals,
        workflowId: agent.workflowId,
        workflowIds: nextWorkflowIds,
        prdPath: nextPrdPath ?? null,
        curlCommand: deployed
          ? joinDeployCurls({
              curlCommand: agent.deployResult?.curlCommand ?? null,
              linkedWorkflows: agent.deployResult?.linkedWorkflows ?? [],
            })
          : null,
        deployed,
        cookieHeader: params.cookieHeader,
        userEmail: params.userEmail,
        onEvent: params.onEvent,
      })
    } catch (error) {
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
