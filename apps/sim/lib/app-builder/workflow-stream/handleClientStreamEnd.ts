import {
  CONNECTION_INTERRUPTED_MESSAGE,
  isBenignStreamDisconnect,
} from "./streamTransportError";
import type { WorkflowRunState } from "./types";

/**
 * Shared post-`consumeWorkflowStream` / catch handling for agent run hooks.
 * Returns true when the caller should stop (abort or soft interrupt already applied).
 */
export function settleClientWorkflowStream(options: {
  signal: AbortSignal;
  result: WorkflowRunState;
  onInterrupted: (message: string) => void;
  onResult: (stream: WorkflowRunState) => void;
}): boolean {
  if (options.signal.aborted) return true;
  if (options.result.status === "cancelled") {
    options.onInterrupted(CONNECTION_INTERRUPTED_MESSAGE);
    return true;
  }
  options.onResult(options.result);
  return false;
}

export function failUnlessBenignDisconnect(
  error: unknown,
  signal: AbortSignal,
  onInterrupted: (message: string) => void,
  onFail: (error: unknown) => void,
): void {
  if (signal.aborted) return;
  if (isBenignStreamDisconnect(error)) {
    onInterrupted(CONNECTION_INTERRUPTED_MESSAGE);
    return;
  }
  onFail(error);
}
