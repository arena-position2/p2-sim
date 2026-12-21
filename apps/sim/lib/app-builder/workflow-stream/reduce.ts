import { previewFromText, trimStepPreview } from '@/lib/workflows/streaming/sections'
import { createSseLineParser, type ParsedLine } from './parseSse'
import type {
  RunStep,
  RunStepStatus,
  ToolStatus,
  WorkflowBlock,
  WorkflowRunState,
  WorkflowStreamError,
  WorkflowTool,
} from './types'

const INVALID_FRAME_ERROR = 'Invalid JSON in stream frame'
const OVERSIZED_FRAME_ERROR = 'Stream frame too large to read'
const TOOL_END_STATUSES = new Set<ToolStatus>(['success', 'error', 'cancelled'])

type InternalBlock = WorkflowBlock & { sawAnswer: boolean }

export type InternalRunState = {
  status: WorkflowRunState['status']
  blocks: InternalBlock[]
  streamErrors: WorkflowStreamError[]
  finalData: unknown
  error: string
  steps: RunStep[]
  sections: Record<string, unknown>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function emptyBlock(blockId: string): InternalBlock {
  return {
    blockId,
    answer: '',
    thinking: '',
    thinkingLive: false,
    complete: false,
    tools: {},
    sawAnswer: false,
  }
}

export function createInternalRunState(): InternalRunState {
  return {
    status: 'running',
    blocks: [],
    streamErrors: [],
    finalData: null,
    error: '',
    steps: [],
    sections: {},
  }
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
    steps: state.steps,
    sections: state.sections,
  }
}

function withBlock(
  state: InternalRunState,
  blockId: string,
  update: (block: InternalBlock) => InternalBlock
): InternalRunState {
  const index = state.blocks.findIndex((block) => block.blockId === blockId)
  const blocks = state.blocks.slice()
  if (index === -1) blocks.push(update(emptyBlock(blockId)))
  else blocks[index] = update(blocks[index])
  return { ...state, blocks }
}

function clearThinkingLive(state: InternalRunState): InternalRunState {
  return {
    ...state,
    blocks: state.blocks.map((block) => ({ ...block, thinkingLive: false })),
  }
}

function readBlockId(value: Record<string, unknown>): string | null {
  return typeof value.blockId === 'string' ? value.blockId : null
}

function upsertTool(
  tools: Record<string, WorkflowTool>,
  tool: WorkflowTool
): Record<string, WorkflowTool> {
  return { ...tools, [tool.id]: { id: tool.id, name: tool.name, status: tool.status } }
}

function applyTool(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  const blockId = readBlockId(value)
  const id = value.id
  const name = value.name
  if (!blockId || typeof id !== 'string' || typeof name !== 'string') return state

  if (value.phase === 'start') {
    return withBlock(state, blockId, (block) => ({
      ...block,
      tools: upsertTool(block.tools, { id, name, status: 'running' }),
    }))
  }

  if (value.phase === 'end') {
    if (!TOOL_END_STATUSES.has(value.status as ToolStatus)) return state
    const status = value.status as ToolStatus
    return withBlock(state, blockId, (block) => ({
      ...block,
      tools: upsertTool(block.tools, { id, name, status }),
    }))
  }

  return state
}

function fileSection(
  sections: Record<string, unknown>,
  slug: string,
  preview: unknown,
  mode: 'replace' | 'append'
): Record<string, unknown> {
  if (!isRecord(preview)) return sections
  const prior = sections[slug]
  if (mode === 'replace' || !isRecord(prior)) return { ...sections, [slug]: preview }
  const next: Record<string, unknown> = { ...prior }
  for (const [key, value] of Object.entries(preview)) {
    const previous = prior[key]
    next[key] =
      Array.isArray(value) && Array.isArray(previous) ? [...previous, ...value].slice(-40) : value
  }
  return { ...sections, [slug]: next }
}

function sectionForBlock(state: InternalRunState, blockId: string): RunStep | undefined {
  return [...state.steps].reverse().find((step) => step.blockId === blockId)
}

const PARSE_BUCKET = 4096

function looksLikeJson(text: string): boolean {
  const start = text.trimStart()[0]
  return start === '{' || start === '['
}

function withAnswerSection(
  state: InternalRunState,
  blockId: string,
  previousLength: number
): InternalRunState {
  const step = sectionForBlock(state, blockId)
  // A later loop pass appends on `done`. Parsing its tokens here would replace earlier passes.
  if (!step || step.index > 0) return state
  const block = state.blocks.find((item) => item.blockId === blockId)
  if (!block || !looksLikeJson(block.answer)) return state
  const closed = /[}\]]\s*$/.test(block.answer)
  const bucketChanged =
    Math.floor(previousLength / PARSE_BUCKET) !== Math.floor(block.answer.length / PARSE_BUCKET)
  if (!closed && !bucketChanged) return state
  const preview = previewFromText(block.answer)
  if (preview === undefined) return state
  return { ...state, sections: fileSection(state.sections, step.slug, preview, 'replace') }
}

function clearSection(state: InternalRunState, blockId: string): InternalRunState {
  const step = sectionForBlock(state, blockId)
  if (!step || !(step.slug in state.sections)) return state
  const sections: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(state.sections)) {
    if (key !== step.slug) sections[key] = value
  }
  return { ...state, sections }
}

function readStep(value: Record<string, unknown>): {
  stepId: string
  blockId: string
  slug: string
  name: string
  phase: 'start' | 'done' | 'error'
  index: number
  preview?: unknown
  detail?: string
} | null {
  const phase = value.phase
  if (
    value.event !== 'step' ||
    typeof value.stepId !== 'string' ||
    typeof value.blockId !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.slug !== 'string' ||
    (phase !== 'start' && phase !== 'done' && phase !== 'error') ||
    typeof value.index !== 'number'
  ) {
    return null
  }
  return {
    stepId: value.stepId,
    blockId: value.blockId,
    slug: value.slug,
    name: value.name,
    phase,
    index: value.index,
    ...(value.preview !== undefined ? { preview: value.preview } : {}),
    ...frameDetail(value),
  }
}

function frameDetail(value: Record<string, unknown>): { detail?: string } {
  for (const key of ['description', 'detail', 'message', 'summary', 'text']) {
    const raw = value[key]
    if (typeof raw === 'string' && raw.trim()) return { detail: raw.trim() }
  }
  return {}
}

function settleSteps(
  steps: RunStep[],
  status: Extract<RunStepStatus, 'done' | 'error'>
): RunStep[] {
  return steps.map((step) =>
    step.status === 'active' || step.status === 'pending' ? { ...step, status } : step
  )
}

function applyStep(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  const frame = readStep(value)
  if (!frame) return state
  const index = state.steps.findIndex((step) => step.stepId === frame.stepId)
  const previous = index === -1 ? undefined : state.steps[index]
  const detail = frame.detail ?? previous?.detail
  const row: RunStep = {
    stepId: frame.stepId,
    blockId: frame.blockId,
    slug: frame.slug,
    name: frame.name,
    title: frame.name,
    status: frame.phase === 'start' ? 'active' : frame.phase,
    index: frame.index,
    ...(detail ? { detail } : {}),
  }
  const steps = state.steps.slice()
  if (index === -1) steps.push(row)
  else steps[index] = row
  let sections = state.sections
  if (frame.phase === 'done' && frame.preview !== undefined) {
    const preview = trimStepPreview(frame.preview)
    if (preview !== undefined) {
      sections = fileSection(sections, row.slug, preview, row.index > 0 ? 'append' : 'replace')
    }
  }
  return { ...state, steps, sections }
}

function applyFinal(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  const data = isRecord(value.data) ? value.data : null
  const failed = data?.success === false
  const error = failed
    ? typeof data?.error === 'string' && data.error
      ? data.error
      : 'The workflow failed.'
    : state.error
  return {
    ...state,
    status: 'done',
    blocks: state.blocks.map((block) => ({ ...block, complete: true, thinkingLive: false })),
    steps: settleSteps(state.steps, failed ? 'error' : 'done'),
    finalData: data,
    error,
  }
}

function applyError(state: InternalRunState, value: Record<string, unknown>): InternalRunState {
  return {
    ...clearThinkingLive(state),
    status: 'error',
    steps: settleSteps(state.steps, 'error'),
    error: typeof value.error === 'string' ? value.error : 'The run failed.',
  }
}

function applyStreamError(
  state: InternalRunState,
  value: Record<string, unknown>
): InternalRunState {
  const entry: WorkflowStreamError = {
    error: typeof value.error === 'string' ? value.error : 'Stream error',
  }
  if (typeof value.blockId === 'string') entry.blockId = value.blockId
  return { ...state, streamErrors: [...state.streamErrors, entry] }
}

function applyFrame(
  state: InternalRunState,
  value: unknown
): { state: InternalRunState; stop: boolean } {
  if (!isRecord(value)) return { state, stop: false }

  // Answer deltas: either bare `{ blockId, chunk }` or explicit `event: "chunk"`.
  if (typeof value.chunk === 'string') {
    const eventName = typeof value.event === 'string' ? value.event : ''
    if (!eventName || eventName === 'chunk' || eventName === 'message') {
      const blockId = readBlockId(value)
      if (!blockId) return { state, stop: false }
      const chunk = value.chunk
      const previousLength =
        state.blocks.find((block) => block.blockId === blockId)?.answer.length ?? 0
      return {
        state: withAnswerSection(
          withBlock(state, blockId, (block) => ({
            ...block,
            answer: block.answer + chunk,
            thinkingLive: false,
            sawAnswer: true,
          })),
          blockId,
          previousLength
        ),
        stop: false,
      }
    }
  }

  if (typeof value.event !== 'string') return { state, stop: false }

  switch (value.event) {
    case 'block_complete': {
      const blockId = readBlockId(value)
      if (!blockId) return { state, stop: false }
      return {
        state: withBlock(state, blockId, (block) => ({
          ...block,
          complete: true,
          thinkingLive: false,
        })),
        stop: false,
      }
    }
    case 'chunk_reset': {
      const blockId = readBlockId(value)
      if (!blockId) return { state, stop: false }
      return {
        state: clearSection(
          withBlock(state, blockId, (block) => ({ ...block, answer: '' })),
          blockId
        ),
        stop: false,
      }
    }
    case 'thinking': {
      const blockId = readBlockId(value)
      const data =
        typeof value.data === 'string'
          ? value.data
          : typeof value.chunk === 'string'
            ? value.chunk
            : ''
      if (!blockId || !data) return { state, stop: false }
      return {
        state: withBlock(state, blockId, (block) => ({
          ...block,
          thinking: block.thinking + data,
          thinkingLive: !block.sawAnswer,
        })),
        stop: false,
      }
    }
    case 'tool':
      return { state: applyTool(state, value), stop: false }
    case 'final':
      return { state: applyFinal(state, value), stop: true }
    case 'error':
      return { state: applyError(state, value), stop: true }
    case 'stream_error':
      return { state: applyStreamError(state, value), stop: false }
    case 'step':
      return { state: applyStep(state, value), stop: false }
    default:
      return { state, stop: false }
  }
}

export function applyLines(
  state: InternalRunState,
  lines: ParsedLine[]
): { state: InternalRunState; stop: boolean } {
  let current = state
  for (const line of lines) {
    if (line.type === 'done') {
      if (current.status === 'running') {
        current = { ...current, status: 'done', steps: settleSteps(current.steps, 'done') }
      }
      return { state: current, stop: true }
    }
    if (line.type === 'invalid') {
      current = applyStreamError(current, { error: INVALID_FRAME_ERROR })
      continue
    }
    if (line.type === 'oversized') {
      current = applyStreamError(current, { error: OVERSIZED_FRAME_ERROR })
      continue
    }
    const applied = applyFrame(current, line.value)
    current = applied.state
    if (applied.stop) return { state: current, stop: true }
  }
  return { state: current, stop: false }
}

/** Parse a complete SSE transcript and reduce it. Stops at `[DONE]` or a terminal frame. */
export function reduceWorkflowText(text: string): WorkflowRunState {
  const parser = createSseLineParser()
  const { state } = applyLines(createInternalRunState(), [...parser.push(text), ...parser.flush()])
  return toPublicRunState(state)
}
