import { createLogger } from '@sim/logger'
import { createSseLineParser } from './parseSse'
import {
  applyLines,
  createInternalRunState,
  type InternalRunState,
  toPublicRunState,
} from './reduce'
import { isAbortError, isBenignStreamDisconnect } from './streamTransportError'
import type { WorkflowRunState, WorkflowTool } from './types'

const logger = createLogger('AppBuilderWorkflowStream')

export type ConsumeWorkflowStreamOptions = {
  /**
   * Coalesce `onUpdate` calls to at most one per interval. Block completion, terminal frames,
   * and the end of the stream always publish immediately. Omit for one update per chunk.
   */
  throttleMs?: number
}

function cancelRunningTools(state: InternalRunState): InternalRunState {
  if (state.status !== 'running') return state
  return {
    ...state,
    status: 'cancelled',
    blocks: state.blocks.map((block) => ({
      ...block,
      tools: Object.fromEntries(
        Object.entries(block.tools).map(([id, tool]) => [
          id,
          tool.status === 'running'
            ? ({ ...tool, status: 'cancelled' } satisfies WorkflowTool)
            : tool,
        ])
      ),
    })),
  }
}

function completedCount(state: InternalRunState): number {
  return state.blocks.reduce((count, block) => count + (block.complete ? 1 : 0), 0)
}

/**
 * Read an agent-events-v1 body until `[DONE]`, a terminal `error` frame, or abort.
 * On abort, the reader is cancelled and tools still `running` become `cancelled`.
 * A throwing `onUpdate` is logged and does not stop the stream.
 */
export async function consumeWorkflowStream(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
  onUpdate?: (state: WorkflowRunState) => void,
  options: ConsumeWorkflowStreamOptions = {}
): Promise<WorkflowRunState> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  const parser = createSseLineParser()
  let internal = createInternalRunState()
  let readerReleased = false
  let pendingTimer: ReturnType<typeof setTimeout> | null = null
  let lastPublishedAt = 0

  const emit = (snapshot: WorkflowRunState) => {
    if (!onUpdate) return
    try {
      onUpdate(snapshot)
    } catch (error) {
      logger.error('onUpdate failed', { error })
    }
  }

  const publishNow = () => {
    if (pendingTimer) {
      clearTimeout(pendingTimer)
      pendingTimer = null
    }
    lastPublishedAt = Date.now()
    emit(toPublicRunState(internal))
  }

  const publish = (urgent: boolean) => {
    const throttleMs = options.throttleMs ?? 0
    if (urgent || throttleMs <= 0) {
      publishNow()
      return
    }
    if (pendingTimer) return
    const wait = Math.max(0, throttleMs - (Date.now() - lastPublishedAt))
    if (wait === 0) {
      publishNow()
      return
    }
    pendingTimer = setTimeout(() => {
      pendingTimer = null
      if (!signal.aborted) publishNow()
    }, wait)
  }

  const release = async () => {
    if (readerReleased) return
    readerReleased = true
    await reader.cancel().catch(() => undefined)
  }

  const finishAborted = async (): Promise<WorkflowRunState> => {
    if (pendingTimer) clearTimeout(pendingTimer)
    pendingTimer = null
    await release()
    internal = cancelRunningTools(internal)
    const snapshot = toPublicRunState(internal)
    emit(snapshot)
    return snapshot
  }

  if (signal.aborted) return finishAborted()

  const onAbort = () => {
    void release()
  }
  signal.addEventListener('abort', onAbort)

  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read()
      if (signal.aborted) return finishAborted()

      if (done) {
        const tail = decoder.decode()
        const outcome = applyLines(internal, [...parser.push(tail), ...parser.flush()])
        internal = outcome.state
        if (internal.status === 'running') internal = { ...internal, status: 'done' }
        publishNow()
        return toPublicRunState(internal)
      }

      const text = decoder.decode(value, { stream: true })
      const before = internal
      const outcome = applyLines(internal, parser.push(text))
      internal = outcome.state
      if (signal.aborted) return finishAborted()
      if (outcome.stop) {
        publishNow()
        await release()
        return toPublicRunState(internal)
      }
      if (internal !== before) {
        const urgent =
          internal.status !== before.status || completedCount(internal) > completedCount(before)
        publish(urgent)
      }
    }
    return finishAborted()
  } catch (error) {
    // iOS Safari often closes the body with NetworkError/Load failed when backgrounded,
    // without aborting the AbortController — treat that like a cancelled stream.
    if (signal.aborted || isAbortError(error)) return finishAborted()
    if (isBenignStreamDisconnect(error)) {
      // Callers ignore `cancelled` snapshots, so flush the throttled tail while still `running`.
      if (pendingTimer) publishNow()
      return finishAborted()
    }
    if (pendingTimer) clearTimeout(pendingTimer)
    throw error
  } finally {
    signal.removeEventListener('abort', onAbort)
    if (!readerReleased) {
      try {
        reader.releaseLock()
      } catch {
        // The reader was already cancelled.
      }
    }
  }
}
