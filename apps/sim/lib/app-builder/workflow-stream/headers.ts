export const WORKFLOW_STREAM_PROTOCOL = "agent-events-v1";

export const WORKFLOW_STREAM_REQUEST_HEADERS = {
  "Content-Type": "application/json",
  "X-Sim-Stream-Protocol": WORKFLOW_STREAM_PROTOCOL,
} as const;

export const WORKFLOW_STREAM_RESPONSE_HEADERS = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-cache",
  "X-Accel-Buffering": "no",
} as const;
