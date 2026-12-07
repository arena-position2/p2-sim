import type { LogTraceSpan, WorkflowLogDetail } from '@/lib/api/contracts/logs'
import { readLogDetail } from '@/lib/logs/fetch-log-detail'
import { readLogs } from '@/lib/logs/list-logs'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'

const QUERY_LOGS_TOOL_NAME = 'query_logs'
const DETAIL_VIEWS = new Set(['trace', 'overview', 'full'])
const MAX_SPANS = 40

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
  view: string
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
  return {
    id: detail.id,
    executionId: detail.executionId,
    workflowId: detail.workflowId,
    status: detail.status,
    level: detail.level,
    trigger: detail.trigger,
    duration: detail.duration,
    failedBlocks: scoped,
    ...(view === 'full' ? { finalOutput: detail.executionData.finalOutput } : {}),
  }
}

/** Local `query_logs`: list runs, or one run's failing blocks. */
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
        result: projectLogDetail(detail, blockIds, blockName, view),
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
    const message = error instanceof Error ? error.message : 'query_logs failed'
    return fail(message)
  }
}
