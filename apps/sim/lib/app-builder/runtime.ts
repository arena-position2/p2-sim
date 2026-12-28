import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { requestJson } from '@/lib/api/client/request'
import { getJobStatusContract } from '@/lib/api/contracts/common'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'
import { parseLoose } from '@/lib/app-builder/stream-json'
import {
  consumeWorkflowStream,
  isAbortError,
  type RunStep,
  WORKFLOW_STREAM_REQUEST_HEADERS,
  type WorkflowBlock,
  type WorkflowRunState,
  type WorkflowRunStatus,
} from '@/lib/app-builder/workflow-stream'
import {
  asRecord,
  headersNeedActorEmail,
  type WorkflowEndpoint,
  withInputs,
  withLoggedInWorkflowEmail,
} from './curl'

const STREAM_THROTTLE_MS = 100

/** Keys that may sit beside `data` on a thin Sim/client envelope — not business fields. */
const THIN_DATA_ENVELOPE_KEYS = new Set([
  'data',
  'success',
  'error',
  'status',
  'executionId',
  'blockOutputs',
  'headers',
])

/**
 * Resolve the object passed to `outputOf`. Prefer a full `{ output }` envelope.
 * Peel top-level `.data` only for thin wrappers like `{ data: T }` or `{ success, data }` —
 * never when siblings look like business fields (`total`, `briefs`, …).
 */
export function resolveExecuteJsonRoot(json: unknown): unknown {
  const record = asRecord(json)
  if (record.output !== undefined) return json
  if (record.data === undefined) return json

  const keys = Object.keys(record)
  const thinWrapper = keys.length > 0 && keys.every((key) => THIN_DATA_ENVELOPE_KEYS.has(key))
  if (!thinWrapper) return json

  // Preserve wire blockOutputs when peeling a thin `{ data, blockOutputs }` wrapper.
  if (
    record.blockOutputs !== null &&
    typeof record.blockOutputs === 'object' &&
    !Array.isArray(record.blockOutputs) &&
    record.data !== null &&
    typeof record.data === 'object' &&
    !Array.isArray(record.data)
  ) {
    return {
      output: record.data,
      blockOutputs: record.blockOutputs,
    }
  }

  return record.data
}

/** One workflow block as the spec sees it. `parsed` is the JSON value when the answer is JSON, otherwise the text. */
export type RunBlock = {
  blockId: string
  text: string
  parsed: unknown
  complete: boolean
}

export type RunStreamError = { error: string; blockId?: string }

export type RunStatus = 'idle' | WorkflowRunStatus

/**
 * Lives at `/run` in the state store. `output` is the endpoint's `output` as Sim returns it.
 * `blockOutputs` is the per-block map keyed by `<blockId>.<key>`, kept apart because `output` can be a string, null, or array.
 */
/** The terminal block while it is still writing. Thinking never shares a field with the answer. */
export type RunLive = {
  thinking: string
  content: string
  /** Latest valid JSON object or array parsed from `content`. Null for prose. */
  value: unknown
}

export type RunState = {
  status: RunStatus
  endpoint: string
  blocks: RunBlock[]
  streamErrors: RunStreamError[]
  streamErrorText: string
  output: unknown
  blockOutputs: unknown
  error: string
  steps: RunStep[]
  sections: Record<string, unknown>
  live: RunLive
}

const EMPTY_LIVE: RunLive = { thinking: '', content: '', value: null }

export const RUN_IDLE: RunState = {
  status: 'idle',
  endpoint: '',
  blocks: [],
  streamErrors: [],
  streamErrorText: '',
  output: null,
  blockOutputs: null,
  error: '',
  steps: [],
  sections: {},
  live: EMPTY_LIVE,
}

/**
 * Parallel fan-out blocks can emit several JSON arrays or objects back to back in one block
 * (`[...][...]`). `parseLoose` rejects those as trailing text, so we split and merge them here.
 */
function parseConcatenatedJson(raw: string): unknown | null {
  const text = raw.trim()
  if (!text.startsWith('[') && !text.startsWith('{')) return null
  const items: unknown[] = []
  let i = 0
  while (i < text.length) {
    while (i < text.length && /\s/.test(text[i])) i++
    if (i >= text.length) break
    const open = text[i]
    if (open !== '[' && open !== '{') return null
    const close = open === '[' ? ']' : '}'
    let depth = 0
    let inString = false
    let escaped = false
    let end = -1
    for (let j = i; j < text.length; j++) {
      const ch = text[j]
      if (inString) {
        if (escaped) escaped = false
        else if (ch === '\\') escaped = true
        else if (ch === '"') inString = false
        continue
      }
      if (ch === '"') {
        inString = true
      } else if (ch === open) {
        depth++
      } else if (ch === close) {
        depth--
        if (depth === 0) {
          end = j + 1
          break
        }
      }
    }
    if (end === -1) return null
    try {
      items.push(JSON.parse(text.slice(i, end)) as unknown)
    } catch {
      return null
    }
    i = end
  }
  if (items.length === 0) return null
  if (items.every(Array.isArray)) return items.flat()
  return items
}

function projectBlock(block: WorkflowBlock): RunBlock {
  const parsed = parseLoose(block.answer)
  const value = parsed.ok ? parsed.value : (parseConcatenatedJson(block.answer) ?? block.answer)
  return {
    blockId: block.blockId,
    text: block.answer,
    parsed: value,
    complete: block.complete,
  }
}

/** Sim wraps results as `{ output, blockOutputs? }`. Merge `blockOutputs` so dotted keys resolve too. */
function outputOf(value: unknown): unknown {
  const record = asRecord(value)
  if (record.output === undefined) {
    return normalizeUiOutput(value ?? null)
  }
  if (
    record.output !== null &&
    typeof record.output === 'object' &&
    !Array.isArray(record.output) &&
    record.blockOutputs !== null &&
    typeof record.blockOutputs === 'object' &&
    !Array.isArray(record.blockOutputs)
  ) {
    return normalizeUiOutput({
      ...(record.blockOutputs as Record<string, unknown>),
      ...(record.output as Record<string, unknown>),
    })
  }
  return normalizeUiOutput(record.output)
}

/** The `blockOutputs` map from a Sim result, or null when the result has none. */
function blockOutputsOf(value: unknown): unknown {
  return asRecord(value).blockOutputs ?? null
}

function liveValueFromAnswer(answer: string): unknown {
  const parsed = parseLoose(answer)
  if (parsed.ok && parsed.value !== null && typeof parsed.value === 'object') return parsed.value
  const concatenated = parseConcatenatedJson(answer)
  if (concatenated !== null && typeof concatenated === 'object') return concatenated
  return null
}

/** The last block is the one that was not emitted as a step. Stepped blocks stay in sections. */
function liveOf(run: WorkflowRunState): RunLive {
  const stepped = new Set(run.steps.map((step) => step.blockId))
  const source = [...run.blocks]
    .reverse()
    .find((block) => !stepped.has(block.blockId) && (block.answer || block.thinking))
  if (!source) return EMPTY_LIVE
  return {
    thinking: source.thinking,
    content: source.answer,
    value: liveValueFromAnswer(source.answer),
  }
}

function clipDetail(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.length > 180 ? `${trimmed.slice(0, 180)}…` : trimmed
}

/** The sentence a step actually returned: a description, message, or status. A key dump is the fallback. */
function receivedDetail(preview: unknown): string {
  if (typeof preview === 'string') return clipDetail(preview)
  if (Array.isArray(preview)) {
    return preview.length ? `${preview.length} ${preview.length === 1 ? 'item' : 'items'}` : ''
  }
  if (!preview || typeof preview !== 'object') return ''
  const record = preview as Record<string, unknown>
  for (const key of ['description', 'message', 'summary', 'detail', 'text']) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return clipDetail(value)
  }
  const status = record.status
  if (typeof status === 'string' && status.trim() && status.trim().length < 80) return status.trim()
  const content = record.content
  if (typeof content === 'string' && content.trim() && !/^[[{]/.test(content.trim())) {
    return clipDetail(content)
  }
  return summarizeSection(preview)
}

function summarizeSection(preview: unknown): string {
  if (!preview || typeof preview !== 'object' || Array.isArray(preview)) return ''
  const parts: string[] = []
  for (const [key, value] of Object.entries(preview as Record<string, unknown>)) {
    if (Array.isArray(value)) {
      parts.push(`${key}: ${value.length} ${value.length === 1 ? 'item' : 'items'}`)
    } else if (typeof value === 'string' && value.trim()) {
      const clipped = value.trim().length > 80 ? `${value.trim().slice(0, 80)}…` : value.trim()
      parts.push(`${key}: ${clipped}`)
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      parts.push(`${key}: ${String(value)}`)
    }
    if (parts.length >= 3) break
  }
  return parts.join(' · ')
}

function toolActivity(tools: { name: string; status: string }[]): string {
  return tools
    .map((tool) => {
      const name = tool.name.replace(/_/g, ' ')
      if (tool.status === 'running') return `Running ${name}`
      if (tool.status === 'success') return `${name} finished`
      if (tool.status === 'error') return `${name} failed`
      if (tool.status === 'cancelled') return `${name} cancelled`
      return name
    })
    .join(' · ')
}

function statusSentence(status: string): string {
  if (status === 'active') return 'Running'
  if (status === 'done') return 'Done'
  if (status === 'error') return 'Failed'
  if (status === 'pending') return 'Waiting'
  return ''
}

function stepsWithDetails(run: WorkflowRunState): RunStep[] {
  const blocksById = new Map(run.blocks.map((block) => [block.blockId, block]))
  return run.steps.map((step) => {
    const parts: string[] = []
    const block = blocksById.get(step.blockId)
    const tools = block ? toolActivity(Object.values(block.tools)) : ''
    if (tools) parts.push(tools)
    if (step.detail?.trim() && !parts.includes(step.detail.trim())) parts.push(step.detail.trim())
    const sectionSummary = receivedDetail(run.sections[step.slug])
    if (sectionSummary && !parts.includes(sectionSummary)) parts.push(sectionSummary)
    const detail = parts.join(' — ') || statusSentence(step.status)
    return detail ? { ...step, detail } : step
  })
}

function formatStreamErrors(errors: RunStreamError[]): string {
  return errors
    .map((entry) => (entry.blockId ? `${entry.blockId}: ${entry.error}` : entry.error))
    .join('\n')
}

export function fromStream(run: WorkflowRunState, endpoint: string): RunState {
  return {
    status: run.status,
    endpoint,
    blocks: run.blocks.map(projectBlock),
    streamErrors: run.streamErrors,
    streamErrorText: formatStreamErrors(run.streamErrors),
    output: outputOf(run.finalData),
    blockOutputs: blockOutputsOf(run.finalData),
    error: run.error,
    steps: stepsWithDetails(run),
    sections: run.sections,
    live: liveOf(run),
  }
}

async function loggedInEmail(): Promise<string> {
  try {
    const { client } = await import('@/lib/auth/client')
    const session = await client.getSession()
    const email = session.data?.user?.email
    return typeof email === 'string' ? email.trim() : ''
  } catch {
    return ''
  }
}

async function readErrorMessage(res: Response): Promise<string> {
  const text = await res.text().catch(() => '')
  return text.trim() || `The request failed with status ${res.status}.`
}

/**
 * Calls one pasted endpoint from the browser, as written, with the form values overlaid onto its `input`.
 * Streamed responses report progress through `onUpdate`. Sync JSON responses resolve in one step.
 */
export async function runEndpoint(
  endpoint: WorkflowEndpoint,
  inputs: Record<string, unknown>,
  signal: AbortSignal,
  onUpdate?: (run: RunState) => void,
  asyncMode = false
): Promise<RunState> {
  const body = withInputs(endpoint, inputs)
  const streamed = body.stream === true
  let headers: Record<string, string> = streamed
    ? { ...WORKFLOW_STREAM_REQUEST_HEADERS, ...endpoint.headers }
    : { ...endpoint.headers }
  if (asyncMode) headers = { ...headers, 'X-Execution-Mode': 'async' }
  if (headersNeedActorEmail(endpoint.url, endpoint.headers)) {
    const email = await loggedInEmail()
    if (!email) {
      return {
        ...RUN_IDLE,
        status: 'error',
        endpoint: endpoint.name,
        error: 'A signed-in email is required for X-Sim-Email.',
      }
    }
    headers = withLoggedInWorkflowEmail(endpoint.url, headers, email)
  }

  try {
    const res = await fetch(endpoint.url, {
      method: endpoint.method,
      headers,
      body: JSON.stringify(body),
      signal,
    })
    if (!res.ok || !res.body) {
      return {
        ...RUN_IDLE,
        status: 'error',
        endpoint: endpoint.name,
        error: await readErrorMessage(res),
      }
    }

    if ((res.headers.get('content-type') ?? '').includes('text/event-stream')) {
      const finalRun = await consumeWorkflowStream(
        res.body,
        signal,
        (run) => {
          onUpdate?.(fromStream(run, endpoint.name))
        },
        { throttleMs: STREAM_THROTTLE_MS }
      )
      return fromStream(finalRun, endpoint.name)
    }

    const json: unknown = await res.json().catch(() => null)
    const record = asRecord(json)
    if (asyncMode && typeof record.jobId === 'string') {
      return pollAsyncJob(record.jobId, endpoint.name, signal, onUpdate)
    }
    const failed = record.success === false || typeof record.error === 'string'
    const root = resolveExecuteJsonRoot(json)
    return {
      ...RUN_IDLE,
      status: failed ? 'error' : 'done',
      endpoint: endpoint.name,
      output: outputOf(root),
      // Always read blockOutputs from the wire body (may sit beside thin `data`).
      blockOutputs: blockOutputsOf(json),
      error: typeof record.error === 'string' ? record.error : '',
    }
  } catch (error) {
    if (signal.aborted || isAbortError(error)) {
      return { ...RUN_IDLE, status: 'cancelled', endpoint: endpoint.name }
    }
    return {
      ...RUN_IDLE,
      status: 'error',
      endpoint: endpoint.name,
      error: getErrorMessage(error, 'The run failed.'),
    }
  }
}

async function pollAsyncJob(
  jobId: string,
  endpointName: string,
  signal: AbortSignal,
  onUpdate?: (run: RunState) => void
): Promise<RunState> {
  onUpdate?.({ ...RUN_IDLE, status: 'running', endpoint: endpointName })
  for (;;) {
    if (signal.aborted) return { ...RUN_IDLE, status: 'cancelled', endpoint: endpointName }
    try {
      const json = await requestJson(getJobStatusContract, {
        params: { jobId },
        signal,
      })
      const record = asRecord(json)
      const status = typeof record.status === 'string' ? record.status : ''
      if (status === 'completed' || status === 'succeeded' || status === 'done') {
        const output = record.output ?? json
        return {
          ...RUN_IDLE,
          status: 'done',
          endpoint: endpointName,
          output: outputOf(output),
          blockOutputs: blockOutputsOf(output),
        }
      }
      if (status === 'failed' || status === 'error' || status === 'cancelled') {
        return {
          ...RUN_IDLE,
          status: 'error',
          endpoint: endpointName,
          error: typeof record.error === 'string' ? record.error : 'The run failed.',
        }
      }
    } catch (error) {
      if (signal.aborted || isAbortError(error)) {
        return { ...RUN_IDLE, status: 'cancelled', endpoint: endpointName }
      }
      return {
        ...RUN_IDLE,
        status: 'error',
        endpoint: endpointName,
        error: getErrorMessage(error, 'The run failed.'),
      }
    }
    await sleep(1000)
  }
}
