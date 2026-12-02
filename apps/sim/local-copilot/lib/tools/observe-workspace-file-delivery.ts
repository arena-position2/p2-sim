import { observeContentDelivery } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { createRegistryContentGate } from '@/lib/mothership/content-delivery'
import {
  importWorkspaceFileSnapshotProvenance,
  MODEL_UNSAFE_WORKSPACE_FILE_ERROR_MESSAGE,
} from '@/lib/uploads/contexts/workspace/file-secret-provenance'
import { observeWorkspaceFileDelivery } from '@/lib/workspace-files/application/file-delivery-observer'
import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'

type LocalFileDeliveryContext = Pick<
  ToolExecutionContext,
  'workspaceId' | 'userId' | 'resolvedSecretTraceRegistry'
>

/** A Local Copilot read reached stored bytes with no secret-trace registry installed. */
export class WorkspaceFileDeliveryUnobservedError extends Error {
  constructor() {
    super('File read provenance is unavailable. Retry the read.')
    this.name = 'WorkspaceFileDeliveryUnobservedError'
  }
}

/**
 * Local VFS reads call sourced file use cases in-process. Those use cases admit
 * through the content gate, and the delivery observer still records a snapshot
 * a caller reports. Without the gate, a Copilot principal is refused before
 * any bytes load (`Content provenance is unavailable for this read`).
 */
export async function withLocalWorkspaceFileDeliveryObservation<T>(
  ctx: LocalFileDeliveryContext,
  execute: () => Promise<T>
): Promise<T> {
  if (!ctx.workspaceId?.trim()) {
    throw new Error('No workspace context available')
  }
  if (!ctx.resolvedSecretTraceRegistry) {
    throw new WorkspaceFileDeliveryUnobservedError()
  }

  const workspaceId = ctx.workspaceId
  const registry = ctx.resolvedSecretTraceRegistry
  const gate = createRegistryContentGate({
    registry,
    workspaceId,
    actorUserId: ctx.userId,
  })

  return observeContentDelivery(gate, () =>
    observeWorkspaceFileDelivery(async (source, fileId) => {
      const admitted = await importWorkspaceFileSnapshotProvenance({
        workspaceId,
        provenance: source ?? { status: 'unknown' },
        registry,
        actorUserId: ctx.userId,
        resourceId: fileId,
      })
      if (!admitted) {
        throw new OrchestrationError('forbidden', MODEL_UNSAFE_WORKSPACE_FILE_ERROR_MESSAGE)
      }
    }, execute)
  )
}
