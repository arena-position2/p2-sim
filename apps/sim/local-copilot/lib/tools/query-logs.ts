import { getErrorMessage } from '@sim/utils/errors'
import { getValueAtPath } from '@sim/utils/object'
import { truncate } from '@sim/utils/string'
import type { LogTraceSpan, WorkflowLogDetail } from '@/lib/api/contracts/logs'
import { readLogDetail } from '@/lib/logs/fetch-log-detail'
import { readLogs } from '@/lib/logs/list-logs'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'

const QUERY_LOGS_TOOL_NAME = 'query_logs'
const DETAIL_VIEWS = new Set(['trace', 'overview', 'full'])
const MAX_SPANS = 40
const MAX_PAYLOAD_CHARS = 4000
const MAX_URLS_PER_BLOCK = 5
const FULL_VIEW_DEFAULT_FIELDS = ['input', 'output']
const URL_PATTERN = /https?:\/\/[^\s"'\\<>]+/g

interface FailedBlock {
  blockId?: string
  name: string
  status?: string
  errorMessage?: string
}

function stringArg(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function stringList(value: unknown): string[] {
  if (typeof value === 'string' && value.trim()) return [value.trim()]
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

function commaList(value: unknown): string | undefined {
  const items = stringList(value)
  return items.length > 0 ? items.join(',') : undefined
}

function fail(message: string): ToolExecutionResult {
  return {
    toolName: QUERY_LOGS_TOOL_NAME,
    success: false,
    error: message,
    result: { error: message },
  }
}

function collectFailedSpans(spans: LogTraceSpan[], into: FailedBlock[]): void {
  for (const span of spans) {
    const failed = span.status === 'error' || Boolean(span.errorMessage)
    if (failed) {
      into.push({
        ...(span.blockId ? { blockId: span.blockId } : {}),
        name: span.name,
        ...(span.status ? { status: span.status } : {}),
        ...(span.errorMessage ? { errorMessage: span.errorMessage } : {}),
      })
    }
    if (span.children?.length) collectFailedSpans(span.children, into)
  }
}

function matchesBlock(
  block: { blockId?: string; name: string },
  ids: Set<string>,
  blockName: string | undefined
): boolean {
  if (ids.size === 0 && !blockName) return true
  if (block.blockId && ids.has(block.blockId)) return true
  if (blockName && block.name.toLowerCase().includes(blockName.toLowerCase())) return true
  return false
}

function projectLogDetail(
  detail: WorkflowLogDetail,
  ids: Set<string>,
  blockName: string | undefined,
  view: string,
  fields: string[]
): Record<string, unknown> {
  const failed: FailedBlock[] = []
  collectFailedSpans(detail.executionData.traceSpans ?? [], failed)
  for (const block of detail.executionData.blockExecutions ?? []) {
    if (block.status !== 'error' && !block.errorMessage) continue
    failed.push({
      blockId: block.blockId,
      name: block.blockName,
      status: block.status,
      ...(block.errorMessage ? { errorMessage: block.errorMessage } : {}),
    })
  }
  const scoped = failed.filter((block) => matchesBlock(block, ids, blockName)).slice(0, MAX_SPANS)
  const blocks = collectBlockRuns(detail)
    .filter((block) => matchesBlock(block, ids, blockName))
    .slice(0, MAX_SPANS)
  return {
    id: detail.id,
    executionId: detail.executionId,
    workflowId: detail.workflowId,
    status: detail.status,
    level: detail.level,
    trigger: detail.trigger,
    duration: detail.duration,
    failedBlocks: scoped,
    blocks: blocks.map((block) =>
      view === 'full' ? fullBlockView(block, fields) : digestBlockView(block)
    ),
    ...(view === 'full' ? { finalOutput: capPayload(detail.executionData.finalOutput).value } : {}),
  }
}

interface BlockRun {
  blockId?: string
  name: string
  type?: string
  status?: string
  durationMs?: number
  errorMessage?: string
  contentWithheld?: boolean
  input?: unknown
  output?: unknown
}

function collectSpanBlocks(spans: LogTraceSpan[], into: BlockRun[], seen: Set<string>): void {
  for (const span of spans) {
    if (span.blockId && !seen.has(span.blockId)) {
      seen.add(span.blockId)
      into.push({
        blockId: span.blockId,
        name: span.name,
        type: span.type,
        status: span.status,
        durationMs: span.duration ?? span.durationMs,
        ...(span.errorMessage ? { errorMessage: span.errorMessage } : {}),
        ...(span.contentWithheld ? { contentWithheld: true } : {}),
        input: span.input,
        output: span.output,
      })
    }
    if (span.children?.length) collectSpanBlocks(span.children, into, seen)
  }
}

/** Every executed block in run order, from trace spans, then block executions the spans missed. */
function collectBlockRuns(detail: WorkflowLogDetail): BlockRun[] {
  const runs: BlockRun[] = []
  const seen = new Set<string>()
  collectSpanBlocks(detail.executionData.traceSpans ?? [], runs, seen)
  for (const block of detail.executionData.blockExecutions ?? []) {
    if (seen.has(block.blockId)) continue
    seen.add(block.blockId)
    runs.push({
      blockId: block.blockId,
      name: block.blockName,
      type: block.blockType,
      status: block.status,
      durationMs: block.durationMs,
      ...(block.errorMessage ? { errorMessage: block.errorMessage } : {}),
      input: block.inputData,
      output: block.outputData,
    })
  }
  return runs
}

function blockHeader(block: BlockRun): Record<string, unknown> {
  return {
    ...(block.blockId ? { blockId: block.blockId } : {}),
    name: block.name,
    ...(block.type ? { type: block.type } : {}),
    ...(block.status ? { status: block.status } : {}),
    ...(typeof block.durationMs === 'number' ? { durationMs: block.durationMs } : {}),
    ...(block.errorMessage ? { errorMessage: block.errorMessage } : {}),
    ...(block.contentWithheld ? { contentWithheld: true } : {}),
  }
}

function collectUrls(value: unknown): string[] {
  let text: string
  try {
    text = JSON.stringify(value ?? '')
  } catch {
    return []
  }
  return [...new Set(text.match(URL_PATTERN) ?? [])].slice(0, MAX_URLS_PER_BLOCK)
}

function capPayload(value: unknown): { value: unknown; truncated: boolean } {
  if (value === undefined) return { value, truncated: false }
  let text: string
  try {
    text = JSON.stringify(value)
  } catch {
    return { value: '[unserializable]', truncated: true }
  }
  if (text.length <= MAX_PAYLOAD_CHARS) return { value, truncated: false }
  return { value: truncate(text, MAX_PAYLOAD_CHARS), truncated: true }
}

function digestBlockView(block: BlockRun): Record<string, unknown> {
  const urls = collectUrls(block.output)
  return { ...blockHeader(block), ...(urls.length > 0 ? { urls } : {}) }
}

function fullBlockView(block: BlockRun, fields: string[]): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    input: block.input,
    output: block.output,
    error: block.errorMessage,
  }
  const wholeKeys =
    fields.length > 0 ? fields.filter((field) => !field.includes('.')) : FULL_VIEW_DEFAULT_FIELDS
  const view: Record<string, unknown> = blockHeader(block)
  for (const key of wholeKeys) {
    if (key === 'error' || !(key in payload)) continue
    const capped = capPayload(payload[key])
    if (capped.value === undefined) continue
    view[key] = capped.value
    if (capped.truncated) view[`${key}Truncated`] = true
  }
  const dotted = fields.filter((field) => field.includes('.'))
  if (dotted.length > 0) {
    const selected: Record<string, unknown> = {}
    for (const path of dotted) selected[path] = capPayload(getValueAtPath(payload, path)).value
    view.selected = selected
  }
  const urls = collectUrls(block.output)
  if (urls.length > 0) view.urls = urls
  return view
}

/**
 * Local `query_logs`: list runs, or read one run. `trace`/`overview` give a per-block status
 * digest; `full` adds each block's capped input/output, narrowed by `blockIds`/`blockName`/`fields`.
 */
export async function executeQueryLogs(
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<ToolExecutionResult> {
  if (!ctx.workspaceId) return fail('workspaceId is required')

  const view = stringArg(args, 'view') ?? 'list'
  const executionId = stringArg(args, 'executionId')
  const blockIds = new Set([...stringList(args.blockId), ...stringList(args.blockIds)])
  const blockName = stringArg(args, 'blockName')

  try {
    if (DETAIL_VIEWS.has(view)) {
      if (!executionId) return fail(`query_logs view=${view} requires executionId`)
      const detail = await readLogDetail({
        viewerUserId: ctx.userId,
        workspaceId: ctx.workspaceId,
        lookupColumn: 'executionId',
        lookupValue: executionId,
        hideTraceSpans: false,
        hideCostInfo: false,
      })
      if (!detail) return fail(`No execution log found for ${executionId}`)
      return {
        toolName: QUERY_LOGS_TOOL_NAME,
        success: true,
        result: projectLogDetail(detail, blockIds, blockName, view, stringList(args.fields)),
      }
    }

    const workflowIds =
      commaList(args.workflowIds) ?? stringArg(args, 'workflowId') ?? ctx.workflowId
    const level = stringArg(args, 'level')
    const folderIds = commaList(args.folderIds)
    const triggers = commaList(args.triggers) ?? stringArg(args, 'trigger')
    const startDate = stringArg(args, 'startDate')
    const endDate = stringArg(args, 'endDate')
    const search = stringArg(args, 'search')
    const logs = await readLogs({
      workspaceId: ctx.workspaceId,
      ...(level ? { level } : {}),
      ...(workflowIds ? { workflowIds } : {}),
      ...(folderIds ? { folderIds } : {}),
      ...(triggers ? { triggers } : {}),
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
      ...(search ? { search } : {}),
      ...(executionId ? { executionId } : {}),
      limit: typeof args.limit === 'number' ? args.limit : 100,
      ...(typeof args.cursor === 'string' ? { cursor: args.cursor } : {}),
      ...(view === 'stats' ? { includeTotal: true } : {}),
      sortBy: 'date',
      sortOrder: 'desc',
      hideCostInfo: false,
    })
    return { toolName: QUERY_LOGS_TOOL_NAME, success: true, result: logs }
  } catch (error) {
    return fail(getErrorMessage(error, 'query_logs failed'))
  }
}
