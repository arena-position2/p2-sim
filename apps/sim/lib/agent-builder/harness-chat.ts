import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { and, eq } from 'drizzle-orm'
import { applyAgentBuilderPatch } from '@/lib/agent-builder/apply-patch'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import {
  type AgentHarnessChatMessage,
  type AgentTestCasesResult,
  clearedTestCasesResult,
  type GeneratedHarnessCase,
  preservedHarnessFields,
} from '@/lib/agent-builder/harness-result'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import {
  getAgentBuilderModelConfig,
  getAgentBuilderProvider,
} from '@/lib/agent-builder/model-config'
import { loadAgentPrdContent } from '@/lib/agent-builder/prd-file'
import { prdFingerprint } from '@/lib/agent-builder/prd-fingerprint'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import { runAgentTestHarness } from '@/lib/agent-builder/test-harness'
import { isBareWorkflowShell } from '@/lib/agent-builder/workflow-shell'
import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  getWorkspaceFileByName,
  updateWorkspaceFileContent,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'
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
  onEvent?: (event: LocalCopilotStreamEvent) => void
}

function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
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

function parseUpdatedCases(raw: string | null): GeneratedHarnessCase[] | undefined {
  if (!raw) return undefined
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return undefined
    const cases = parsed.flatMap((item): GeneratedHarnessCase[] => {
      if (typeof item !== 'object' || item === null) return []
      const record = item as {
        title?: unknown
        description?: unknown
        input?: unknown
        workflowName?: unknown
        workflowId?: unknown
      }
      if (typeof record.title !== 'string' || typeof record.description !== 'string') return []
      const workflowName =
        typeof record.workflowName === 'string' ? record.workflowName : undefined
      const workflowId = typeof record.workflowId === 'string' ? record.workflowId : undefined
      if (typeof record.input === 'string') {
        return [
          {
            title: record.title,
            description: record.description,
            input: { input: record.input },
            workflowName,
            workflowId,
          },
        ]
      }
      if (typeof record.input === 'object' && record.input !== null && !Array.isArray(record.input)) {
        const input: Record<string, unknown> = {}
        for (const [key, value] of Object.entries(record.input)) {
          input[key] = value
        }
        return [
          {
            title: record.title,
            description: record.description,
            input,
            workflowName,
            workflowId,
          },
        ]
      }
      return []
    })
    return cases.length > 0 ? cases : undefined
  } catch {
    return undefined
  }
}

function stripTagged(raw: string): string {
  return raw
    .replace(new RegExp(`${UPDATED_PRD_START}[\\s\\S]*?${UPDATED_PRD_END}`, 'g'), '')
    .replace(new RegExp(`${UPDATED_CASES_START}[\\s\\S]*?${UPDATED_CASES_END}`, 'g'), '')
    .trim()
}

async function savePrdContent(params: {
  workspaceId: string
  userId: string
  agentName: string
  prdPath: string | null
  content: string
}): Promise<string> {
  const agentSlug = toAgentSlug(params.agentName)
  if (params.prdPath) {
    const segments = params.prdPath.split('/').filter(Boolean)
    const targetName = segments.pop() ?? `${agentSlug}-prd.md`
    const folderId =
      segments.length > 0
        ? await findWorkspaceFileFolderIdByPath(params.workspaceId, segments)
        : null
    const existingFile = await getWorkspaceFileByName(params.workspaceId, targetName, {
      folderId: folderId ?? null,
    })
    if (existingFile) {
      await updateWorkspaceFileContent(
        params.workspaceId,
        existingFile.id,
        params.userId,
        Buffer.from(params.content, 'utf-8'),
        'text/markdown',
        { version: { source: 'api', authorUserId: params.userId } }
      )
      return params.prdPath
    }
  }

  const folderSegments = ['agent-builder', agentSlug]
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: params.workspaceId,
    userId: params.userId,
    pathSegments: folderSegments,
  })
  const uploaded = await uploadWorkspaceFile(
    params.workspaceId,
    params.userId,
    Buffer.from(params.content, 'utf-8'),
    `${agentSlug}-prd.md`,
    'text/markdown',
    { folderId, notifyWorkspaceChange: true }
  )
  return `${folderSegments.join('/')}/${uploaded.name}`
}

async function interpretChatArtifacts(params: {
  message: string
  assistantText: string
  prdContent: string
  testCasesResult: AgentTestCasesResult | null
}): Promise<{ updatedPrd: string | null; updatedCasesJson: string | null }> {
  const taggedPrd = extractTagged(params.assistantText, UPDATED_PRD_START, UPDATED_PRD_END)
  const taggedCases = extractTagged(params.assistantText, UPDATED_CASES_START, UPDATED_CASES_END)
  if (taggedPrd || taggedCases) {
    return { updatedPrd: taggedPrd, updatedCasesJson: taggedCases }
  }

  const { config, provider } = getAgentBuilderProvider()
  let raw = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    temperature: 0,
    maxTokens: 8000,
    messages: [
      {
        role: 'system',
        content: [
          'Decide whether the user asked to change the PRD or the saved test cases.',
          'If the PRD must change, return the COMPLETE updated PRD markdown.',
          'If test cases must be added, removed, or edited, return the COMPLETE updated case list as JSON.',
          'If neither changed, return {}.',
          'Respond ONLY with JSON: {"updatedPrd": string|null, "updatedCases": array|null}',
        ].join('\n'),
      },
      {
        role: 'user',
        content: [
          `User message:\n${params.message}`,
          `Assistant reply:\n${params.assistantText}`,
          params.prdContent ? `\nCurrent PRD:\n${params.prdContent.slice(0, 12_000)}` : '',
          params.testCasesResult
            ? `\nCurrent test cases:\n${JSON.stringify(
                params.testCasesResult.testCases.map((item) => ({
                  title: item.title,
                  description: item.description,
                  workflowName: item.workflowName,
                  workflowId: item.workflowId,
                  input: item.inputPayload,
                })),
                null,
                2
              )}`
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ],
  })) {
    if (chunk.type === 'text' && chunk.content) raw += chunk.content
  }

  try {
    const match = /\{[\s\S]*\}/.exec(raw.trim())
    if (!match) return { updatedPrd: null, updatedCasesJson: null }
    const parsed = JSON.parse(match[0]) as { updatedPrd?: unknown; updatedCases?: unknown }
    return {
      updatedPrd: typeof parsed.updatedPrd === 'string' ? parsed.updatedPrd : null,
      updatedCasesJson: Array.isArray(parsed.updatedCases)
        ? JSON.stringify(parsed.updatedCases)
        : null,
    }
  } catch {
    return { updatedPrd: null, updatedCasesJson: null }
  }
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
    .where(and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId)))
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
    .where(and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId)))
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
    .where(and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId)))

  await appendMessage({
    conversationId,
    role: 'user',
    content: { text: params.message },
  })

  const ownedIds = Array.from(
    new Set([agent.workflowId, ...(Array.isArray(agent.workflowIds) ? agent.workflowIds : [])])
  )
  const workflows = await loadActiveAgentWorkflows(params.workspaceId, ownedIds)
  const prdContent = await loadAgentPrdContent(params.workspaceId, agent.prdPath ?? null)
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
    'If you change the PRD, wrap the COMPLETE updated PRD in <UPDATED_PRD> tags.',
    'If you add, remove, or edit test cases, wrap the COMPLETE updated JSON array in <UPDATED_TEST_CASES> tags. Each item is {"title","description","workflowName","input"}.',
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
        workflowId: event.workflowId || agent.workflowId,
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
        })
      }
    }
    if (populatePatches.length > 0) workflowEdited = true
  }

  const artifacts = await interpretChatArtifacts({
    message: params.message,
    assistantText,
    prdContent,
    testCasesResult: previous,
  })

  let nextPrdPath = agent.prdPath
  let needsRedeploy =
    proposedPatchIds.length > 0 || createdWorkflowIds.length > 0 || workflowEdited
  if (artifacts.updatedPrd) {
    nextPrdPath = await savePrdContent({
      workspaceId: params.workspaceId,
      userId: params.userId,
      agentName: agent.agentName,
      prdPath: agent.prdPath ?? null,
      content: artifacts.updatedPrd,
    })
    needsRedeploy = true
    await db
      .update(agentBuilder)
      .set({
        prdPath: nextPrdPath,
        requiredTools: null,
        ...(hasBuiltArtifact(agent) ? { staleFromStep: 'tools' as const } : { staleFromStep: null }),
      })
      .where(
        and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
      )
  }

  const [latest] = await db
    .select({ workflowIds: agentBuilder.workflowIds, workflowId: agentBuilder.workflowId })
    .from(agentBuilder)
    .where(and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId)))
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
  const updatedCases = parseUpdatedCases(artifacts.updatedCasesJson)
  const unrunCases = updatedCases?.map((item, index) => ({
    index: index + 1,
    title: item.title,
    description: item.description,
    inputPayload: JSON.stringify(item.input, null, 2),
    statusCode: 0,
    outputBody: '',
    inputFilePath: '',
    outputFilePath: '',
    workflowId: item.workflowId,
    workflowName: item.workflowName,
  }))
  await db
    .update(agentBuilder)
    .set({
      prdPath: nextPrdPath,
      workflowIds: nextWorkflowIds,
      ...(artifacts.updatedPrd ? { requiredTools: null } : {}),
      ...(needsRedeploy && !artifacts.updatedPrd ? { staleFromStep: 'test' as const } : {}),
      testCasesResult: {
        ...(unrunCases
          ? {
              docFilePath: previous?.docFilePath ?? '',
              docFileName: previous?.docFileName ?? '',
              docContent: previous?.docContent ?? '',
              testCases: unrunCases,
              ...preservedHarnessFields(previous),
              ...(needsRedeploy
                ? {
                    needsWorkflowRepair: artifacts.updatedPrd
                      ? true
                      : previous?.needsWorkflowRepair,
                  }
                : {}),
            }
          : needsRedeploy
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
        prdFingerprint: artifacts.updatedPrd
          ? prdFingerprint(artifacts.updatedPrd)
          : previous?.prdFingerprint,
        workflowsPrdFingerprint: artifacts.updatedPrd
          ? previous?.workflowsPrdFingerprint
          : previous?.workflowsPrdFingerprint,
        harnessChat: chatMessages,
        harnessConversationId: conversationId,
      },
    })
    .where(and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId)))

  let testCasesResult: AgentTestCasesResult | null = previous
  if (updatedCases && unrunCases && !needsRedeploy) {
    if (agent.deployResult?.curlCommand) {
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
          curlCommand: joinDeployCurls({
            curlCommand: agent.deployResult.curlCommand,
            linkedWorkflows: agent.deployResult.linkedWorkflows ?? [],
          }),
          deployed: true,
          savedCases: updatedCases,
          onEvent: params.onEvent,
        })
      } catch (error) {
        logger.warn('Harness chat could not rerun the test suite', {
          agentId: params.agentId,
          error: error instanceof Error ? error.message : 'unknown',
        })
      }
    } else {
      testCasesResult = {
        docFilePath: previous?.docFilePath ?? '',
        docFileName: previous?.docFileName ?? '',
        docContent: previous?.docContent ?? '',
        testCases: unrunCases,
        harnessChat: chatMessages,
        harnessConversationId: conversationId,
      }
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
    testCasesResult: needsRedeploy ? null : testCasesResult,
    needsRedeploy,
  }
}
