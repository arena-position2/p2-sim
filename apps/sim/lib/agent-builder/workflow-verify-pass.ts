import { createLogger } from '@sim/logger'
import { applyHeldInlineToolSecrets } from '@/lib/agent-builder/fill-inline-tool-secrets'
import { getAgentBuilderModelConfig } from '@/lib/agent-builder/model-config'
import {
  BUILD_DISABLED_TOOLS,
  type BuildVerifyPromptParams,
  buildVerifyPrompt,
  MAX_VERIFY_FIX_EDITS,
  VERIFY_DISABLED_TOOLS,
} from '@/lib/agent-builder/workflow-build-prompts'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { LocalCopilotCatalogId } from '@/local-copilot/lib/model-catalog'
import type { LocalCopilotConfig, LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderWorkflowVerify')

/** Max run_workflow calls in one verify turn (initial + re-tests after fixes). */
export const MAX_VERIFY_RUNS = 3

export type WorkflowVerifyOutcome = {
  ran: boolean
  succeeded: boolean | null
  runCount: number
  editCount: number
  abortedReason: string | null
  patchIds: string[]
  thinking: string
  summary: string
}

export type RunWorkflowVerifyPassParams = BuildVerifyPromptParams & {
  agentId: string
  userId: string
  workspaceId: string
  userPermission: string
  catalogId?: LocalCopilotCatalogId
  config?: LocalCopilotConfig
  onEvent?: (event: LocalCopilotStreamEvent) => void
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * A run fails only on an explicit error. Empty lists and sparse rows can be a valid result;
 * the verify prompt asks the copilot to judge those.
 */
export function runSucceeded(output: unknown): boolean {
  if (output === null || output === undefined) return false
  if (!isPlainObject(output)) return false
  if (output.success === false) return false
  if (typeof output.error === 'string' && output.error.trim()) return false
  if (output.status === 'error' || output.status === 'failed') return false
  return true
}

/**
 * One Local Copilot verify turn with app-owned caps:
 * abort when edit_workflow or run_workflow exceed limits.
 */
export async function runWorkflowVerifyPass(
  params: RunWorkflowVerifyPassParams
): Promise<WorkflowVerifyOutcome> {
  const controller = new AbortController()
  const outcome: WorkflowVerifyOutcome = {
    ran: false,
    succeeded: null,
    runCount: 0,
    editCount: 0,
    abortedReason: null,
    patchIds: [],
    thinking: '',
    summary: '',
  }

  const message = buildVerifyPrompt(params)

  try {
    for await (const event of runLocalCopilotAgent({
      userId: params.userId,
      workspaceId: params.workspaceId,
      workflowId: params.workflowId,
      message,
      userPermission: params.userPermission,
      ...(params.catalogId
        ? { catalogId: params.catalogId }
        : { config: params.config ?? getAgentBuilderModelConfig() }),
      disabledTools: [...VERIFY_DISABLED_TOOLS],
      // Agent Builder SSE has no client tool executor — run headlessly.
      forceServerWorkflowRuns: true,
      signal: controller.signal,
    })) {
      params.onEvent?.(event)

      if (event.type === 'thinking_delta' && event.content) {
        outcome.thinking += event.content
      } else if (event.type === 'text_delta' && event.content) {
        outcome.summary += event.content
      } else if (event.type === 'patch_proposed' && event.patchId) {
        outcome.patchIds.push(event.patchId)
      } else if (event.type === 'tool_call_start') {
        if (event.toolName === 'run_workflow') {
          outcome.runCount += 1
          outcome.ran = true
          if (outcome.runCount > MAX_VERIFY_RUNS) {
            outcome.abortedReason = `Stopped verify after ${MAX_VERIFY_RUNS} run_workflow calls.`
            controller.abort()
            break
          }
        } else if (event.toolName === 'edit_workflow') {
          outcome.editCount += 1
          if (outcome.editCount > MAX_VERIFY_FIX_EDITS) {
            outcome.abortedReason = `Stopped verify after ${MAX_VERIFY_FIX_EDITS} edit_workflow fixes.`
            controller.abort()
            break
          }
        }
      } else if (event.type === 'tool_call_result' && event.toolName === 'edit_workflow') {
        if (event.success) {
          await applyHeldInlineToolSecrets({
            agentId: params.agentId,
            workflowIds: [params.workflowId],
            retainHold: true,
          })
        }
      } else if (event.type === 'tool_call_result' && event.toolName === 'run_workflow') {
        outcome.succeeded = event.success && runSucceeded(event.output)
      } else if (event.type === 'error') {
        outcome.thinking += `\n[verify] ${event.message ?? 'Verify pass failed'}\n`
      }
    }
  } catch (error) {
    if (controller.signal.aborted && outcome.abortedReason) {
      logger.info('Verify pass aborted by app-owned cap', {
        workflowId: params.workflowId,
        reason: outcome.abortedReason,
        runCount: outcome.runCount,
        editCount: outcome.editCount,
      })
    } else {
      const messageText = error instanceof Error ? error.message : String(error)
      if (!controller.signal.aborted) {
        outcome.thinking += `\n[verify] ${messageText}\n`
        logger.warn('Verify pass threw', { workflowId: params.workflowId, error: messageText })
      }
    }
  }

  if (!outcome.ran) {
    outcome.succeeded = null
    outcome.thinking +=
      '\n[verify] No run_workflow call was made; runtime was not confirmed in this pass.\n'
  }

  return outcome
}

/** Build-phase disabled tools (exported for route + tests). */
export { BUILD_DISABLED_TOOLS, MAX_VERIFY_FIX_EDITS, VERIFY_DISABLED_TOOLS }
