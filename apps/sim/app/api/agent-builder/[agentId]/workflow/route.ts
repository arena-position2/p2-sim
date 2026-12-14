import { db } from '@sim/db'
import { agentBuilder, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import type { WorkflowState } from '@sim/workflow-types/workflow'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { ensureAgentBuilderCopilotRun } from '@/lib/agent-builder/copilot-run'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import {
  blockTypesNamedInPrdSection,
  missingRequiredBlockTypes,
} from '@/lib/agent-builder/required-block-types'
import {
  buildStartExecuteBody,
  loadStartInputFormat,
  syncStartInputFormatFromPrd,
} from '@/lib/agent-builder/start-execute-input'
import { createAgentBuilderWorkflowContract } from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { completeAsyncToolCall, updateRunStatus } from '@/lib/mothership/async-runs/repository'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { checkWorkspaceAccess } from '@/lib/workspaces/permissions/utils'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import {
  resolveLocalCopilotCatalogEntry,
  resolveLocalCopilotCatalogId,
} from '@/local-copilot/lib/model-catalog'
import { applyWorkflowPatch } from '@/local-copilot/lib/patches/apply'
import {
  ensureAgentBuilderConversation,
  getMessages,
  getRecentRunToolResults,
} from '@/local-copilot/lib/persistence/store'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'
import {
  persistLocalClientWorkflowToolCall,
  shouldRunLocalWorkflowToolOnClient,
} from '@/local-copilot/lib/tools/client-workflow-run'

const logger = createLogger('AgentBuilderWorkflowAPI')

const MAX_PRD_BYTES = 2 * 1024 * 1024
/** Max extra Local Copilot passes after the first build when the graph is still incomplete. */
const MAX_BUILD_RETRIES = 2
const RUN_RESULT_PREVIEW_CHARS = 6000
/**
 * Generation must not delete the shell, deploy it, mint credentials, or spend on
 * media. Destructive operations that share a tool name with a safe one are
 * cancelled when the turn asks for confirmation. Run tools stay available.
 */
const BUILD_DISABLED_TOOLS = [
  'delete_workflow',
  'deploy_api',
  'deploy_chat',
  'deploy_mcp',
  'redeploy',
  'promote_to_live',
  'update_deployment_version',
  'generate_api_key',
  'generate_audio',
  'generate_video',
] as const

const STARTER_ONLY_BLOCK_TYPES = new Set([
  'starter',
  'start_trigger',
  'api_trigger',
  'chat_trigger',
  'manual_trigger',
  'input_trigger',
])

/**
 * True when the workflow still has only Start/trigger shell blocks and no
 * real PRD steps yet — the usual incomplete first-build outcome.
 */
async function isBareWorkflowShell(workflowId: string): Promise<boolean> {
  const state = await loadWorkflowFromNormalizedTables(workflowId)
  if (!state) return true
  const blocks = Object.values(state.blocks)
  if (blocks.length === 0) return true
  return blocks.every((block) => STARTER_ONLY_BLOCK_TYPES.has(block.type))
}

function storedRequiredTypes(requiredTools: string[] | null | undefined): string[] {
  return (requiredTools ?? []).map((type) => type.trim()).filter((type) => type.length > 0)
}

/** Tools the user connected, or the block types named in the PRD tools section. */
function requiredBlockTypes(
  requiredTools: string[] | null | undefined,
  prdToolsSection: string | null
): string[] {
  const stored = storedRequiredTypes(requiredTools)
  return stored.length > 0 ? stored : blockTypesNamedInPrdSection(prdToolsSection)
}

async function workflowBuildGap(
  workflowId: string,
  required: readonly string[]
): Promise<{ bare: boolean; missing: string[] }> {
  const [bare, missing] = await Promise.all([
    isBareWorkflowShell(workflowId),
    missingRequiredBlockTypes(workflowId, required),
  ])
  return { bare, missing }
}

function incompleteWorkflowMessage(gap: { missing: string[] }): string {
  const detail =
    gap.missing.length > 0
      ? `Missing blocks: ${gap.missing.join(', ')}.`
      : 'Only a Start block is on the canvas.'
  return `Workflow generation stopped incomplete. ${detail} Click Fix Workflow to continue.`
}

function textHistory(rows: Awaited<ReturnType<typeof getMessages>>): ChatMessage[] {
  return rows.flatMap((row) => {
    const content = row.content as { text?: string }
    if (row.role !== 'user' && row.role !== 'assistant') return []
    if (!content.text) return []
    return [{ role: row.role, content: content.text }]
  })
}

/**
 * Clarify stays read-only. The build transcript is a separate conversation, so
 * a Fix turn can see earlier build text without writing into the PRD chat.
 */
async function loadBuilderPriorMessages(params: {
  clarifyConversationId: string | null
  buildConversationId: string
}): Promise<ChatMessage[]> {
  const [clarify, build] = await Promise.all([
    params.clarifyConversationId ? getMessages(params.clarifyConversationId) : Promise.resolve([]),
    getMessages(params.buildConversationId),
  ])
  return [...textHistory(clarify), ...textHistory(build)]
}

async function describeRecentRuns(conversationId: string): Promise<string> {
  const rows = await getRecentRunToolResults(conversationId)
  if (rows.length === 0) return ''
  return rows
    .map((row) => {
      const body = JSON.stringify(row.result ?? null)
      const preview =
        body.length > RUN_RESULT_PREVIEW_CHARS
          ? `${body.slice(0, RUN_RESULT_PREVIEW_CHARS)}…`
          : body
      return `${row.toolName} (${row.status}): ${preview}`
    })
    .join('\n\n')
}

/** Cancels a confirmation the wizard never shows, so the turn does not wait it out. */
async function rejectBuilderConfirmation(toolCallId: string): Promise<void> {
  try {
    await completeAsyncToolCall({
      toolCallId,
      status: 'cancelled',
      error:
        'Agent Builder does not approve deploy, credential, or destructive actions during workflow generation.',
    })
  } catch (error) {
    logger.warn('Failed to cancel an agent-builder tool confirmation', {
      toolCallId,
      error: getErrorMessage(error),
    })
  }
}

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
}

function extractPrdToolsSection(prdContent: string | null): string | null {
  if (!prdContent) return null
  const match = prdContent.match(/(^##\s+(?:6\.\s*)?Tools[^\n]*\n[\s\S]*?)(?=\n##\s+|\s*$)/im)
  const section = match?.[1]?.trim()
  return section && section.length > 0 ? section : null
}

async function loadPrdContent(workspaceId: string, prdPath: string | null): Promise<string | null> {
  if (!prdPath) return null
  try {
    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop()
    if (!fileName) return null
    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })
    if (!fileRecord) return null
    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })
    return buffer.toString('utf-8')
  } catch (error) {
    logger.warn('Could not load PRD file for workflow creation', {
      workspaceId,
      prdPath,
      error: getErrorMessage(error),
    })
    return null
  }
}

/**
 * Spec for one Copilot turn. Mechanics (connections, input types, when to stop)
 * stay in the Copilot system prompt. This message only names the workflow and the PRD.
 */
function buildAgentWorkflowPrompt(params: {
  mode: 'build' | 'fix' | 'populate'
  agentName: string
  goals: string
  workflowId: string
  prdPath: string | null
  prdToolsSection: string | null
  connectedCredentialsSummary: string
  errorContext: string
}): string {
  const lead =
    params.mode === 'fix'
      ? `Fix the Arena workflow for "${params.agentName}" on workflowId ${params.workflowId}. Do not delete this workflow.`
      : params.mode === 'populate'
        ? `The workflow "${params.agentName}" (workflowId: ${params.workflowId}) still has only a Start block. Finish building it from the PRD on that workflow. Do not delete this workflow.`
        : `Build the Arena workflow for "${params.agentName}" on workflowId ${params.workflowId}. Do not delete this workflow.`

  return [
    lead,
    `Goal: ${params.goals}`,
    params.errorContext ? `\n--- Fix instructions ---\n${params.errorContext}` : '',
    params.prdPath
      ? `\nThe PRD file is the spec. Read it and build the workflow from it.\nPRD path: files/${params.prdPath}/content`
      : '',
    params.prdToolsSection
      ? `\n--- Required tools from the PRD (include every one) ---\n${params.prdToolsSection}`
      : '',
    params.connectedCredentialsSummary
      ? `\n--- Connected credentials (use these credentialId values) ---\n${params.connectedCredentialsSummary}`
      : '',
    '\nFollow your normal workflow rules: get_blocks_metadata, edit_workflow, validate_workflow, get_workflow_run_options, then run_workflow. If the run fails, fix that failure once.',
  ]
    .filter(Boolean)
    .join('\n')
}

/**
 * Persists the async tool row and tells the wizard to run the workflow in the
 * browser, the same handoff Arena Copilot chat uses. Called while the agent
 * generator is paused on tool_call_start, before it waits for the result.
 */
async function publishClientWorkflowTool(params: {
  runId: string
  userId: string
  workspaceId: string
  workflowId: string
  goals: string
  prdContent: string | null
  toolCallId: string
  toolName: string
  args: Record<string, unknown> | undefined
  send: (payload: Record<string, unknown>) => void
}): Promise<void> {
  if (!shouldRunLocalWorkflowToolOnClient(params.toolName)) return
  let args = params.args ?? {}
  if (params.toolName === 'run_workflow') {
    const requestedId = typeof args.workflowId === 'string' ? args.workflowId : ''
    const targetId = requestedId.length > 0 ? requestedId : params.workflowId
    if (targetId === params.workflowId) {
      try {
        if (params.prdContent) {
          await syncStartInputFormatFromPrd(targetId, params.prdContent)
        }
        await fillEmptyOAuthCredentials({
          workflowId: targetId,
          workspaceId: params.workspaceId,
          userId: params.userId,
        })
        const format = await loadStartInputFormat(targetId)
        args = {
          ...args,
          workflowId: targetId,
          workflow_input: buildStartExecuteBody(format, params.goals),
          useMockPayload: false,
          inputExecutionId: undefined,
        }
      } catch (error) {
        logger.warn('Failed to align the draft run with the deploy test input', {
          workflowId: targetId,
          error: getErrorMessage(error),
        })
      }
    }
  }
  try {
    args = await persistLocalClientWorkflowToolCall({
      runId: params.runId,
      toolCallId: params.toolCallId,
      toolName: params.toolName,
      args,
      userId: params.userId,
      workflowId: params.workflowId,
    })
  } catch (error) {
    logger.warn('Failed to persist agent builder client workflow tool call', {
      toolCallId: params.toolCallId,
      toolName: params.toolName,
      error: getErrorMessage(error),
    })
  }
  params.send({
    type: 'client_tool',
    toolCallId: params.toolCallId,
    toolName: params.toolName,
    arguments: args,
  })
}

async function applyProposedPatch(params: {
  patchId: string
  userId: string
  workspaceId: string
  workflowId: string
}) {
  const currentState = await loadWorkflowFromNormalizedTables(params.workflowId)
  if (!currentState) return

  const [workflowMeta] = await db
    .select({ variables: workflow.variables })
    .from(workflow)
    .where(eq(workflow.id, params.workflowId))
    .limit(1)

  const workflowState: WorkflowState = {
    blocks: currentState.blocks,
    edges: currentState.edges,
    loops: currentState.loops,
    parallels: currentState.parallels,
    variables: (workflowMeta?.variables ?? {}) as WorkflowState['variables'],
  }

  const result = await applyWorkflowPatch({
    patchId: params.patchId,
    userId: params.userId,
    workflowId: params.workflowId,
    workspaceId: params.workspaceId,
    currentState: workflowState,
  })

  logger.info('Auto-applied copilot patch for agent builder workflow', {
    patchId: params.patchId,
    workflowId: params.workflowId,
    success: result.success,
    errors: result.errors,
  })
}

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(createAgentBuilderWorkflowContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const {
      workspaceId,
      fix = false,
      errorContext,
      prdContent: requestPrdContent,
      model: requestedModel,
    } = parsed.data.body
    const userId = session.user.id

    const access = await checkWorkspaceAccess(workspaceId, userId)
    if (!access.hasAccess || (!access.canWrite && !access.canAdmin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const userPermission = access.canAdmin ? 'admin' : 'write'

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const wantsStream = request.headers.get('accept')?.includes('text/event-stream') ?? false

    // Only short-circuit when the saved workflow is already populated. A bare
    // Start-only shell must continue into the build path so Generate Workflow
    // can finish in one shot instead of requiring a manual Fix pass.
    if (agent.workflowId && !fix) {
      const bareShell = await isBareWorkflowShell(agent.workflowId)
      const storedTypes = storedRequiredTypes(agent.requiredTools)
      const required =
        storedTypes.length > 0
          ? storedTypes
          : blockTypesNamedInPrdSection(
              extractPrdToolsSection(
                requestPrdContent?.trim() ||
                  (await loadPrdContent(workspaceId, agent.prdPath ?? null))
              )
            )
      const missing = bareShell ? [] : await missingRequiredBlockTypes(agent.workflowId, required)
      if (!bareShell && missing.length === 0) {
        const existingPayload = {
          workflowId: agent.workflowId,
          workflowName: agent.agentName,
          status: agent.status ?? 'WORKFLOW_CREATED',
          currentStage: agent.currentStage ?? 'WORKFLOW_CREATED',
          summary: `Workflow "${agent.agentName}" is already created.`,
        }
        if (wantsStream) {
          const encoder = new TextEncoder()
          const doneStream = new ReadableStream({
            start(controller) {
              controller.enqueue(encoder.encode(formatSSE({ type: 'done', ...existingPayload })))
              controller.close()
            },
          })
          return new Response(doneStream, {
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache, no-transform',
              Connection: 'keep-alive',
            },
          })
        }
        return NextResponse.json(existingPayload)
      }
      logger.info(
        bareShell
          ? 'Existing agent workflow is still a bare Start shell; continuing build'
          : 'Existing agent workflow is missing required blocks; continuing build',
        {
          agentId,
          workflowId: agent.workflowId,
          ...(missing.length > 0 ? { missing } : {}),
        }
      )
    }

    let workflowId = agent.workflowId ?? ''
    let workflowName = agent.agentName

    if (fix && !workflowId) {
      return NextResponse.json({ error: 'No existing workflow found to fix' }, { status: 400 })
    }

    if (!workflowId) {
      const created = await performCreateWorkflow({
        userId,
        workspaceId,
        name: agent.agentName,
        description: agent.goals,
        deduplicate: true,
      })

      if (!created.success || !created.workflow) {
        return NextResponse.json(
          { error: created.error ?? 'Failed to create workflow' },
          { status: 500 }
        )
      }

      workflowId = created.workflow.id
      workflowName = created.workflow.name

      await db
        .update(agentBuilder)
        .set({
          workflowId,
          status: 'WORKFLOW_CREATED',
          currentStage: 'WORKFLOW_CREATED',
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
    }

    const prdContent =
      requestPrdContent?.trim() || (await loadPrdContent(workspaceId, agent.prdPath ?? null))
    const prdToolsSection = extractPrdToolsSection(prdContent)
    if (prdContent) {
      await syncStartInputFormatFromPrd(workflowId, prdContent)
    }

    let connectedCredentialsSummary = ''
    try {
      const accessibleCreds = await getAccessibleOAuthCredentials(workspaceId, userId)
      const userCreds = accessibleCreds.filter(
        (cred) => cred.ownerUserId === userId || cred.type === 'service_account'
      )
      if (userCreds.length > 0) {
        connectedCredentialsSummary = userCreds
          .map(
            (cred) =>
              `- providerId: "${cred.providerId}" -> credentialId: "${cred.id}" (${cred.displayName || cred.type})`
          )
          .join('\n')
      }
    } catch (error) {
      logger.warn('Could not load connected credentials summary for workflow prompt', {
        workflowId,
        userId,
        error: getErrorMessage(error),
      })
    }

    const effectiveErrorContext =
      errorContext?.trim() ||
      (agent.deployResult && agent.deployResult.executeStatus >= 400
        ? `Last deploy/test returned HTTP ${agent.deployResult.executeStatus}`
        : '')

    const promptFields = {
      agentName: agent.agentName,
      goals: agent.goals,
      workflowId,
      prdPath: agent.prdPath,
      prdToolsSection,
      connectedCredentialsSummary,
    }
    const catalogId = resolveLocalCopilotCatalogId(
      requestedModel || process.env.AGENT_BUILDER_COPILOT_CATALOG_ID
    )
    const catalogEntry = resolveLocalCopilotCatalogEntry(catalogId)
    const buildConversationId = await ensureAgentBuilderConversation({
      userId,
      workspaceId,
      agentId,
      workflowId,
      model: catalogEntry.model ?? catalogId,
      provider: catalogEntry.provider,
    })
    const requiredTypes = requiredBlockTypes(agent.requiredTools, prdToolsSection)
    const recentRuns = fix ? await describeRecentRuns(buildConversationId) : ''
    const buildPrompt = buildAgentWorkflowPrompt({
      ...promptFields,
      mode: fix ? 'fix' : 'build',
      errorContext: [
        fix ? effectiveErrorContext : '',
        recentRuns ? `Last workflow run:\n${recentRuns}` : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
    })

    if (wantsStream) {
      let streamClosed = false
      const stream = new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder()
          let summary = ''
          let thinking = ''
          const proposedPatchIds: string[] = []
          const relatedWorkflowIds = new Set<string>([workflowId])
          // A fix edits the existing build only, so keep the sub-workflows it already linked.
          if (fix) {
            for (const linked of await loadActiveAgentWorkflows(
              workspaceId,
              agent.workflowIds ?? []
            )) {
              relatedWorkflowIds.add(linked.id)
            }
          }
          let copilotError: string | null = null
          let admittedRunId: string | null = null

          const send = (payload: Record<string, unknown>) => {
            if (streamClosed) return
            try {
              controller.enqueue(encoder.encode(formatSSE(payload)))
            } catch {
              streamClosed = true
            }
          }

          try {
            const runId = await ensureAgentBuilderCopilotRun({
              userId,
              workspaceId,
              agentId,
              workflowId,
              model: catalogEntry.model ?? catalogId,
              provider: catalogEntry.provider,
            })
            admittedRunId = runId
            send({
              type: 'workflow',
              workflowId,
              workflowName,
            })
            send({
              type: 'step',
              label: fix
                ? `Inspecting existing workflow "${workflowName}"...`
                : `Created workflow "${workflowName}"`,
            })
            send({
              type: 'step',
              label: 'Reading PRD, inputs schema, and conversation...',
            })
            let lastStepLabel = 'Reading PRD, inputs schema, and conversation...'

            const formatToolStep = (toolName: string): string => {
              switch (toolName) {
                case 'get_workflow':
                case 'get_workflow_state':
                case 'get_workflow_context':
                case 'read_workflow':
                  return 'Inspecting workflow canvas...'
                case 'edit_workflow':
                case 'update_workflow':
                  return 'Designing blocks, inputs, and connections...'
                case 'list_blocks':
                case 'get_block':
                case 'search_blocks':
                case 'get_available_blocks':
                case 'get_blocks_metadata':
                  return 'Checking available blocks and schemas...'
                case 'get_block_upstream_references':
                  return 'Tracing block connections...'
                case 'load_copilot_artifact':
                case 'read':
                case 'grep':
                case 'glob':
                  return 'Reading your PRD and related files...'
                case 'validate_workflow':
                  return 'Validating workflow graph and references...'
                case 'get_workflow_run_options':
                case 'run_workflow':
                case 'run_workflow_until_block':
                case 'run_block':
                case 'run_from_block':
                  return 'Testing workflow end-to-end...'
                default:
                  return `Running ${toolName.replaceAll('_', ' ')}...`
              }
            }

            const priorMessages = await loadBuilderPriorMessages({
              clarifyConversationId: agent.conversationId,
              buildConversationId,
            })
            for await (const event of runLocalCopilotAgent({
              userId,
              workspaceId,
              workflowId,
              message: buildPrompt,
              userPermission,
              catalogId,
              runId,
              conversationId: buildConversationId,
              priorMessages,
              resumeDetachedWorkflowRun: true,
              disabledTools: [...BUILD_DISABLED_TOOLS],
            })) {
              if (event.type === 'thinking_delta' && event.content) {
                thinking += event.content
                send({ type: 'thinking', content: event.content })
              } else if (event.type === 'tool_call_start') {
                const label = formatToolStep(event.toolName)
                // Skip consecutive identical labels from tight tool loops.
                if (label !== lastStepLabel) {
                  lastStepLabel = label
                  send({ type: 'step', label })
                }
                await publishClientWorkflowTool({
                  runId,
                  userId,
                  workspaceId,
                  workflowId,
                  goals: agent.goals,
                  prdContent,
                  toolCallId: event.toolCallId,
                  toolName: event.toolName,
                  args: event.args,
                  send,
                })
              } else if (event.type === 'confirmation_required') {
                await rejectBuilderConfirmation(event.toolCallId)
                const label = `Skipped ${event.toolName.replaceAll('_', ' ')} — not part of workflow generation`
                if (label !== lastStepLabel) {
                  lastStepLabel = label
                  send({ type: 'step', label })
                }
              } else if (event.type === 'tool_call_result' && event.success) {
                if (event.toolName === 'edit_workflow' || event.toolName === 'update_workflow') {
                  send({ type: 'graph_updated', workflowId })
                } else if (
                  event.toolName === 'create_workflow' &&
                  event.output &&
                  typeof event.output === 'object' &&
                  typeof (event.output as { workflowId?: unknown }).workflowId === 'string'
                ) {
                  relatedWorkflowIds.add((event.output as { workflowId: string }).workflowId)
                  send({ type: 'graph_updated', workflowId })
                }
              } else if (event.type === 'text_delta' && event.content) {
                summary += event.content
                send({ type: 'text', content: event.content })
              } else if (event.type === 'patch_proposed' && event.patchId) {
                proposedPatchIds.push(event.patchId)
                const label = 'Applying workflow updates to canvas...'
                if (label !== lastStepLabel) {
                  lastStepLabel = label
                  send({ type: 'step', label })
                }
              } else if (event.type === 'error') {
                copilotError = event.message ?? 'Local Copilot failed to generate workflow'
                logger.error('Local Copilot emitted error while building workflow', {
                  agentId,
                  workflowId,
                  error: copilotError,
                })
              }
            }

            if (proposedPatchIds.length > 0) {
              send({ type: 'step', label: 'Saving finalized workflow to workspace...' })
            }

            for (const patchId of proposedPatchIds) {
              await applyProposedPatch({
                patchId,
                userId,
                workspaceId,
                workflowId,
              })
            }

            for (const targetWorkflowId of relatedWorkflowIds) {
              await fillEmptyOAuthCredentials({
                workflowId: targetWorkflowId,
                workspaceId,
                userId,
              })
            }

            // Extra passes when the graph is still Start-only or is missing a required tool.
            for (let retry = 1; retry <= MAX_BUILD_RETRIES; retry++) {
              const gap = await workflowBuildGap(workflowId, requiredTypes)
              if (!gap.bare && gap.missing.length === 0) {
                send({ type: 'step', label: 'Workflow graph built — finishing...' })
                break
              }

              logger.warn('Workflow build left an incomplete graph; retrying populate', {
                agentId,
                workflowId,
                retry,
                maxRetries: MAX_BUILD_RETRIES,
                bare: gap.bare,
                missing: gap.missing,
              })
              send({
                type: 'step',
                label: gap.missing.length
                  ? `Missing ${gap.missing.join(', ')} — retry ${retry}/${MAX_BUILD_RETRIES}...`
                  : `Workflow incomplete (Start only) — retry ${retry}/${MAX_BUILD_RETRIES}...`,
              })

              const retryRuns = await describeRecentRuns(buildConversationId)
              const populatePrompt = buildAgentWorkflowPrompt({
                ...promptFields,
                mode: 'populate',
                errorContext: [
                  gap.missing.length
                    ? `These required blocks are still missing: ${gap.missing.join(', ')}. Add each one.`
                    : '',
                  retryRuns ? `Last workflow run:\n${retryRuns}` : '',
                ]
                  .filter(Boolean)
                  .join('\n\n'),
              })

              const populatePriorMessages = await loadBuilderPriorMessages({
                clarifyConversationId: agent.conversationId,
                buildConversationId,
              })
              const populatePatchIds: string[] = []
              for await (const event of runLocalCopilotAgent({
                userId,
                workspaceId,
                workflowId,
                message: populatePrompt,
                userPermission,
                catalogId,
                runId,
                conversationId: buildConversationId,
                priorMessages: populatePriorMessages,
                resumeDetachedWorkflowRun: true,
                disabledTools: [...BUILD_DISABLED_TOOLS],
              })) {
                if (event.type === 'thinking_delta' && event.content) {
                  thinking += event.content
                  send({ type: 'thinking', content: event.content })
                } else if (event.type === 'tool_call_start') {
                  const label = formatToolStep(event.toolName)
                  if (label !== lastStepLabel) {
                    lastStepLabel = label
                    send({ type: 'step', label })
                  }
                  await publishClientWorkflowTool({
                    runId,
                    userId,
                    workspaceId,
                    workflowId,
                    goals: agent.goals,
                    prdContent,
                    toolCallId: event.toolCallId,
                    toolName: event.toolName,
                    args: event.args,
                    send,
                  })
                } else if (event.type === 'confirmation_required') {
                  await rejectBuilderConfirmation(event.toolCallId)
                } else if (event.type === 'tool_call_result' && event.success) {
                  if (event.toolName === 'edit_workflow' || event.toolName === 'update_workflow') {
                    send({ type: 'graph_updated', workflowId })
                  } else if (
                    event.toolName === 'create_workflow' &&
                    event.output &&
                    typeof event.output === 'object' &&
                    typeof (event.output as { workflowId?: unknown }).workflowId === 'string'
                  ) {
                    relatedWorkflowIds.add((event.output as { workflowId: string }).workflowId)
                    send({ type: 'graph_updated', workflowId })
                  }
                } else if (event.type === 'text_delta' && event.content) {
                  summary += event.content
                  send({ type: 'text', content: event.content })
                } else if (event.type === 'patch_proposed' && event.patchId) {
                  populatePatchIds.push(event.patchId)
                }
              }

              for (const patchId of populatePatchIds) {
                await applyProposedPatch({
                  patchId,
                  userId,
                  workspaceId,
                  workflowId,
                })
              }
              for (const targetWorkflowId of relatedWorkflowIds) {
                await fillEmptyOAuthCredentials({
                  workflowId: targetWorkflowId,
                  workspaceId,
                  userId,
                })
              }
            }

            const finishedGap = await workflowBuildGap(workflowId, requiredTypes)
            if (finishedGap.bare || finishedGap.missing.length > 0) {
              logger.error('Workflow still incomplete after max retries', {
                agentId,
                workflowId,
                maxRetries: MAX_BUILD_RETRIES,
                bare: finishedGap.bare,
                missing: finishedGap.missing,
              })
              send({
                type: 'error',
                message: incompleteWorkflowMessage(finishedGap),
              })
              return
            }

            await db
              .update(agentBuilder)
              .set({
                workflowIds: Array.from(relatedWorkflowIds),
                ...(fix
                  ? {
                      deployResult: null,
                      status: 'WORKFLOW_CREATED',
                      currentStage: 'WORKFLOW_CREATED',
                    }
                  : {}),
              })
              .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

            if (copilotError && !summary && proposedPatchIds.length === 0) {
              send({ type: 'error', message: copilotError })
              return
            }

            logger.info('Created workflow for agent builder', {
              agentId,
              workflowId,
              workspaceId,
              userId,
              appliedPatches: proposedPatchIds.length,
            })

            send({
              type: 'done',
              workflowId,
              workflowName,
              status: 'WORKFLOW_CREATED',
              currentStage: 'WORKFLOW_CREATED',
              summary: summary.trim() || `Workflow "${workflowName}" created successfully.`,
              thinking: thinking.trim() || undefined,
            })
          } catch (error) {
            const msg = getErrorMessage(error, 'Failed to build workflow with Local Copilot')
            logger.error('Copilot workflow build stream encountered an error', {
              agentId,
              workflowId,
              error: msg,
            })
            send({ type: 'error', message: msg })
          } finally {
            if (admittedRunId) {
              try {
                await updateRunStatus(admittedRunId, 'completed')
              } catch (error) {
                logger.warn('Failed to complete agent builder copilot run', {
                  agentId,
                  workflowId,
                  error: getErrorMessage(error),
                })
              }
            }
            if (!streamClosed) {
              try {
                controller.close()
              } catch {
                streamClosed = true
              }
            }
          }
        },
        cancel() {
          streamClosed = true
        },
      })

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      })
    }

    let summary = ''
    const proposedPatchIds: string[] = []
    let copilotError: string | null = null

    try {
      const priorMessages = await loadBuilderPriorMessages({
        clarifyConversationId: agent.conversationId,
        buildConversationId,
      })
      for await (const event of runLocalCopilotAgent({
        userId,
        workspaceId,
        workflowId,
        message: buildPrompt,
        userPermission,
        catalogId,
        conversationId: buildConversationId,
        priorMessages,
        resumeDetachedWorkflowRun: true,
        disabledTools: [...BUILD_DISABLED_TOOLS],
      })) {
        if (event.type === 'text_delta' && event.content) {
          summary += event.content
        } else if (event.type === 'confirmation_required') {
          await rejectBuilderConfirmation(event.toolCallId)
        } else if (event.type === 'patch_proposed' && event.patchId) {
          proposedPatchIds.push(event.patchId)
        } else if (event.type === 'error') {
          copilotError = event.message ?? 'Local Copilot failed to generate workflow'
          logger.error('Local Copilot emitted error while building workflow', {
            agentId,
            workflowId,
            error: copilotError,
          })
        }
      }

      for (const patchId of proposedPatchIds) {
        await applyProposedPatch({
          patchId,
          userId,
          workspaceId,
          workflowId,
        })
      }

      await fillEmptyOAuthCredentials({ workflowId, workspaceId, userId })
    } catch (error) {
      copilotError = getErrorMessage(error, 'Failed to build workflow with Local Copilot')
      logger.error('Copilot workflow build step encountered an error', {
        agentId,
        workflowId,
        error: copilotError,
      })
    }

    if (copilotError && !summary && proposedPatchIds.length === 0) {
      return NextResponse.json({ error: copilotError }, { status: 500 })
    }

    const finishedGap = await workflowBuildGap(workflowId, requiredTypes)
    if (finishedGap.bare || finishedGap.missing.length > 0) {
      return NextResponse.json({ error: incompleteWorkflowMessage(finishedGap) }, { status: 500 })
    }

    logger.info('Created workflow for agent builder', {
      agentId,
      workflowId,
      workspaceId,
      userId,
      appliedPatches: proposedPatchIds.length,
    })

    return NextResponse.json({
      workflowId,
      workflowName,
      status: 'WORKFLOW_CREATED',
      currentStage: 'WORKFLOW_CREATED',
      summary: summary.trim() || `Workflow "${workflowName}" created successfully.`,
    })
  }
)
