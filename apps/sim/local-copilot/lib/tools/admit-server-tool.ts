import { observeContentDelivery } from '@/lib/core/application'
import { createRegistryContentGate } from '@/lib/mothership/content-delivery'
import { inspectToolResultForCopilot } from '@/lib/mothership/request/tools/resolved-secret-result'
import type { ToolExecutionResult } from '@/lib/mothership/tool-executor/types'
import type { ResolvedSecretTraceRegistry } from '@/executor/utils/resolved-secret-trace-registry'

/**
 * Runs one in-process Copilot server tool the way Cloud's tool executor does:
 * the registry gate admits each stored item, then the result is projected so
 * exact secrets are redacted before the model sees them.
 *
 * Local Copilot calls these handlers directly. Without the gate, a sourced read
 * such as a knowledge-base query throws before any uploaded chunk can be returned.
 */
export async function runCopilotServerTool(params: {
  toolId: string
  registry?: ResolvedSecretTraceRegistry
  workspaceId?: string
  actorUserId: string
  execute: () => Promise<ToolExecutionResult>
}): Promise<ToolExecutionResult> {
  const gate = createRegistryContentGate({
    registry: params.registry,
    workspaceId: params.workspaceId,
    actorUserId: params.actorUserId,
  })
  const admitted = await observeContentDelivery(gate, params.execute)
  if (!params.registry || params.registry.isPermanentlyIncomplete()) return admitted
  return inspectToolResultForCopilot(admitted, params.registry, params.toolId).result
}
