export type ToolStatus = "running" | "success" | "error" | "cancelled";

/** Name and status only. Tool arguments and results are never stored. */
export type WorkflowTool = {
  id: string;
  name: string;
  status: ToolStatus;
};

export type WorkflowBlock = {
  blockId: string;
  answer: string;
  thinking: string;
  /** True from the first thinking delta until the first answer chunk or a terminal frame. */
  thinkingLive: boolean;
  /** True after a `block_complete` frame, or when the run reaches `final`. */
  complete: boolean;
  tools: Record<string, WorkflowTool>;
};

export type WorkflowStreamError = {
  error: string;
  blockId?: string;
};

export type WorkflowRunStatus = "running" | "done" | "error" | "cancelled";

export type WorkflowRunState = {
  status: WorkflowRunStatus;
  blocks: WorkflowBlock[];
  streamErrors: WorkflowStreamError[];
  /** Set only by a `final` frame. Absent when the run ends with `error`. */
  finalData: unknown;
  /** Terminal `error` string, or `final.data.error` when `success` is false. */
  error: string;
};
