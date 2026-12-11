import { db } from '@sim/db'
import { agentBuilder, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import type { WorkflowState } from '@sim/workflow-types/workflow'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import {
  buildStartExecuteBody,
  loadStartInputFormat,
  syncStartInputFormatFromPrd,
} from '@/lib/agent-builder/start-execute-input'
import { createAgentBuilderWorkflowContract } from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { getInternalApiBaseUrl } from '@/lib/core/utils/urls'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { checkWorkspaceAccess } from '@/lib/workspaces/permissions/utils'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { LocalCopilotCatalogId } from '@/local-copilot/lib/model-catalog'
import { applyWorkflowPatch } from '@/local-copilot/lib/patches/apply'
import { getMessages } from '@/local-copilot/lib/persistence/store'
import type { LocalCopilotMessageContent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderWorkflowAPI')

const MAX_PRD_BYTES = 2 * 1024 * 1024
const MAX_AUTO_FIX_ATTEMPTS = 2
const DEFAULT_COPILOT_CATALOG_ID: LocalCopilotCatalogId = 'vertex-gemini-3.8-flash'

async function runDraftWorkflowTest(params: {
  workflowId: string
  internalOrigin: string
  cookieHeader: string
  agentName: string
  goals: string
}): Promise<{ ok: true } | { ok: false; errorSummary: string }> {
  const { workflowId, internalOrigin, cookieHeader, agentName, goals } = params
  try {
    const inputFormat = await loadStartInputFormat(workflowId)
    const payload = buildStartExecuteBody(inputFormat, `Self-test run for ${agentName}: ${goals}`)
    // boundary-raw-fetch: invoke internal workflow execute endpoint in draft mode for post-build self-test
    const response = await fetch(`${internalOrigin}/api/workflows/${workflowId}/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cookieHeader ? { cookie: cookieHeader } : {}),
      },
      body: JSON.stringify({
        ...payload,
        useDraftState: true,
      }),
    })

    const rawText = await response.text()
    let parsed: Record<string, unknown> | null = null
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>
    } catch {
      parsed = null
    }

    const failedLogs = Array.isArray(parsed?.logs)
      ? (parsed.logs as Array<Record<string, unknown>>)
          .filter((log) => log && (log.success === false || typeof log.error === 'string'))
          .map((log) => {
            const name =
              typeof log.blockName === 'string'
                ? log.blockName
                : typeof log.blockId === 'string'
                  ? log.blockId
                  : 'unknown block'
            const err = typeof log.error === 'string' ? log.error : JSON.stringify(log.output ?? '')
            return `- Block "${name}": ${err}`
          })
      : []

    const topError =
      typeof parsed?.error === 'string'
        ? parsed.error
        : typeof parsed?.message === 'string'
          ? parsed.message
          : null

    if (!response.ok || parsed?.success === false || topError || failedLogs.length > 0) {
      const parts = [
        `HTTP ${response.status}`,
        topError ? `Error: ${topError}` : null,
        failedLogs.length > 0 ? `Failed blocks:\n${failedLogs.join('\n')}` : null,
        !topError && failedLogs.length === 0 ? `Response: ${rawText.slice(0, 1500)}` : null,
      ].filter(Boolean)
      return { ok: false, errorSummary: parts.join('\n').slice(0, 4000) }
    }

    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      errorSummary: getErrorMessage(error, 'Failed to execute draft workflow'),
    }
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

    if (agent.workflowId && !fix) {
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

    const historyRows = agent.conversationId ? await getMessages(agent.conversationId) : []
    const transcript = historyRows
      .filter((row) => row.role === 'user' || row.role === 'assistant')
      .map((row) => {
        const content = row.content as LocalCopilotMessageContent
        return `${row.role.toUpperCase()}: ${content.text ?? ''}`
      })
      .join('\n\n')

    const prdContent =
      requestPrdContent?.trim() || (await loadPrdContent(workspaceId, agent.prdPath ?? null))
    const prdToolsSection = extractPrdToolsSection(prdContent)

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

    let currentWorkflowSummary = ''
    if (fix) {
      const existingState = await loadWorkflowFromNormalizedTables(workflowId)
      if (existingState) {
        const blockList = Object.values(existingState.blocks)
          .map((b) => `- ${b.name} (id: ${b.id}, type: ${b.type})`)
          .join('\n')
        const edgeList = existingState.edges.map((e) => `- ${e.source} -> ${e.target}`).join('\n')
        currentWorkflowSummary = [
          `Blocks (${Object.keys(existingState.blocks).length}):`,
          blockList || '(none)',
          `Edges (${existingState.edges.length}):`,
          edgeList || '(none)',
        ].join('\n')
      }
    }

    const effectiveErrorContext =
      errorContext?.trim() ||
      (agent.deployResult && agent.deployResult.executeStatus >= 400
        ? `Last deploy/test returned HTTP ${agent.deployResult.executeStatus}`
        : '')

    const buildPrompt = fix
      ? [
          `Inspect and fix the existing Arena workflow for the agent "${agent.agentName}" (workflowId: ${workflowId}) in place. Do NOT create a new workflow.`,
          `Goal: ${agent.goals}`,
          effectiveErrorContext
            ? `\n--- Fix Instructions & Error Details (HIGHEST PRIORITY) ---\n${effectiveErrorContext}`
            : '',
          currentWorkflowSummary
            ? `\n--- Current Workflow Snapshot ---\n${currentWorkflowSummary}`
            : '',
          prdToolsSection
            ? `\n--- Required Tools & Integrations from PRD (MANDATORY — MUST include ALL) ---\n${prdToolsSection}`
            : '',
          connectedCredentialsSummary
            ? `\n--- Connected User Credentials (use these exact credentialId values on matching integration blocks & agent tools) ---\n${connectedCredentialsSummary}`
            : '',
          prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
          transcript ? `\n--- Clarification Conversation ---\n${transcript}` : '',
          '\nFix Instructions:',
          '- First call get_workflow_context to inspect all blocks, edges, subBlocks, and variable references on this workflow.',
          '- MANDATORY: Verify that EVERY tool and integration listed in Section 6 (Tools & Integrations) of the PRD is present and properly wired in the workflow. If any listed tool is missing, call get_blocks_metadata for its Arena block type and add & connect it via edit_workflow.',
          '- Fix any broken connections, missing blocks, invalid block configurations, missing Start trigger inputs from Section 3 (Inputs & Input Types) of the PRD, invalid Start input types (use ONLY "string", "number", "boolean", "object", "array", or "files"), or runtime/deploy errors.',
          "- Set each integration block's credential (and any OAuth tool inside an Agent's tools array) to the exact matching credentialId from Connected User Credentials above.",
          '- Do NOT add an Agent (AI/LLM) block to the workflow unless the PRD requires AI reasoning. If the workflow already has an Agent block the PRD does not need, replace it with the deterministic blocks the PRD names.',
          `- You MUST call edit_workflow to apply your fixes directly to workflowId ${workflowId}. Do NOT only explain the fix in text.`,
          '- MANDATORY VERIFICATION BEFORE FINISHING: After editing, call validate_workflow and fix any validation/lint issues. Then call get_workflow_run_options and run_workflow with realistic sample inputs from Section 3 of the PRD to test the workflow end-to-end. If run_workflow fails, inspect the error, fix the workflow with edit_workflow, and re-run run_workflow until it succeeds cleanly. Do NOT mark the workflow as complete without testing it.',
        ]
          .filter(Boolean)
          .join('\n')
      : [
          `Build the complete, runnable Arena workflow for the agent "${agent.agentName}" on the current workflow (workflowId: ${workflowId}).`,
          `Goal: ${agent.goals}`,
          prdToolsSection
            ? `\n--- Required Tools & Integrations from PRD (MANDATORY — MUST include ALL) ---\n${prdToolsSection}`
            : '',
          connectedCredentialsSummary
            ? `\n--- Connected User Credentials (use these exact credentialId values on matching integration blocks & agent tools) ---\n${connectedCredentialsSummary}`
            : '',
          prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
          transcript ? `\n--- Clarification Conversation ---\n${transcript}` : '',
          '\nInstructions:',
          '- Inspect the current workflow and use edit_workflow to build all required blocks and connect them end-to-end starting from the Start trigger.',
          '- Build the primary workflow on the current workflowId. If the PRD genuinely requires multiple workflows (such as sub-workflows or separate triggered flows), you may create additional workflows with create_workflow and link them from the main workflow (using the `workflow` block) so they are all saved and wired end-to-end.',
          '- MANDATORY: You MUST include EVERY single tool and integration listed in Section 6 (Tools & Integrations) of the PRD. Do NOT skip or omit any listed tool. Call get_blocks_metadata for all required Arena tool/block types from Section 6 before calling edit_workflow, and wire every one of them into the workflow.',
          '- Add an Agent (AI/LLM) block ONLY when the PRD requires AI reasoning: generating or summarizing free-form text, classification, extraction from unstructured content, or decisions that rules cannot express. If the PRD does not need AI, do NOT add an Agent block; build the workflow with the integration, function, condition, router, and other deterministic blocks the PRD names.',
          '- For any web search requirement, ALWAYS use Exa (`exa`) since the Exa API key is already configured.',
          '- For Start trigger inputFormat fields, map every input field and type directly from Section 3 (Inputs & Input Types) of the PRD, using ONLY valid Arena input types: "string", "number", "boolean", "object", "array", or "files" (NEVER use "json").',
          '- Configure each block with clear prompts, parameters, and variable references between connected blocks.',
          "- Set each integration block's credential (and any OAuth tool inside an Agent's tools array) to the exact matching credentialId from Connected User Credentials above.",
          '- MANDATORY VERIFICATION BEFORE FINISHING: After building the workflow with edit_workflow, call validate_workflow and fix any validation/lint issues. Then call get_workflow_run_options and run_workflow with realistic sample inputs from Section 3 of the PRD to test the workflow end-to-end. If run_workflow returns an error, inspect the error, fix the workflow with edit_workflow, and re-run run_workflow until it executes cleanly. Do NOT finish without testing the workflow.',
        ]
          .filter(Boolean)
          .join('\n')

    const catalogId =
      (process.env.AGENT_BUILDER_COPILOT_CATALOG_ID as LocalCopilotCatalogId | undefined) ??
      DEFAULT_COPILOT_CATALOG_ID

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

          const send = (payload: Record<string, unknown>) => {
            if (streamClosed) return
            try {
              controller.enqueue(encoder.encode(formatSSE(payload)))
            } catch {
              streamClosed = true
            }
          }

          try {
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

            for await (const event of runLocalCopilotAgent({
              userId,
              workspaceId,
              workflowId,
              message: buildPrompt,
              userPermission,
              catalogId,
              disabledTools: fix ? ['create_workflow', 'delete_workflow'] : ['delete_workflow'],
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
              } else if (
                event.type === 'tool_call_result' &&
                event.toolName === 'create_workflow' &&
                event.success &&
                event.output &&
                typeof event.output === 'object' &&
                typeof (event.output as { workflowId?: unknown }).workflowId === 'string'
              ) {
                relatedWorkflowIds.add((event.output as { workflowId: string }).workflowId)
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
            if (prdContent) {
              await syncStartInputFormatFromPrd(workflowId, prdContent)
            }

            // Post-generation self-test & auto-fix loop: execute the saved draft workflow
            // after OAuth credentials and Start inputs are wired, and if it fails, feed the
            // exact error back into Local Copilot to fix in place (up to MAX_AUTO_FIX_ATTEMPTS).
            const internalOrigin = getInternalApiBaseUrl()
            const cookieHeader = request.headers.get('cookie') ?? ''
            for (let attempt = 1; attempt <= MAX_AUTO_FIX_ATTEMPTS; attempt++) {
              send({
                type: 'step',
                label:
                  attempt === 1
                    ? 'Running workflow end-to-end to verify...'
                    : `Re-running workflow after auto-fix (attempt ${attempt}/${MAX_AUTO_FIX_ATTEMPTS})...`,
              })
              const testResult = await runDraftWorkflowTest({
                workflowId,
                internalOrigin,
                cookieHeader,
                agentName: agent.agentName,
                goals: agent.goals,
              })
              if (testResult.ok) {
                send({ type: 'step', label: 'Workflow test run succeeded' })
                break
              }

              logger.warn('Workflow self-test failed; triggering auto-fix', {
                agentId,
                workflowId,
                attempt,
                errorSummary: testResult.errorSummary,
              })
              send({
                type: 'step',
                label: `Detected error during test run — auto-fixing workflow (attempt ${attempt}/${MAX_AUTO_FIX_ATTEMPTS})...`,
              })

              const autoFixPrompt = [
                `The Arena workflow "${agent.agentName}" (workflowId: ${workflowId}) failed during end-to-end test execution. Fix it in place now.`,
                `\n--- Test Execution Error ---\n${testResult.errorSummary}`,
                connectedCredentialsSummary
                  ? `\n--- Connected User Credentials ---\n${connectedCredentialsSummary}`
                  : '',
                '\nInstructions:',
                '- Call get_workflow_context to inspect the failing block(s), their subBlocks, and variable references.',
                '- Fix the root cause directly with edit_workflow on this workflowId. Do NOT create a new workflow.',
                '- Call validate_workflow to verify there are no validation or reference errors.',
              ]
                .filter(Boolean)
                .join('\n')

              const fixPatchIds: string[] = []
              for await (const event of runLocalCopilotAgent({
                userId,
                workspaceId,
                workflowId,
                message: autoFixPrompt,
                userPermission,
                catalogId,
                disabledTools: ['create_workflow', 'delete_workflow'],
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
                } else if (event.type === 'text_delta' && event.content) {
                  summary += event.content
                  send({ type: 'text', content: event.content })
                } else if (event.type === 'patch_proposed' && event.patchId) {
                  fixPatchIds.push(event.patchId)
                }
              }

              for (const patchId of fixPatchIds) {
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
              if (prdContent) {
                await syncStartInputFormatFromPrd(workflowId, prdContent)
              }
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
      for await (const event of runLocalCopilotAgent({
        userId,
        workspaceId,
        workflowId,
        message: buildPrompt,
        userPermission,
        catalogId,
        disabledTools: fix ? ['create_workflow', 'delete_workflow'] : ['delete_workflow'],
      })) {
        if (event.type === 'text_delta' && event.content) {
          summary += event.content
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
      if (prdContent) {
        await syncStartInputFormatFromPrd(workflowId, prdContent)
      }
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
