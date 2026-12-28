import { db } from '@sim/db'
import { agentBuilder, workflow } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import type { WorkflowState } from '@sim/workflow-types/workflow'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import {
  beginAgentBuild,
  finishAgentBuild,
  isReusableBuild,
} from '@/lib/agent-builder/application/build-state'
import { readStoredSpec } from '@/lib/agent-builder/application/spec'
import { SCHEDULE_ON_MESSAGE } from '@/lib/agent-builder/build-status'
import { coerceWorkflowResponseBlocksToEditor } from '@/lib/agent-builder/coerce-response-editor-mode'
import {
  type BuildFromSpecResult,
  buildAgentWorkflowsFromSpec,
} from '@/lib/agent-builder/compile/build'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import { syncStartInputFormatFromPrd } from '@/lib/agent-builder/start-execute-input'
import { missingRealValues } from '@/lib/agent-builder/test-inputs'
import {
  BUILD_DISABLED_TOOLS,
  responseAndTerminalInstructionLines,
} from '@/lib/agent-builder/workflow-build-prompts'
import { runWorkflowVerifyPass } from '@/lib/agent-builder/workflow-verify-pass'
import { createAgentBuilderWorkflowContract } from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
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
/** Max extra Local Copilot passes after the first build when the graph is still Start-only. */
const MAX_BUILD_RETRIES = 2
const DEFAULT_COPILOT_CATALOG_ID: LocalCopilotCatalogId = 'claude'

const STARTER_ONLY_BLOCK_TYPES = new Set([
  'starter',
  'start_trigger',
  'api_trigger',
  'chat_trigger',
  'manual_trigger',
  'input_trigger',
])

function verifySkipReason(spec: ReturnType<typeof readStoredSpec>): string | null {
  const example = spec?.examples[0]
  if (!spec || !example) return null
  const missing = missingRealValues(spec, example.input)
  if (missing.length === 0) return null
  return `Skipped the verify run because a real value is needed for ${missing.join(', ')}.`
}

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

type AgentBuilderRow = typeof agentBuilder.$inferSelect

const BUILD_INTERRUPTED = 'The build stopped before it finished.'
const BARE_SHELL_MESSAGE =
  'Workflow generation stopped with only a Start block after 2 retries. Click Fix Workflow to continue building from the PRD.'

async function responseError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.clone().json()
    if (isRecordLike(body) && typeof body.error === 'string') return body.error
  } catch {}
  return `The build failed (HTTP ${response.status})`
}

/** Saves the workflows a legacy build created as it goes, so a retry finds them instead of making more. */
async function saveLinkedWorkflowIds(
  target: { workspaceId: string; agentId: string },
  workflowIds: Set<string>
) {
  await db
    .update(agentBuilder)
    .set({ workflowIds: Array.from(workflowIds) })
    .where(
      and(eq(agentBuilder.id, target.agentId), eq(agentBuilder.workspaceId, target.workspaceId))
    )
}

/**
 * What a finished legacy build changes on the agent. An edit of an existing build invalidates the
 * deploy, tests, and UI made from it; a build that resolves a stale workflow step moves the user
 * on to the tests, or clears the marker when there is nothing after it to redo.
 */
function legacyBuildOutcome(
  agent: Pick<AgentBuilderRow, 'staleFromStep' | 'deployResult' | 'testCasesResult' | 'uiResult'>,
  editedExisting: boolean
) {
  const reset = {
    deployResult: null,
    testCasesResult: null,
    uiResult: null,
    status: 'WORKFLOW_CREATED',
    currentStage: 'WORKFLOW_CREATED',
  }
  if (editedExisting) return { ...reset, staleFromStep: 'test' as const }
  if (agent.staleFromStep !== 'workflow') return {}
  const hadLater = Boolean(agent.deployResult || agent.testCasesResult || agent.uiResult)
  return hadLater ? { ...reset, staleFromStep: 'test' as const } : { staleFromStep: null }
}

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
}

async function loadConnectedCredentialsSummary(
  workspaceId: string,
  userId: string
): Promise<string> {
  try {
    const accessibleCreds = await getAccessibleOAuthCredentials(workspaceId, userId)
    return accessibleCreds
      .filter((cred) => cred.ownerUserId === userId || cred.type === 'service_account')
      .map(
        (cred) =>
          `- providerId: "${cred.providerId}" -> credentialId: "${cred.id}" (${cred.displayName || cred.type})`
      )
      .join('\n')
  } catch (error) {
    logger.warn('Could not load connected credentials summary for workflow prompt', {
      workspaceId,
      userId,
      error: getErrorMessage(error),
    })
    return ''
  }
}

function sseResponse(stream: ReadableStream): Response {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  })
}

function specBuildSummary(result: BuildFromSpecResult): string {
  const main = result.verify.find((entry) => entry.workflowId === result.workflowId)
  const lines = [
    result.summary.trim() || `Workflow "${result.workflowName}" compiled from the spec.`,
  ]
  if (result.failedSub) {
    lines.push(
      `Sub-workflow "${result.failedSub}" failed its test run, so the main workflow was not verified.`
    )
  } else if (main?.succeeded === true) {
    lines.push('Runtime verify passed.')
  } else if (main?.succeeded === false) {
    lines.push('Runtime verify reported failures — use Fix Workflow or Deploy & Test to continue.')
  }
  for (const [name, undone] of Object.entries(result.reverted)) {
    lines.push(`Kept "${name}" as the spec defines it: ${undone.join('; ')}.`)
  }
  return lines.join(' ')
}

function specBuildPayload(result: BuildFromSpecResult) {
  const main = result.verify.find((entry) => entry.workflowId === result.workflowId)
  return {
    workflowId: result.workflowId,
    workflowName: result.workflowName,
    status: 'WORKFLOW_CREATED',
    currentStage: 'WORKFLOW_CREATED',
    summary: specBuildSummary(result),
    thinking: result.thinking.trim() || undefined,
    verify: main
      ? {
          ran: main.ran,
          succeeded: main.succeeded,
          runCount: main.runCount,
          editCount: main.editCount,
          abortedReason: main.abortedReason,
        }
      : null,
  }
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
      updateFromPrd = false,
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
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const wantsStream = request.headers.get('accept')?.includes('text/event-stream') ?? false

    // Only short-circuit when the saved workflow is already populated. A bare
    // Start-only shell must continue into the build path so Generate Workflow
    // can finish in one shot instead of requiring a manual Fix pass.
    const reusable = isReusableBuild({
      buildStatus: agent.buildStatus ?? null,
      buildStartedAt: agent.buildStartedAt ?? null,
      staleFromStep: agent.staleFromStep ?? null,
      hasSpec: Boolean(agent.spec),
      specRevision: agent.specRevision,
      compiledSpecRevision: agent.compiledSpecRevision ?? null,
    })
    if (agent.workflowId && !fix && !updateFromPrd && reusable) {
      const bareShell = await isBareWorkflowShell(agent.workflowId)
      if (!bareShell) {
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
      logger.info('Existing agent workflow is still a bare Start shell; continuing build', {
        agentId,
        workflowId: agent.workflowId,
      })
    }

    if (fix && !agent.workflowId) {
      return NextResponse.json({ error: 'No existing workflow found to fix' }, { status: 400 })
    }
    if (agent.scheduleEnabled) {
      return NextResponse.json({ error: SCHEDULE_ON_MESSAGE }, { status: 409 })
    }

    const target = { workspaceId, agentId }
    const lease = await beginAgentBuild(target)
    if (!lease) {
      return NextResponse.json(
        { error: 'This agent is already being built. Wait for that build to finish.' },
        { status: 409 }
      )
    }
    const finish = async (error: string | null) => {
      try {
        await finishAgentBuild(target, lease, error)
      } catch (finishError) {
        logger.error('Could not record the agent build outcome', {
          agentId,
          error: getErrorMessage(finishError),
        })
      }
    }

    /** Streamed builds record their own outcome when the stream's work ends. */
    const runBuild = async (): Promise<Response> => {
      const spec = readStoredSpec(agentId, agent.spec)
      if (spec) {
        const catalogId =
          (process.env.AGENT_BUILDER_COPILOT_CATALOG_ID as LocalCopilotCatalogId | undefined) ??
          DEFAULT_COPILOT_CATALOG_ID
        const buildParams = {
          agentId,
          workspaceId,
          userId,
          principal: { kind: 'session' as const, userId, sessionId: session.session.id },
          userPermission,
          catalogId,
          spec,
          specRevision: agent.specRevision,
          connectedCredentialsSummary: await loadConnectedCredentialsSummary(workspaceId, userId),
          errorContext: fix ? errorContext?.trim() || undefined : undefined,
        }

        if (!wantsStream) {
          try {
            return NextResponse.json(
              specBuildPayload(await buildAgentWorkflowsFromSpec(buildParams))
            )
          } catch (error) {
            logger.error('Failed to compile agent workflows from spec', {
              agentId,
              error: getErrorMessage(error),
            })
            return NextResponse.json(
              { error: getErrorMessage(error, 'Failed to compile the workflow') },
              { status: 500 }
            )
          }
        }

        let closed = false
        const stream = new ReadableStream({
          async start(controller) {
            const encoder = new TextEncoder()
            const send = (payload: Record<string, unknown>) => {
              if (closed) return
              try {
                controller.enqueue(encoder.encode(formatSSE(payload)))
              } catch {
                closed = true
              }
            }
            let buildError: string | null = BUILD_INTERRUPTED
            try {
              const result = await buildAgentWorkflowsFromSpec({
                ...buildParams,
                onStep: (label) => send({ type: 'step', label }),
                onEvent: (event) => {
                  if (event.type === 'thinking_delta' && event.content) {
                    send({ type: 'thinking', content: event.content })
                  } else if (event.type === 'text_delta' && event.content) {
                    send({ type: 'text', content: event.content })
                  }
                },
              })
              buildError = null
              send({ type: 'done', ...specBuildPayload(result) })
            } catch (error) {
              logger.error('Failed to compile agent workflows from spec', {
                agentId,
                error: getErrorMessage(error),
              })
              buildError = getErrorMessage(error, 'Failed to compile the workflow')
              send({ type: 'error', message: buildError })
            } finally {
              await finish(buildError)
              if (!closed) {
                try {
                  controller.close()
                } catch {
                  closed = true
                }
              }
            }
          },
          cancel() {
            closed = true
          },
        })
        return sseResponse(stream)
      }

      let workflowId = agent.workflowId ?? ''
      let workflowName = agent.agentName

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
          .where(
            and(
              eq(agentBuilder.id, agentId),
              eq(agentBuilder.workspaceId, workspaceId),
              isNull(agentBuilder.deletedAt)
            )
          )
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

      const connectedCredentialsSummary = await loadConnectedCredentialsSummary(workspaceId, userId)

      let currentWorkflowSummary = ''
      if (fix || updateFromPrd) {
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

      const editingExisting = fix || updateFromPrd
      const buildPrompt = editingExisting
        ? [
            updateFromPrd
              ? `Update the existing Arena workflow for the agent "${agent.agentName}" (workflowId: ${workflowId}) in place so it matches the current PRD. Do NOT create a new workflow.`
              : `Inspect and fix the existing Arena workflow for the agent "${agent.agentName}" (workflowId: ${workflowId}) in place. Do NOT create a new workflow.`,
            `Goal: ${agent.goals}`,
            !updateFromPrd && effectiveErrorContext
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
            updateFromPrd ? '\nUpdate Instructions:' : '\nFix Instructions:',
            '- First call get_workflow_context to inspect all blocks, edges, subBlocks, and variable references on this workflow.',
            ...(updateFromPrd
              ? [
                  '- Edit this workflow with edit_workflow so the blocks, connections, Start inputs, and terminal match the new PRD. Do NOT add a second copy of blocks that already do that job.',
                  '- Remove blocks the new PRD no longer needs, and add any tool from Section 6 that is missing. Call get_blocks_metadata before adding a block type that is not already on the canvas.',
                ]
              : [
                  '- MANDATORY: Verify that EVERY tool and integration listed in Section 6 (Tools & Integrations) of the PRD is present and properly wired in the workflow. If any listed tool is missing, call get_blocks_metadata for its Arena block type and add & connect it via edit_workflow.',
                  '- Fix any broken connections, missing blocks, invalid block configurations, missing Start trigger inputs from Section 3 (Inputs & Input Types) of the PRD, invalid Start input types (use ONLY "string", "number", "boolean", "object", "array", or "files"), or runtime/deploy errors.',
                ]),
            ...responseAndTerminalInstructionLines('fix'),
            '- Prefer flat, stable field names on the Response body; put collections under rows/items/results/briefs when returning lists.',
            "- Set each integration block's credential (and any OAuth tool inside an Agent's tools array) to the exact matching credentialId from Connected User Credentials above.",
            '- Do NOT add an Agent (AI/LLM) block to the workflow unless the PRD requires AI reasoning or text terminal output. If the workflow already has an Agent block the PRD does not need, replace it with the deterministic blocks the PRD names.',
            `- You MUST call edit_workflow to apply your changes directly to workflowId ${workflowId}. Do NOT only explain them in text.`,
            '- After editing, call validate_workflow once. Fix at most 2 validation issues with edit_workflow, then STOP.',
            '- Do NOT call run_workflow or get_workflow_run_options in this turn. A separate verify pass runs the workflow afterward.',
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
            '- SINGLE-SHOT BUILD: In this turn you must build the COMPLETE runnable workflow from the PRD. Do NOT stop after configuring Start inputs. Leaving only a Start/starter block is a failed build.',
            ...responseAndTerminalInstructionLines('build'),
            '- Prefer flat, stable field names on the Response body; put collections under rows/items/results/briefs when returning lists. Keep the execute `input` body UI-friendly from Section 3.',
            '- Inspect the current workflow and use edit_workflow to add ALL required blocks and connect them end-to-end from the Start trigger through every PRD step to the correct terminal (Agent for text, Response for structured).',
            '- Prefer one (or a few sequential) edit_workflow call(s) that add every block, wire connections, and set credentials/params together.',
            '- Build the primary workflow on the current workflowId. If the PRD genuinely requires multiple workflows (such as sub-workflows or separate triggered flows), you may create additional workflows with create_workflow and link them from the main workflow (using the `workflow` block) so they are all saved and wired end-to-end.',
            '- MANDATORY: You MUST include EVERY single tool and integration listed in Section 6 (Tools & Integrations) of the PRD. Do NOT skip or omit any listed tool. Call get_blocks_metadata for all required Arena tool/block types from Section 6 before calling edit_workflow, and wire every one of them into the workflow.',
            '- Add an Agent (AI/LLM) block when Section 3 is text terminal OR the PRD requires AI reasoning mid-graph. If the PRD does not need AI and outputs are structured from integrations/code alone, skip Agent and end on Response.',
            '- For any web search requirement, ALWAYS use Exa (`exa`) since the Exa API key is already configured.',
            '- For Start trigger inputFormat fields, map every input field and type directly from Section 3 (Inputs & Input Types) of the PRD, using ONLY valid Arena input types: "string", "number", "boolean", "object", "array", or "files" (NEVER use "json").',
            '- Configure each block with clear prompts, parameters, and variable references between connected blocks.',
            "- Set each integration block's credential (and any OAuth tool inside an Agent's tools array) to the exact matching credentialId from Connected User Credentials above.",
            '- Before finishing, call get_workflow_context once and confirm there is more than a Start block, edges connect the full PRD path, and the sink type matches Section 3 (agent for text, response for structured).',
            '- Then call validate_workflow once. If validation fails, fix with edit_workflow at most 2 times, then STOP.',
            '- Do NOT call run_workflow or get_workflow_run_options in this build turn. A separate verify pass runs the workflow afterward. When blocks are wired and validated, stop calling tools immediately.',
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
            let buildError: string | null = BUILD_INTERRUPTED
            const fail = (message: string) => {
              buildError = message
              send({ type: 'error', message })
            }
            const linkWorkflow = async (linkedId: string) => {
              if (relatedWorkflowIds.has(linkedId)) return
              relatedWorkflowIds.add(linkedId)
              await saveLinkedWorkflowIds(target, relatedWorkflowIds)
            }

            try {
              send({
                type: 'step',
                label: updateFromPrd
                  ? `Updating workflow "${workflowName}" to match the PRD...`
                  : fix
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
                    return 'Preparing workflow test inputs...'
                  case 'run_workflow':
                    return 'Verifying workflow with a test run...'
                  case 'run_workflow_until_block':
                  case 'run_block':
                  case 'run_from_block':
                    return 'Re-testing workflow...'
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
                disabledTools: fix
                  ? ['create_workflow', ...BUILD_DISABLED_TOOLS]
                  : [...BUILD_DISABLED_TOOLS],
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
                  await linkWorkflow((event.output as { workflowId: string }).workflowId)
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
              await applyHeldInlineToolSecrets({
                agentId,
                workflowIds: relatedWorkflowIds,
                retainHold: true,
              })
              if (prdContent) {
                await syncStartInputFormatFromPrd(workflowId, prdContent)
              }

              // At most MAX_BUILD_RETRIES extra passes if the first build left only Start.
              // As soon as the graph has real blocks, stop — do not keep calling Local Copilot
              // for self-test/auto-fix loops (that felt like generation never finishing).
              for (let retry = 1; retry <= MAX_BUILD_RETRIES; retry++) {
                if (!(await isBareWorkflowShell(workflowId))) {
                  send({ type: 'step', label: 'Workflow graph built — finishing...' })
                  break
                }

                logger.warn('Workflow build left a bare Start shell; retrying populate', {
                  agentId,
                  workflowId,
                  retry,
                  maxRetries: MAX_BUILD_RETRIES,
                })
                send({
                  type: 'step',
                  label: `Workflow incomplete (Start only) — retry ${retry}/${MAX_BUILD_RETRIES}...`,
                })

                const populatePrompt = [
                  `The Arena workflow "${agent.agentName}" (workflowId: ${workflowId}) still has ONLY a Start/starter block. That is incomplete.`,
                  'Populate the COMPLETE runnable workflow from the PRD in this turn. Do NOT stop after Start inputs.',
                  'When the blocks are added and wired, stop. Do not keep calling tools in a loop.',
                  prdToolsSection
                    ? `\n--- Required Tools & Integrations from PRD (MANDATORY — MUST include ALL) ---\n${prdToolsSection}`
                    : '',
                  connectedCredentialsSummary
                    ? `\n--- Connected User Credentials ---\n${connectedCredentialsSummary}`
                    : '',
                  prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
                  '\nInstructions:',
                  ...responseAndTerminalInstructionLines('populate'),
                  '- Call get_blocks_metadata for every required block type from Section 6, then edit_workflow to add ALL blocks and wire Start → … → the correct terminal.',
                  '- Include every Section 6 tool/integration. Prefer one or a few sequential edit_workflow calls.',
                  '- Add an Agent block when text terminal or AI reasoning is required; otherwise use deterministic blocks ending in Response (Editor/json) for structured PRDs.',
                  '- Set credentials from Connected User Credentials. Map Start inputFormat from Section 3 using only string|number|boolean|object|array|files; keep execute input/output UI-friendly.',
                  '- Call validate_workflow once, then stop. Do NOT create a new workflow. Do NOT re-run the same tools repeatedly. Do NOT call run_workflow here.',
                ]
                  .filter(Boolean)
                  .join('\n')

                const populatePatchIds: string[] = []
                for await (const event of runLocalCopilotAgent({
                  userId,
                  workspaceId,
                  workflowId,
                  message: populatePrompt,
                  userPermission,
                  catalogId,
                  disabledTools: ['create_workflow', ...BUILD_DISABLED_TOOLS],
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
                  } else if (
                    event.type === 'tool_call_result' &&
                    event.toolName === 'create_workflow' &&
                    event.success &&
                    event.output &&
                    typeof event.output === 'object' &&
                    typeof (event.output as { workflowId?: unknown }).workflowId === 'string'
                  ) {
                    await linkWorkflow((event.output as { workflowId: string }).workflowId)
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
                await applyHeldInlineToolSecrets({
                  agentId,
                  workflowIds: relatedWorkflowIds,
                  retainHold: true,
                })
                if (prdContent) {
                  await syncStartInputFormatFromPrd(workflowId, prdContent)
                }
              }

              if (await isBareWorkflowShell(workflowId)) {
                logger.error('Workflow still bare after max retries', {
                  agentId,
                  workflowId,
                  maxRetries: MAX_BUILD_RETRIES,
                })
                fail(BARE_SHELL_MESSAGE)
                return
              }

              // Bounded run→fix pass with app-owned caps. Does not block WORKFLOW_CREATED.
              const skipVerify = verifySkipReason(readStoredSpec(agentId, agent.spec))
              let verifyOutcome: Awaited<ReturnType<typeof runWorkflowVerifyPass>>
              if (skipVerify) {
                send({ type: 'step', label: skipVerify })
                verifyOutcome = {
                  ran: false,
                  succeeded: null,
                  runCount: 0,
                  editCount: 0,
                  abortedReason: skipVerify,
                  patchIds: [],
                  thinking: '',
                  summary: skipVerify,
                }
              } else {
                send({ type: 'step', label: 'Verifying workflow with a test run...' })
                let verifyRunSeen = false
                verifyOutcome = await runWorkflowVerifyPass({
                  agentId,
                  agentName: agent.agentName,
                  workflowId,
                  goals: agent.goals,
                  prdContent,
                  prdToolsSection,
                  connectedCredentialsSummary,
                  errorContext: effectiveErrorContext || undefined,
                  userId,
                  workspaceId,
                  userPermission,
                  catalogId,
                  onEvent: (event) => {
                    if (event.type === 'thinking_delta' && event.content) {
                      send({ type: 'thinking', content: event.content })
                    } else if (event.type === 'text_delta' && event.content) {
                      send({ type: 'text', content: event.content })
                    } else if (event.type === 'tool_call_start') {
                      const label =
                        event.toolName === 'edit_workflow'
                          ? 'Fixing runtime errors...'
                          : event.toolName === 'run_workflow' && verifyRunSeen
                            ? 'Re-testing workflow...'
                            : formatToolStep(event.toolName)
                      if (event.toolName === 'run_workflow') verifyRunSeen = true
                      if (label !== lastStepLabel) {
                        lastStepLabel = label
                        send({ type: 'step', label })
                      }
                    } else if (event.type === 'error') {
                      logger.warn('Verify pass emitted error (build still completes)', {
                        agentId,
                        workflowId,
                        error: event.message,
                      })
                    }
                  },
                })
              }
              thinking += verifyOutcome.thinking
              summary += verifyOutcome.summary
              if (verifyOutcome.abortedReason) {
                thinking += `\n[verify] ${verifyOutcome.abortedReason}\n`
                send({ type: 'step', label: verifyOutcome.abortedReason })
              }

              for (const patchId of verifyOutcome.patchIds) {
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
                await coerceWorkflowResponseBlocksToEditor(targetWorkflowId)
              }
              await applyHeldInlineToolSecrets({
                agentId,
                workflowIds: relatedWorkflowIds,
              })
              if (prdContent) {
                await syncStartInputFormatFromPrd(workflowId, prdContent)
              }

              const buildFailed =
                copilotError &&
                !summary &&
                proposedPatchIds.length === 0 &&
                verifyOutcome.patchIds.length === 0
              await db
                .update(agentBuilder)
                .set({
                  workflowIds: Array.from(relatedWorkflowIds),
                  ...(buildFailed ? {} : legacyBuildOutcome(agent, fix || updateFromPrd)),
                })
                .where(
                  and(
                    eq(agentBuilder.id, agentId),
                    eq(agentBuilder.workspaceId, workspaceId),
                    isNull(agentBuilder.deletedAt)
                  )
                )

              if (buildFailed && copilotError) {
                fail(copilotError)
                return
              }

              logger.info('Created workflow for agent builder', {
                agentId,
                workflowId,
                workspaceId,
                userId,
                appliedPatches: proposedPatchIds.length + verifyOutcome.patchIds.length,
                verify: {
                  ran: verifyOutcome.ran,
                  succeeded: verifyOutcome.succeeded,
                  runCount: verifyOutcome.runCount,
                  editCount: verifyOutcome.editCount,
                  abortedReason: verifyOutcome.abortedReason,
                },
              })

              const verifyNote = !verifyOutcome.ran
                ? ' Runtime verify did not run a test execution.'
                : verifyOutcome.succeeded === true
                  ? ' Runtime verify passed.'
                  : verifyOutcome.succeeded === false
                    ? ' Runtime verify reported failures — use Fix Workflow or Deploy & Test to continue.'
                    : ''

              buildError = null
              send({
                type: 'done',
                workflowId,
                workflowName,
                status: 'WORKFLOW_CREATED',
                currentStage: 'WORKFLOW_CREATED',
                summary:
                  (summary.trim() || `Workflow "${workflowName}" created successfully.`) +
                  verifyNote,
                thinking: thinking.trim() || undefined,
                verify: {
                  ran: verifyOutcome.ran,
                  succeeded: verifyOutcome.succeeded,
                  runCount: verifyOutcome.runCount,
                  editCount: verifyOutcome.editCount,
                  abortedReason: verifyOutcome.abortedReason,
                },
              })
            } catch (error) {
              const msg = getErrorMessage(error, 'Failed to build workflow with Local Copilot')
              logger.error('Copilot workflow build stream encountered an error', {
                agentId,
                workflowId,
                error: msg,
              })
              fail(msg)
            } finally {
              await finish(buildError)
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
      let verifyOutcome: Awaited<ReturnType<typeof runWorkflowVerifyPass>> | null = null

      try {
        for await (const event of runLocalCopilotAgent({
          userId,
          workspaceId,
          workflowId,
          message: buildPrompt,
          userPermission,
          catalogId,
          disabledTools: fix
            ? ['create_workflow', ...BUILD_DISABLED_TOOLS]
            : [...BUILD_DISABLED_TOOLS],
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
        await applyHeldInlineToolSecrets({
          agentId,
          workflowIds: [workflowId],
          retainHold: true,
        })
        if (prdContent) {
          await syncStartInputFormatFromPrd(workflowId, prdContent)
        }

        if (!(await isBareWorkflowShell(workflowId))) {
          const skipVerify = verifySkipReason(readStoredSpec(agentId, agent.spec))
          verifyOutcome = skipVerify
            ? {
                ran: false,
                succeeded: null,
                runCount: 0,
                editCount: 0,
                abortedReason: skipVerify,
                patchIds: [],
                thinking: '',
                summary: skipVerify,
              }
            : await runWorkflowVerifyPass({
                agentId,
                agentName: agent.agentName,
                workflowId,
                goals: agent.goals,
                prdContent,
                prdToolsSection,
                connectedCredentialsSummary,
                errorContext: effectiveErrorContext || undefined,
                userId,
                workspaceId,
                userPermission,
                catalogId,
              })
          for (const patchId of verifyOutcome.patchIds) {
            await applyProposedPatch({
              patchId,
              userId,
              workspaceId,
              workflowId,
            })
          }
          await fillEmptyOAuthCredentials({ workflowId, workspaceId, userId })
          await applyHeldInlineToolSecrets({ agentId, workflowIds: [workflowId] })
          await coerceWorkflowResponseBlocksToEditor(workflowId)
          if (prdContent) {
            await syncStartInputFormatFromPrd(workflowId, prdContent)
          }
          summary += verifyOutcome.summary
        } else {
          await coerceWorkflowResponseBlocksToEditor(workflowId)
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
      if (!verifyOutcome) {
        return NextResponse.json({ error: copilotError ?? BARE_SHELL_MESSAGE }, { status: 500 })
      }

      logger.info('Created workflow for agent builder', {
        agentId,
        workflowId,
        workspaceId,
        userId,
        appliedPatches: proposedPatchIds.length + (verifyOutcome?.patchIds.length ?? 0),
        verify: verifyOutcome
          ? {
              ran: verifyOutcome.ran,
              succeeded: verifyOutcome.succeeded,
              runCount: verifyOutcome.runCount,
              editCount: verifyOutcome.editCount,
            }
          : null,
      })

      const verifyNote = !verifyOutcome
        ? ''
        : !verifyOutcome.ran
          ? ' Runtime verify did not run a test execution.'
          : verifyOutcome.succeeded === true
            ? ' Runtime verify passed.'
            : verifyOutcome.succeeded === false
              ? ' Runtime verify reported failures — use Fix Workflow or Deploy & Test to continue.'
              : ''

      const outcome = legacyBuildOutcome(agent, fix || updateFromPrd)
      if (Object.keys(outcome).length > 0) {
        await db
          .update(agentBuilder)
          .set(outcome)
          .where(
            and(
              eq(agentBuilder.id, agentId),
              eq(agentBuilder.workspaceId, workspaceId),
              isNull(agentBuilder.deletedAt)
            )
          )
      }

      return NextResponse.json({
        workflowId,
        workflowName,
        status: 'WORKFLOW_CREATED',
        currentStage: 'WORKFLOW_CREATED',
        summary:
          (summary.trim() || `Workflow "${workflowName}" created successfully.`) + verifyNote,
        verify: verifyOutcome
          ? {
              ran: verifyOutcome.ran,
              succeeded: verifyOutcome.succeeded,
              runCount: verifyOutcome.runCount,
              editCount: verifyOutcome.editCount,
              abortedReason: verifyOutcome.abortedReason,
            }
          : null,
      })
    }

    try {
      const response = await runBuild()
      if (!response.headers.get('content-type')?.includes('text/event-stream')) {
        await finish(response.ok ? null : await responseError(response))
      }
      return response
    } catch (error) {
      await finish(getErrorMessage(error, 'The workflow build failed'))
      throw error
    }
  }
)
