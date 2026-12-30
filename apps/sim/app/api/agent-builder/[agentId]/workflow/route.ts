import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { applyAgentBuilderPatch } from '@/lib/agent-builder/apply-patch'
import { coerceWorkflowResponseBlocksToEditor } from '@/lib/agent-builder/coerce-response-editor-mode'
import {
  type EnsuredSpecWorkflow,
  ensureSpecWorkflows,
  specWorkflowInventoryLines,
} from '@/lib/agent-builder/ensure-spec-workflows'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { freezeAgentGraphs } from '@/lib/agent-builder/graph-freeze'
import { collectSpecGraphIssues } from '@/lib/agent-builder/graph-gate'
import { stampAgentGraphs } from '@/lib/agent-builder/graph-stamp'
import { copilotEventToClientPayload } from '@/lib/agent-builder/harness-events'
import { clearedTestCasesResult } from '@/lib/agent-builder/harness-result'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import { populateExtraSpecWorkflows } from '@/lib/agent-builder/populate-spec-workflow'
import { finalizeAgentBuilderWorkflows } from '@/lib/agent-builder/sanitize-built-workflow'
import { requireConfirmedAgentSpec } from '@/lib/agent-builder/spec-store'
import { disconnectedSpecTools } from '@/lib/agent-builder/spec-tools'
import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'
import { runAgentTestHarness } from '@/lib/agent-builder/test-harness'
import {
  BUILD_DISABLED_TOOLS,
  MULTI_WORKFLOW_BUILD_LINES,
  responseAndTerminalInstructionLines,
  specApiContractLines,
} from '@/lib/agent-builder/workflow-build-prompts'
import { createAgentBuilderWorkflowContract } from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getAccessibleOAuthCredentials } from '@/lib/credentials/environment'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { checkWorkspaceAccess } from '@/lib/workspaces/permissions/utils'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import {
  isLocalCopilotCatalogId,
  type LocalCopilotCatalogId,
} from '@/local-copilot/lib/model-catalog'
import { getMessages } from '@/local-copilot/lib/persistence/store'
import type { LocalCopilotMessageContent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderWorkflowAPI')

/** Max extra Local Copilot passes after the first build while the spec graph gate fails. */
const MAX_BUILD_RETRIES = 2

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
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
    const { workspaceId, fix = false, updateFromPrd = false, errorContext } = parsed.data.body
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
    const cookieHeader = request.headers.get('cookie') ?? ''
    const userEmail = session.user.email ?? ''

    let loadedSpec
    try {
      loadedSpec = await requireConfirmedAgentSpec({
        workspaceId,
        prdPath: agent.prdPath ?? null,
        agentName: agent.agentName,
        agentId,
      })
    } catch (error) {
      return NextResponse.json({ error: getErrorMessage(error) }, { status: 409 })
    }
    const spec = loadedSpec.stored.spec
    const heldSecretTypes = new Set(
      Object.keys(agent.toolSecrets ?? {}).filter((blockType) => blockType.length > 0)
    )
    const disconnected = await disconnectedSpecTools({
      spec,
      workspaceId,
      userId,
      heldSecretTypes,
    })
    if (disconnected.length > 0) {
      return NextResponse.json(
        { error: `Connect required tools before building: ${disconnected.join(', ')}.` },
        { status: 409 }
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

    const prdContent = loadedSpec.markdown
    const specJson = JSON.stringify(spec)
    const prdToolsSection = spec.tools.join(', ')

    let ensuredWorkflows: EnsuredSpecWorkflow[]
    try {
      ensuredWorkflows = await ensureSpecWorkflows({
        spec,
        workspaceId,
        userId,
        primaryWorkflowId: workflowId,
        existingWorkflowIds: agent.workflowIds ?? [],
        onOwnedIds: async (workflowIds) => {
          await db
            .update(agentBuilder)
            .set({ workflowIds })
            .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
        },
      })
    } catch (error) {
      return NextResponse.json({ error: getErrorMessage(error) }, { status: 409 })
    }
    const ownedWorkflowIds = ensuredWorkflows.map((workflow) => workflow.workflowId)
    const specWorkflowInventory = specWorkflowInventoryLines(ensuredWorkflows).join('\n')
    const sessionId = session.session?.id ?? userId
    try {
      await stampAgentGraphs({
        spec,
        workspaceId,
        userId,
        sessionId,
        agentId,
        primaryWorkflowId: workflowId,
        workflowIds: ownedWorkflowIds,
      })
    } catch (error) {
      return NextResponse.json({ error: getErrorMessage(error) }, { status: 409 })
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
            ? `Update the existing Arena workflows for the agent "${agent.agentName}" (primary workflowId: ${workflowId}) so they match the current PRD.`
            : `Inspect and fix the existing Arena workflows for the agent "${agent.agentName}" (primary workflowId: ${workflowId}).`,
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
          ...specApiContractLines(specJson),
          `\n--- Agent spec JSON ---\n${specJson}`,
          specWorkflowInventory,
          prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
          transcript ? `\n--- Clarification Conversation ---\n${transcript}` : '',
          updateFromPrd ? '\nUpdate Instructions:' : '\nFix Instructions:',
          '- First call get_workflow_context to inspect all blocks, edges, subBlocks, and variable references on this workflow. Inspect every linked workflow the same way, passing that workflowId.',
          ...MULTI_WORKFLOW_BUILD_LINES,
          ...(updateFromPrd
            ? [
                '- Edit the existing workflows with edit_workflow so the blocks, connections, Start inputs, and terminal match the new PRD. Do NOT add a second copy of blocks that already do that job.',
                '- Remove blocks the new PRD no longer needs, and add any tool from Section 6 that is missing. Call get_blocks_metadata before adding a block type that is not already on the canvas.',
                '- Do not create another workflow. Extra spec APIs already have their own workflowIds.',
              ]
            : [
                '- Put only the Section 6 tools this spec API needs on this canvas. A list or get API that only reads a table does not get every product tool. If a required tool for this API is missing, call get_blocks_metadata for its Arena block type and add & connect it via edit_workflow.',
                '- Fix any broken connections, missing blocks, invalid block configurations, missing Start trigger inputs from Section 3 (Inputs & Input Types) of the PRD, invalid Start input types (use ONLY "string", "number", "boolean", "object", "array", or "files"), or runtime/deploy errors.',
                '- Do not create another workflow. Extra spec APIs already have their own workflowIds.',
              ]),
          ...responseAndTerminalInstructionLines('fix'),
          '- Prefer flat, stable field names on the Response body; put collections under rows/items/results/briefs when returning lists.',
          "- Set each integration block's credential (and any OAuth tool inside an Agent's tools array) to the exact matching credentialId from Connected User Credentials above.",
          '- Do NOT add an Agent (AI/LLM) block to the workflow unless the PRD requires AI reasoning or text terminal output. If the workflow already has an Agent block the PRD does not need, replace it with the deterministic blocks the PRD names.',
          `- You MUST call edit_workflow to apply your changes. Pass workflowId ${workflowId} for the primary workflow, and the linked workflowId when editing another workflow. Do NOT only explain them in text.`,
          '- After editing, call validate_workflow once. Fix at most 2 validation issues with edit_workflow, then STOP.',
          '- Do NOT call run_workflow or get_workflow_run_options in this turn. A separate verify pass runs the workflow afterward.',
        ]
          .filter(Boolean)
          .join('\n')
      : [
          `Build the complete, runnable Arena workflow for the agent "${agent.agentName}" on the current workflow (workflowId: ${workflowId}).`,
          'This turn is pinned to the primary canvas. Build only the first spec execute API here. Extra spec APIs are populated on their own workflowIds after this turn.',
          `Goal: ${agent.goals}`,
          prdToolsSection
            ? `\n--- Required Tools & Integrations from PRD (MANDATORY — MUST include ALL) ---\n${prdToolsSection}`
            : '',
          connectedCredentialsSummary
            ? `\n--- Connected User Credentials (use these exact credentialId values on matching integration blocks & agent tools) ---\n${connectedCredentialsSummary}`
            : '',
          ...specApiContractLines(specJson),
          `\n--- Agent spec JSON ---\n${specJson}`,
          specWorkflowInventory,
          prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
          transcript ? `\n--- Clarification Conversation ---\n${transcript}` : '',
          '\nInstructions:',
          '- SINGLE-SHOT BUILD: Finish the stamped graph for this spec API. Start, terminals, tables, and persist/load blocks are already on the canvas. Fill Agent prompts and Function mapping. Do not invent Start fields, Response keys, or table ids.',
          ...responseAndTerminalInstructionLines('build'),
          '- Prefer the spec output names on the Response body. Keep the execute input body on the spec Start fields.',
          '- Inspect the current workflow and use edit_workflow to complete interior mapping through the correct terminal (Agent for text, Response for structured).',
          '- Prefer one (or a few sequential) edit_workflow call(s) that add missing interior blocks and set credentials/params together.',
          ...MULTI_WORKFLOW_BUILD_LINES,
          '- Include only the spec tools this primary spec API needs. Extra spec APIs are built on their own workflowIds, so do not copy every product tool onto this canvas. Call get_blocks_metadata for those Arena tool/block types before calling edit_workflow, and wire each needed tool.',
          '- Add an Agent (AI/LLM) block when the spec API is a text terminal OR the spec requires AI reasoning mid-graph. If the spec does not need AI and outputs are structured from tables or code alone, keep the stamped Response.',
          '- Use only the tools listed on the confirmed spec. Do not add Exa unless the spec lists it.',
          '- Leave Start inputFormat as the server stamped it from the spec. Do not add undeclared Start fields.',
          '- When the graph reads Start files, a missing or unreadable file must not abort the run. Keep the Agent as the terminal and pass the read error through so the reply can say the file could not be read.',
          '- Configure each block with clear prompts, parameters, and variable references between connected blocks.',
          "- Set each integration block's credential (and any OAuth tool inside an Agent's tools array) to the exact matching credentialId from Connected User Credentials above.",
          '- Before finishing, call get_workflow_context once and confirm there is more than a Start block, edges connect the full PRD path, and the sink type matches Section 3 (agent for text, response for structured).',
          '- Then call validate_workflow once. If validation fails, fix with edit_workflow at most 2 times, then STOP.',
          '- Do NOT call run_workflow or get_workflow_run_options in this build turn. A separate verify pass runs the workflow afterward. When blocks are wired and validated, stop calling tools immediately.',
        ]
          .filter(Boolean)
          .join('\n')

    const catalogOverride = process.env.AGENT_BUILDER_COPILOT_CATALOG_ID?.trim()
    const catalogId: LocalCopilotCatalogId | undefined =
      catalogOverride && isLocalCopilotCatalogId(catalogOverride) ? catalogOverride : undefined
    const copilotModel = catalogId ? { catalogId } : { config: getAgentBuilderModelConfig() }

    if (wantsStream) {
      let streamClosed = false
      const stream = new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder()
          let summary = ''
          let thinking = ''
          const proposedPatches: Array<{ patchId: string; workflowId: string }> = []
          const relatedWorkflowIds = new Set<string>(ownedWorkflowIds)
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
                case 'create_workflow':
                  return 'Creating an additional workflow...'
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
              ...copilotModel,
              disabledTools: ['create_workflow', ...BUILD_DISABLED_TOOLS],
              restrictWorkflowIds: Array.from(relatedWorkflowIds),
            })) {
              const live = copilotEventToClientPayload(event)
              if (live) send(live)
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
                proposedPatches.push({
                  patchId: event.patchId,
                  workflowId: event.workflowId || workflowId,
                })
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

            if (proposedPatches.length > 0) {
              send({ type: 'step', label: 'Saving finalized workflow to workspace...' })
            }

            for (const patch of proposedPatches) {
              await applyProposedPatch({
                patchId: patch.patchId,
                userId,
                workspaceId,
                workflowId: patch.workflowId,
                allowedWorkflowIds: Array.from(relatedWorkflowIds),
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
            await freezeAgentGraphs({
              spec,
              workspaceId,
              userId,
              sessionId,
              agentId,
              primaryWorkflowId: workflowId,
              workflowIds: Array.from(relatedWorkflowIds),
            })

            const populateExtras = async () => {
              await populateExtraSpecWorkflows({
                specWorkflows: ensuredWorkflows,
                spec,
                workspaceId,
                userId,
                userPermission,
                primaryWorkflowId: workflowId,
                specJson,
                specWorkflowInventory,
                prdContent,
                ...copilotModel,
                sendStep: (label) => send({ type: 'step', label }),
                onEvent: (event) => {
                  const live = copilotEventToClientPayload(event)
                  if (live) send(live)
                  if (event.type === 'thinking_delta' && event.content) {
                    thinking += event.content
                    send({ type: 'thinking', content: event.content })
                  } else if (event.type === 'text_delta' && event.content) {
                    summary += event.content
                    send({ type: 'text', content: event.content })
                  }
                },
              })
              await freezeAgentGraphs({
                spec,
                workspaceId,
                userId,
                sessionId,
                agentId,
                primaryWorkflowId: workflowId,
                workflowIds: Array.from(relatedWorkflowIds),
              })
            }

            await populateExtras()

            // Extra Copilot passes while the spec graph gate still fails.
            for (let retry = 1; retry <= MAX_BUILD_RETRIES; retry++) {
              const gateAfterBuild = await collectSpecGraphIssues({
                spec,
                workspaceId,
                primaryWorkflowId: workflowId,
                workflowIds: Array.from(relatedWorkflowIds),
              })
              if (gateAfterBuild.length === 0) {
                send({ type: 'step', label: 'Workflow graph built — finishing...' })
                break
              }

              logger.warn('Workflow build failed the spec graph gate; retrying populate', {
                agentId,
                workflowId,
                retry,
                maxRetries: MAX_BUILD_RETRIES,
              })
              send({
                type: 'step',
                label: `Workflow graph gate failed — retry ${retry}/${MAX_BUILD_RETRIES}...`,
              })

              await populateExtras()
              await freezeAgentGraphs({
                spec,
                workspaceId,
                userId,
                sessionId,
                agentId,
                primaryWorkflowId: workflowId,
                workflowIds: Array.from(relatedWorkflowIds),
              })
              const gateAfterExtras = await collectSpecGraphIssues({
                spec,
                workspaceId,
                primaryWorkflowId: workflowId,
                workflowIds: Array.from(relatedWorkflowIds),
              })
              if (gateAfterExtras.length === 0) {
                send({ type: 'step', label: 'Workflow graph built — finishing...' })
                break
              }
              const primaryIssues = gateAfterExtras.filter((item) => item.workflowId === workflowId)
              if (primaryIssues.length === 0) continue

              const populatePrompt = [
                `The Arena workflows for "${agent.agentName}" (primary workflowId: ${workflowId}) failed the spec graph gate.`,
                `Graph issues:\n${primaryIssues
                  .map((item) => `- ${item.name} (${item.workflowId}): ${item.issues.join(' ')}`)
                  .join('\n')}`,
                'Repair the primary workflow so Start fields, terminal, tools, and style match the first spec API. Do NOT stop after Start inputs.',
                'When the graph gate would pass, stop. Do not keep calling tools in a loop.',
                prdToolsSection
                  ? `\n--- Required Tools & Integrations from PRD (MANDATORY — MUST include ALL) ---\n${prdToolsSection}`
                  : '',
                connectedCredentialsSummary
                  ? `\n--- Connected User Credentials ---\n${connectedCredentialsSummary}`
                  : '',
                ...specApiContractLines(specJson),
                `\n--- Agent spec JSON ---\n${specJson}`,
                specWorkflowInventory,
                prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
                '\nInstructions:',
                ...responseAndTerminalInstructionLines('populate'),
                '- If a graph issue names a Start field that is not on Start, stop reading that field. Do not add it to Start.',
                '- Call get_blocks_metadata for every required block type from Section 6, then edit_workflow to add ALL blocks and wire Start → … → the correct terminal.',
                '- Include every Section 6 tool/integration. Prefer one or a few sequential edit_workflow calls.',
                '- Add an Agent block when text terminal or AI reasoning is required; otherwise use deterministic blocks ending in Response (Editor/json) for structured PRDs.',
                '- Set credentials from Connected User Credentials. Map Start inputFormat from Section 3 using only string|number|boolean|object|array|files; keep execute input/output UI-friendly.',
                ...MULTI_WORKFLOW_BUILD_LINES,
                '- Call validate_workflow once, then stop. Do NOT re-run the same tools repeatedly. Do NOT call run_workflow here.',
              ]
                .filter(Boolean)
                .join('\n')

              const populatePatches: Array<{ patchId: string; workflowId: string }> = []
              for await (const event of runLocalCopilotAgent({
                userId,
                workspaceId,
                workflowId,
                message: populatePrompt,
                userPermission,
                ...copilotModel,
                disabledTools: ['create_workflow', ...BUILD_DISABLED_TOOLS],
                restrictWorkflowIds: Array.from(relatedWorkflowIds),
              })) {
                const live = copilotEventToClientPayload(event)
                if (live) send(live)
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
                  relatedWorkflowIds.add((event.output as { workflowId: string }).workflowId)
                } else if (event.type === 'text_delta' && event.content) {
                  summary += event.content
                  send({ type: 'text', content: event.content })
                } else if (event.type === 'patch_proposed' && event.patchId) {
                  populatePatches.push({
                    patchId: event.patchId,
                    workflowId: event.workflowId || workflowId,
                  })
                }
              }

              for (const patch of populatePatches) {
                await applyProposedPatch({
                  patchId: patch.patchId,
                  userId,
                  workspaceId,
                  workflowId: patch.workflowId,
                  allowedWorkflowIds: Array.from(relatedWorkflowIds),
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
              await freezeAgentGraphs({
                spec,
                workspaceId,
                userId,
                sessionId,
                agentId,
                primaryWorkflowId: workflowId,
                workflowIds: Array.from(relatedWorkflowIds),
              })
            }

            await populateExtras()
            await freezeAgentGraphs({
              spec,
              workspaceId,
              userId,
              sessionId,
              agentId,
              primaryWorkflowId: workflowId,
              workflowIds: Array.from(relatedWorkflowIds),
            })

            const gateAfterRetries = await collectSpecGraphIssues({
              spec,
              workspaceId,
              primaryWorkflowId: workflowId,
              workflowIds: Array.from(relatedWorkflowIds),
            })
            if (gateAfterRetries.length > 0) {
              logger.error('Workflow graph gate failed after max retries', {
                agentId,
                workflowId,
                maxRetries: MAX_BUILD_RETRIES,
                issues: gateAfterRetries,
              })
              await db
                .update(agentBuilder)
                .set({ workflowIds: Array.from(relatedWorkflowIds) })
                .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
              send({
                type: 'error',
                message: gateAfterRetries
                  .flatMap((item) => item.issues.map((issue) => `${item.name}: ${issue}`))
                  .join(' '),
              })
              return
            }

            const gateBeforeLinked = await collectSpecGraphIssues({
              spec,
              workspaceId,
              primaryWorkflowId: workflowId,
              workflowIds: Array.from(relatedWorkflowIds),
            })
            for (const linkedWorkflowId of relatedWorkflowIds) {
              if (linkedWorkflowId === workflowId) continue
              const linkedIssues = gateBeforeLinked.filter(
                (item) => item.workflowId === linkedWorkflowId
              )
              if (linkedIssues.length === 0) continue
              send({
                type: 'step',
                label: 'Repairing a linked workflow that failed the spec graph gate...',
              })
              const linkedPopulatePatches: Array<{ patchId: string; workflowId: string }> = []
              const linkedPopulatePrompt = [
                `Repair the linked Arena workflow (workflowId: ${linkedWorkflowId}) for the agent "${agent.agentName}".`,
                `The primary workflowId is ${workflowId}.`,
                `Graph issues:\n${linkedIssues
                  .map((item) => `- ${item.name}: ${item.issues.join(' ')}`)
                  .join('\n')}`,
                'Add every block the spec requires for this workflow and wire it end-to-end.',
                `Pass workflowId ${linkedWorkflowId} on every edit_workflow, get_workflow_context, and validate_workflow call.`,
                ...specApiContractLines(specJson),
                `\n--- Agent spec JSON ---\n${specJson}`,
                specWorkflowInventory,
                prdContent ? `\n--- Agent PRD ---\n${prdContent}` : '',
                '\nInstructions:',
                ...responseAndTerminalInstructionLines('populate'),
                ...MULTI_WORKFLOW_BUILD_LINES,
                '- If a graph issue names a Start field that is not on Start, stop reading that field. Do not add it to Start.',
                '- Call validate_workflow once, then stop. Do NOT call run_workflow here.',
              ]
                .filter(Boolean)
                .join('\n')
              for await (const event of runLocalCopilotAgent({
                userId,
                workspaceId,
                workflowId: linkedWorkflowId,
                message: linkedPopulatePrompt,
                userPermission,
                ...copilotModel,
                disabledTools: ['create_workflow', ...BUILD_DISABLED_TOOLS],
                restrictWorkflowIds: Array.from(relatedWorkflowIds),
              })) {
                const live = copilotEventToClientPayload(event)
                if (live) send(live)
                if (event.type === 'thinking_delta' && event.content) {
                  thinking += event.content
                  send({ type: 'thinking', content: event.content })
                } else if (event.type === 'text_delta' && event.content) {
                  summary += event.content
                  send({ type: 'text', content: event.content })
                } else if (event.type === 'patch_proposed' && event.patchId) {
                  linkedPopulatePatches.push({
                    patchId: event.patchId,
                    workflowId: event.workflowId || linkedWorkflowId,
                  })
                }
              }
              for (const patch of linkedPopulatePatches) {
                await applyProposedPatch({
                  patchId: patch.patchId,
                  userId,
                  workspaceId,
                  workflowId: patch.workflowId,
                  allowedWorkflowIds: Array.from(relatedWorkflowIds),
                })
              }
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
            await freezeAgentGraphs({
              spec,
              workspaceId,
              userId,
              sessionId,
              agentId,
              primaryWorkflowId: workflowId,
              workflowIds: Array.from(relatedWorkflowIds),
            })
            const finalizedWorkflowIds = await finalizeAgentBuilderWorkflows({
              primaryWorkflowId: workflowId,
              workflowIds: relatedWorkflowIds,
            })
            relatedWorkflowIds.clear()
            for (const finalizedWorkflowId of finalizedWorkflowIds) {
              relatedWorkflowIds.add(finalizedWorkflowId)
            }

            await db
              .update(agentBuilder)
              .set({
                workflowIds: Array.from(relatedWorkflowIds),
                status: 'WORKFLOW_CREATED',
                currentStage: 'WORKFLOW_CREATED',
                ...(fix || updateFromPrd
                  ? {
                      deployResult: null,
                      testCasesResult: clearedTestCasesResult(agent.testCasesResult, {
                        needsWorkflowRepair: false,
                      }),
                      uiResult: null,
                      staleFromStep: 'test' as const,
                    }
                  : {}),
              })
              .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

            send({ type: 'step', label: 'Running every PRD test case...' })
            const harnessResult = await runAgentTestHarness({
              agentId,
              workspaceId,
              userId,
              userPermission,
              agentName: agent.agentName,
              goals: agent.goals,
              workflowId,
              workflowIds: Array.from(relatedWorkflowIds),
              prdPath: agent.prdPath ?? null,
              deployed: false,
              cookieHeader,
              userEmail,
              onEvent: (event) => {
                const live = copilotEventToClientPayload(event)
                if (live) send(live)
                if (event.type === 'thinking_delta' && event.content) {
                  thinking += event.content
                  send({ type: 'thinking', content: event.content })
                } else if (event.type === 'text_delta' && event.content) {
                  summary += event.content
                  send({ type: 'text', content: event.content })
                } else if (event.type === 'error') {
                  logger.warn('Test harness emitted error (build still completes)', {
                    agentId,
                    workflowId,
                    error: event.message,
                  })
                }
              },
            })
            const harnessFailed = harnessResult.testCases.some((sample) =>
              caseFailedUnexpectedly(sample)
            )
            const verifyOutcome = {
              ran: harnessResult.testCases.length > 0,
              succeeded:
                harnessResult.testCases.length > 0 ? !harnessFailed : (null as boolean | null),
              runCount: harnessResult.testCases.length,
              editCount: harnessResult.harness?.fixRounds ?? 0,
              abortedReason: null as string | null,
            }

            if (copilotError && !summary && proposedPatches.length === 0) {
              send({ type: 'error', message: copilotError })
              return
            }

            logger.info('Created workflow for agent builder', {
              agentId,
              workflowId,
              workspaceId,
              userId,
              appliedPatches: proposedPatches.length,
              verify: verifyOutcome,
            })

            const verifyNote = !verifyOutcome.ran
              ? ' PRD test cases did not run.'
              : verifyOutcome.succeeded === true
                ? ' PRD test cases passed.'
                : ' PRD test cases reported failures — use harness chat or Deploy & Test to continue.'

            send({
              type: 'done',
              workflowId,
              workflowName,
              status: 'WORKFLOW_CREATED',
              currentStage: 'WORKFLOW_CREATED',
              summary:
                (summary.trim() || `Workflow "${workflowName}" created successfully.`) + verifyNote,
              thinking: thinking.trim() || undefined,
              verify: verifyOutcome,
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
    const proposedPatches: Array<{ patchId: string; workflowId: string }> = []
    const relatedWorkflowIds = new Set<string>(ownedWorkflowIds)
    let copilotError: string | null = null
    let verifyOutcome: {
      ran: boolean
      succeeded: boolean | null
      runCount: number
      editCount: number
      abortedReason: string | null
    } | null = null

    try {
      for await (const event of runLocalCopilotAgent({
        userId,
        workspaceId,
        workflowId,
        message: buildPrompt,
        userPermission,
        ...copilotModel,
        disabledTools: ['create_workflow', ...BUILD_DISABLED_TOOLS],
        restrictWorkflowIds: Array.from(relatedWorkflowIds),
      })) {
        if (event.type === 'text_delta' && event.content) {
          summary += event.content
        } else if (
          event.type === 'tool_call_result' &&
          event.toolName === 'create_workflow' &&
          event.success &&
          event.output &&
          typeof event.output === 'object' &&
          typeof (event.output as { workflowId?: unknown }).workflowId === 'string'
        ) {
          relatedWorkflowIds.add((event.output as { workflowId: string }).workflowId)
        } else if (event.type === 'patch_proposed' && event.patchId) {
          proposedPatches.push({
            patchId: event.patchId,
            workflowId: event.workflowId || workflowId,
          })
        } else if (event.type === 'error') {
          copilotError = event.message ?? 'Local Copilot failed to generate workflow'
          logger.error('Local Copilot emitted error while building workflow', {
            agentId,
            workflowId,
            error: copilotError,
          })
        }
      }

      for (const patch of proposedPatches) {
        await applyProposedPatch({
          patchId: patch.patchId,
          userId,
          workspaceId,
          workflowId: patch.workflowId,
          allowedWorkflowIds: Array.from(relatedWorkflowIds),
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
      await freezeAgentGraphs({
        spec,
        workspaceId,
        userId,
        sessionId,
        agentId,
        primaryWorkflowId: workflowId,
        workflowIds: Array.from(relatedWorkflowIds),
      })
      await populateExtraSpecWorkflows({
        specWorkflows: ensuredWorkflows,
        spec,
        workspaceId,
        userId,
        userPermission,
        primaryWorkflowId: workflowId,
        specJson,
        specWorkflowInventory,
        prdContent,
        ...copilotModel,
      })
      await freezeAgentGraphs({
        spec,
        workspaceId,
        userId,
        sessionId,
        agentId,
        primaryWorkflowId: workflowId,
        workflowIds: Array.from(relatedWorkflowIds),
      })

      const gateAfterJsonBuild = await collectSpecGraphIssues({
        spec,
        workspaceId,
        primaryWorkflowId: workflowId,
        workflowIds: Array.from(relatedWorkflowIds),
      })
      if (gateAfterJsonBuild.length === 0) {
        for (const targetWorkflowId of relatedWorkflowIds) {
          await fillEmptyOAuthCredentials({
            workflowId: targetWorkflowId,
            workspaceId,
            userId,
          })
          await coerceWorkflowResponseBlocksToEditor(targetWorkflowId)
        }
        await applyHeldInlineToolSecrets({ agentId, workflowIds: relatedWorkflowIds })
        await freezeAgentGraphs({
          spec,
          workspaceId,
          userId,
          sessionId,
          agentId,
          primaryWorkflowId: workflowId,
          workflowIds: Array.from(relatedWorkflowIds),
        })
        const finalizedWorkflowIds = await finalizeAgentBuilderWorkflows({
          primaryWorkflowId: workflowId,
          workflowIds: relatedWorkflowIds,
        })
        relatedWorkflowIds.clear()
        for (const finalizedWorkflowId of finalizedWorkflowIds) {
          relatedWorkflowIds.add(finalizedWorkflowId)
        }
        await db
          .update(agentBuilder)
          .set({
            workflowIds: Array.from(relatedWorkflowIds),
            status: 'WORKFLOW_CREATED',
            currentStage: 'WORKFLOW_CREATED',
            ...(fix || updateFromPrd
              ? {
                  deployResult: null,
                  testCasesResult: clearedTestCasesResult(agent.testCasesResult, {
                    needsWorkflowRepair: false,
                  }),
                  uiResult: null,
                  staleFromStep: 'test' as const,
                }
              : {}),
          })
          .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
        const harnessResult = await runAgentTestHarness({
          agentId,
          workspaceId,
          userId,
          userPermission,
          agentName: agent.agentName,
          goals: agent.goals,
          workflowId,
          workflowIds: Array.from(relatedWorkflowIds),
          prdPath: agent.prdPath ?? null,
          deployed: false,
          cookieHeader,
          userEmail,
        })
        const harnessFailed = harnessResult.testCases.some((sample) =>
          caseFailedUnexpectedly(sample)
        )
        verifyOutcome = {
          ran: harnessResult.testCases.length > 0,
          succeeded: harnessResult.testCases.length > 0 ? !harnessFailed : null,
          runCount: harnessResult.testCases.length,
          editCount: harnessResult.harness?.fixRounds ?? 0,
          abortedReason: null,
        }
      } else {
        await db
          .update(agentBuilder)
          .set({ workflowIds: Array.from(relatedWorkflowIds) })
          .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
        return NextResponse.json(
          {
            error: gateAfterJsonBuild
              .flatMap((item) => item.issues.map((issue) => `${item.name}: ${issue}`))
              .join(' '),
          },
          { status: 409 }
        )
      }
    } catch (error) {
      copilotError = getErrorMessage(error, 'Failed to build workflow with Local Copilot')
      logger.error('Copilot workflow build step encountered an error', {
        agentId,
        workflowId,
        error: copilotError,
      })
    }

    if (copilotError && !summary && proposedPatches.length === 0) {
      return NextResponse.json({ error: copilotError }, { status: 500 })
    }

    logger.info('Created workflow for agent builder', {
      agentId,
      workflowId,
      workspaceId,
      userId,
      appliedPatches: proposedPatches.length,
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
        ? ' PRD test cases did not run.'
        : verifyOutcome.succeeded === true
          ? ' PRD test cases passed.'
          : ' PRD test cases reported failures — use harness chat or Deploy & Test to continue.'

    return NextResponse.json({
      workflowId,
      workflowName,
      status: 'WORKFLOW_CREATED',
      currentStage: 'WORKFLOW_CREATED',
      summary: (summary.trim() || `Workflow "${workflowName}" created successfully.`) + verifyNote,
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
)
