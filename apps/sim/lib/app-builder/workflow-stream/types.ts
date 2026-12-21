export type ToolStatus = 'running' | 'success' | 'error' | 'cancelled'

/** Name and status only. Tool arguments and results are never stored. */
export type WorkflowTool = {
  id: string
  name: string
  status: ToolStatus
}

export type WorkflowBlock = {
  blockId: string
  answer: string
  thinking: string
  /** True from the first thinking delta until the first answer chunk or a terminal frame. */
  thinkingLive: boolean
  /** True after a `block_complete` frame, or when the run reaches `final`. */
  complete: boolean
  tools: Record<string, WorkflowTool>
}

export type WorkflowStreamError = {
  error: string
  blockId?: string
}

export type WorkflowRunStatus = 'running' | 'done' | 'error' | 'cancelled'

export type RunStepStatus = 'pending' | 'active' | 'done' | 'error'

/** One timeline row. A loop pass is its own row. The terminal block is never a row. */
export type RunStep = {
  stepId: string
  blockId: string
  /** Section key shared by every pass of this block. */
  slug: string
  name: string
  title: string
  status: RunStepStatus
  index: number
  detail?: string
}

export type WorkflowRunState = {
  status: WorkflowRunStatus
  blocks: WorkflowBlock[]
  streamErrors: WorkflowStreamError[]
  /** Set only by a `final` frame. Absent when the run ends with `error`. */
  finalData: unknown
  /** Terminal `error` string, or `final.data.error` when `success` is false. */
  error: string
  steps: RunStep[]
  /** Trimmed section bodies keyed by slug. Not the app result. */
  sections: Record<string, unknown>
}
