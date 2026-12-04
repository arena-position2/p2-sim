import { createSseLineParser, type ParsedLine } from "./parseSse";
import type {
  ToolStatus,
  WorkflowBlock,
  WorkflowRunState,
  WorkflowStreamError,
  WorkflowTool,
} from "./types";

const INVALID_FRAME_ERROR = "Invalid JSON in stream frame";
const OVERSIZED_FRAME_ERROR = "Stream frame too large to read";
const TOOL_END_STATUSES = new Set<ToolStatus>(["success", "error", "cancelled"]);

type InternalBlock = WorkflowBlock & { sawAnswer: boolean };

export type InternalRunState = {
  status: WorkflowRunState["status"];
  blocks: InternalBlock[];
  streamErrors: WorkflowStreamError[];
  finalData: unknown;
  error: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function emptyBlock(blockId: string): InternalBlock {
  return {
    blockId,
    answer: "",
    thinking: "",
    thinkingLive: false,
    complete: false,
    tools: {},
    sawAnswer: false,
  };
}

export function createInternalRunState(): InternalRunState {
  return {
    status: "running",
    blocks: [],
    streamErrors: [],
    finalData: null,
    error: "",
  };
}

export function toPublicRunState(state: InternalRunState): WorkflowRunState {
  return {
    status: state.status,
    blocks: state.blocks.map((block) => ({
      blockId: block.blockId,
      answer: block.answer,
      thinking: block.thinking,
      thinkingLive: block.thinkingLive,
      complete: block.complete,
      tools: block.tools,
    })),
    streamErrors: state.streamErrors,
    finalData: state.finalData,
    error: state.error,
  };
}

function withBlock(
  state: InternalRunState,
  blockId: string,
  update: (block: InternalBlock) => InternalBlock,
): InternalRunState {
  const index = state.blocks.findIndex((block) => block.blockId === blockId);
  const blocks = state.blocks.slice();
  if (index === -1) blocks.push(update(emptyBlock(blockId)));
  else blocks[index] = update(blocks[index]);
  return { ...state, blocks };
}

function clearThinkingLive(state: InternalRunState): InternalRunState {
  return {
    ...state,
    blocks: state.blocks.map((block) => ({ ...block, thinkingLive: false })),
  };
}

function readBlockId(value: Record<string, unknown>): string | null {
  return typeof value.blockId === "string" ? value.blockId : null;
}

function upsertTool(tools: Record<string, WorkflowTool>, tool: WorkflowTool): Record<string, WorkflowTool> {
  return { ...tools, [tool.id]: { id: tool.id, name: tool.name, status: tool.status } };
}

function applyTool(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  const blockId = readBlockId(value);
  const id = value.id;
  const name = value.name;
  if (!blockId || typeof id !== "string" || typeof name !== "string") return state;

  if (value.phase === "start") {
    return withBlock(state, blockId, (block) => ({
      ...block,
      tools: upsertTool(block.tools, { id, name, status: "running" }),
    }));
  }

  if (value.phase === "end") {
    if (!TOOL_END_STATUSES.has(value.status as ToolStatus)) return state;
    const status = value.status as ToolStatus;
    return withBlock(state, blockId, (block) => ({
      ...block,
      tools: upsertTool(block.tools, { id, name, status }),
    }));
  }

  return state;
}

function applyFinal(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  const data = isRecord(value.data) ? value.data : null;
  const failed = data?.success === false;
  const error = failed
    ? typeof data?.error === "string" && data.error
      ? data.error
      : "The workflow failed."
    : state.error;
  return {
    ...state,
    status: "done",
    blocks: state.blocks.map((block) => ({ ...block, complete: true, thinkingLive: false })),
    finalData: data,
    error,
  };
}

function applyError(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  return {
    ...clearThinkingLive(state),
    status: "error",
    error: typeof value.error === "string" ? value.error : "The run failed.",
  };
}

function applyStreamError(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  const entry: WorkflowStreamError = {
    error: typeof value.error === "string" ? value.error : "Stream error",
  };
  if (typeof value.blockId === "string") entry.blockId = value.blockId;
  return { ...state, streamErrors: [...state.streamErrors, entry] };
}

function applyFrame(state: InternalRunState, value: unknown): { state: InternalRunState; stop: boolean } {
  if (!isRecord(value)) return { state, stop: false };

  // Answer deltas: either bare `{ blockId, chunk }` or explicit `event: "chunk"`.
  if (typeof value.chunk === "string") {
    const eventName = typeof value.event === "string" ? value.event : "";
    if (!eventName || eventName === "chunk" || eventName === "message") {
      const blockId = readBlockId(value);
      if (!blockId) return { state, stop: false };
      const chunk = value.chunk;
      return {
        state: withBlock(state, blockId, (block) => ({
          ...block,
          answer: block.answer + chunk,
          thinkingLive: false,
          sawAnswer: true,
        })),
        stop: false,
      };
    }
  }

  if (typeof value.event !== "string") return { state, stop: false };

  switch (value.event) {
    case "block_complete": {
      const blockId = readBlockId(value);
      if (!blockId) return { state, stop: false };
      return {
        state: withBlock(state, blockId, (block) => ({
          ...block,
          complete: true,
          thinkingLive: false,
        })),
        stop: false,
      };
    }
    case "chunk_reset": {
      const blockId = readBlockId(value);
      if (!blockId) return { state, stop: false };
      return {
        state: withBlock(state, blockId, (block) => ({ ...block, answer: "" })),
        stop: false,
      };
    }
    case "thinking": {
      const blockId = readBlockId(value);
      const data =
        typeof value.data === "string"
          ? value.data
          : typeof value.chunk === "string"
            ? value.chunk
            : "";
      if (!blockId || !data) return { state, stop: false };
      return {
        state: withBlock(state, blockId, (block) => ({
          ...block,
          thinking: block.thinking + data,
          thinkingLive: block.sawAnswer ? false : true,
        })),
        stop: false,
      };
    }
    case "tool":
      return { state: applyTool(state, value), stop: false };
    case "final":
      return { state: applyFinal(state, value), stop: true };
    case "error":
      return { state: applyError(state, value), stop: true };
    case "stream_error":
      return { state: applyStreamError(state, value), stop: false };
    default:
      return { state, stop: false };
  }
}

export function applyLines(
  state: InternalRunState,
  lines: ParsedLine[],
): { state: InternalRunState; stop: boolean } {
  let current = state;
  for (const line of lines) {
    if (line.type === "done") {
      if (current.status === "running") current = { ...current, status: "done" };
      return { state: current, stop: true };
    }
    if (line.type === "invalid") {
      current = applyStreamError(current, { error: INVALID_FRAME_ERROR });
      continue;
    }
    if (line.type === "oversized") {
      current = applyStreamError(current, { error: OVERSIZED_FRAME_ERROR });
      continue;
    }
    const applied = applyFrame(current, line.value);
    current = applied.state;
    if (applied.stop) return { state: current, stop: true };
  }
  return { state: current, stop: false };
}

/** Parse a complete SSE transcript and reduce it. Stops at `[DONE]` or a terminal frame. */
export function reduceWorkflowText(text: string): WorkflowRunState {
  const parser = createSseLineParser();
  const { state } = applyLines(createInternalRunState(), [...parser.push(text), ...parser.flush()]);
  return toPublicRunState(state);
}
