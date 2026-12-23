/**
 * Detects empty tool-loop progress: the same tool with equivalent args
 * (and equivalent outcome signature) repeating without advancing the task.
 */

import {
  MAX_FILE_EXPLORE_TOTAL_WITHOUT_MUTATION,
  MAX_FILE_EXPLORE_WITHOUT_MUTATION,
} from '@/local-copilot/lib/agent/limits'
import {
  editWorkflowNeedsFollowUp,
  isOAuthOnlyEditResult,
} from '@/local-copilot/lib/tools/format-tool-result'

/** Identical fingerprints at or above this count trigger stagnation. */
export const TOOL_STAGNATION_THRESHOLD = 3

const FILE_EXPLORE_INSPECTION_TOOLS = new Set(['read', 'grep', 'glob', 'load_copilot_artifact'])

const FILE_EXPLORE_MUTATION_TOOLS = new Set([
  'create_file',
  'create_file_folder',
  'workspace_file',
  'edit_content',
  'delete_file',
  'rename_file',
  'move_file',
  // Transform jobs (deck-from-PDF, etc.): durable extract/materialize counts as progress
  // even when the source PDF itself is never patched.
  'materialize_file',
  'function_execute',
])

/**
 * Failed office `edit_content` rewrites get a lower bar — syntax retries with
 * different content still waste minutes when Claude only ruminates in Thinking.
 */
export const EDIT_CONTENT_FAILURE_STAGNATION_THRESHOLD = 2

/**
 * Failed `workspace_file` patches share one bucket per path and error type.
 * Two `search_not_found` misses on the same file stop the turn; a repeated
 * search is a different error type and does not share that count.
 */
export const WORKSPACE_FILE_PATCH_FAILURE_STAGNATION_THRESHOLD = 2

const WORKSPACE_FILE_PATCH_FAILURE_TYPES = new Set([
  'search_not_found',
  'search_ambiguous',
  'search_looks_truncated',
  'search_too_long',
  'search_repeated',
  'search_ignores_live_excerpt',
  'html_full_update_too_large',
])

const PATCH_REPAIR_FOLLOW_UP_ID = 'workspace_file:patch-repair'

/**
 * Discovery tools get a slightly higher bar so a couple of overlapping
 * lookups during a build don't abort the turn, but identical re-fetches still stop.
 */
export const DISCOVERY_STAGNATION_THRESHOLD = 4

const STAGNATION_EXEMPT_TOOLS = new Set(['validate_workflow', 'load_user_skill'])

/** Cap fingerprint payload size so huge args don't dominate. */
const FINGERPRINT_ARGS_MAX = 400

export interface ToolStagnationHit {
  toolName: string
  fingerprint: string
  count: number
  message: string
}

/**
 * Stable-ish fingerprint for a tool call + outcome for stagnation tracking.
 */
export function fingerprintToolCall(
  toolName: string,
  argsJson: string,
  success: boolean,
  result: unknown
): string {
  const normalizedArgs = normalizeArgsForStagnation(toolName, argsJson, success, result)
  const patchError = !success ? patchFailureErrorType(toolName, result) : null
  const outcome = success
    ? `ok:${successOutcomeSignature(toolName, result)}`
    : `err:${patchError ?? outcomeSignature(result)}`
  return `${toolName}|${normalizedArgs}|${outcome}`
}

/**
 * Hard-stop when nothing is pending, or when the stalled tool is a file patch
 * whose repair follow-up is still open. Other pending follow-ups stay a nudge.
 */
export function resolveStagnationAction(
  hit: ToolStagnationHit,
  pendingFollowUpIds: readonly string[]
): { stop: boolean; systemMessage: string } {
  const stop =
    pendingFollowUpIds.length === 0 ||
    (hit.toolName === 'workspace_file' && pendingFollowUpIds.includes(PATCH_REPAIR_FOLLOW_UP_ID))
  const base = buildStagnationSystemMessage(hit)
  return {
    stop,
    systemMessage: stop
      ? base
      : `${base} Required follow-up tools are still pending — call them now instead of retrying the stalled tool.`,
  }
}

const READ_ONLY_TOOL_NAMES = new Set([
  'read',
  'grep',
  'glob',
  'load_copilot_artifact',
  'get_blocks_metadata',
  'validate_workflow',
  'list_integration_tools',
])

const READ_ONLY_INTEGRATION_TOOL_ID = /_(read|get|list|search|fetch)(_[a-z0-9]+)*$/

/** True for calls that cannot change workspace or integration state. */
function isReadOnlyToolCall(toolName: string, argsJson: string, result: unknown): boolean {
  if (READ_ONLY_TOOL_NAMES.has(toolName)) return true
  if (toolName.startsWith('get_') || toolName.startsWith('list_')) return true
  if (toolName !== 'invoke_integration_tool') return false
  return READ_ONLY_INTEGRATION_TOOL_ID.test(integrationToolIdFromArgsOrResult(argsJson, result))
}

/**
 * Tracks repeated tool fingerprints within a single agent turn.
 *
 * A read repeated with identical args only counts as stagnation while nothing changed in between:
 * every successful state-changing call starts a new epoch for read fingerprints, so
 * read → edit → read → edit → read (e.g. re-reading a deck for fresh object IDs) is progress.
 */
export function createToolStagnationTracker(threshold = TOOL_STAGNATION_THRESHOLD): {
  record: (
    toolName: string,
    argsJson: string,
    success: boolean,
    result: unknown
  ) => ToolStagnationHit | null
  reset: () => void
} {
  const counts = new Map<string, number>()
  let stateEpoch = 0

  return {
    record(toolName, argsJson, success, result) {
      if (STAGNATION_EXEMPT_TOOLS.has(toolName)) {
        return null
      }
      const readOnly = isReadOnlyToolCall(toolName, argsJson, result)
      if (success && !readOnly) stateEpoch += 1
      // Each successful google_slides_add_slide creates a new shell — identical
      // presentationId args are expected. Coalescing them to stagnation killed
      // DIY deck emit after ~3 adds (Cases 1/4).
      if (success && isSuccessfulGoogleSlidesAddSlide(toolName, argsJson, result)) {
        return null
      }

      const baseFingerprint = fingerprintToolCall(toolName, argsJson, success, result)
      const fingerprint =
        success && readOnly ? `${baseFingerprint}|epoch:${stateEpoch}` : baseFingerprint
      const count = (counts.get(fingerprint) ?? 0) + 1
      counts.set(fingerprint, count)
      const limit =
        toolName === 'get_blocks_metadata'
          ? DISCOVERY_STAGNATION_THRESHOLD
          : toolName === 'edit_content' && !success
            ? EDIT_CONTENT_FAILURE_STAGNATION_THRESHOLD
            : patchFailureErrorType(toolName, result)
              ? WORKSPACE_FILE_PATCH_FAILURE_STAGNATION_THRESHOLD
              : threshold
      if (count < limit) return null
      return {
        toolName,
        fingerprint,
        count,
        message: buildStagnationUserMessage(toolName, count),
      }
    },
    reset() {
      counts.clear()
    },
  }
}

/**
 * One-time soft warning when the same artifact is loaded again with identical
 * args — fires on the second load, before the third trips the stagnation stop.
 */
export function createRepeatedArtifactLoadWarner(): {
  record: (toolName: string, argsJson: string, success: boolean) => string | null
} {
  const counts = new Map<string, number>()

  return {
    record(toolName, argsJson, success) {
      if (!success || toolName !== 'load_copilot_artifact') return null
      const key = normalizeArgsForStagnation(toolName, argsJson, success, undefined)
      const count = (counts.get(key) ?? 0) + 1
      counts.set(key, count)
      if (count !== 2) return null
      return (
        '[System] You already loaded this exact artifact. Its content is the same — do not ' +
        'load it a third time. Write what you need to a durable files/… path (create_file or a ' +
        'function_execute that writes under files/) and continue from that, or proceed with the ' +
        'content you have.'
      )
    },
  }
}

export interface FileExploreStopHit {
  toolName: string
  pathKey: string
  count: number
  totalInspections: number
  reason: 'path' | 'total'
  message: string
}

/**
 * Caps endless read/grep/artifact paging on a file when the turn never mutates it.
 * Offset/limit differences do not reset the path bucket.
 */
export function createFileExploreTracker(
  pathThreshold = MAX_FILE_EXPLORE_WITHOUT_MUTATION,
  totalThreshold = MAX_FILE_EXPLORE_TOTAL_WITHOUT_MUTATION,
  turnJob?: string
): {
  record: (toolName: string, argsJson: string, success: boolean) => FileExploreStopHit | null
  reset: () => void
} {
  const countsByPath = new Map<string, number>()
  let totalInspections = 0

  return {
    record(toolName, argsJson, success) {
      if (FILE_EXPLORE_MUTATION_TOOLS.has(toolName) && success) {
        countsByPath.clear()
        totalInspections = 0
        return null
      }
      if (!success || !FILE_EXPLORE_INSPECTION_TOOLS.has(toolName)) {
        return null
      }

      const pathKey = extractFileExplorePathKey(toolName, argsJson)
      const pathCount = (countsByPath.get(pathKey) ?? 0) + 1
      countsByPath.set(pathKey, pathCount)
      totalInspections += 1

      if (pathCount >= pathThreshold) {
        return {
          toolName,
          pathKey,
          count: pathCount,
          totalInspections,
          reason: 'path',
          message: buildFileExploreStopMessage({
            pathKey,
            count: pathCount,
            reason: 'path',
            turnJob,
          }),
        }
      }
      if (totalInspections >= totalThreshold) {
        return {
          toolName,
          pathKey,
          count: pathCount,
          totalInspections,
          reason: 'total',
          message: buildFileExploreStopMessage({
            pathKey,
            count: totalInspections,
            reason: 'total',
            turnJob,
          }),
        }
      }
      return null
    },
    reset() {
      countsByPath.clear()
      totalInspections = 0
    },
  }
}

/**
 * User-facing closer when file explore hard-stops without a write. Job turns
 * show it directly; other turns get a final model reply first and show this
 * only when that reply never arrives.
 */
export function buildFileExploreStopMessage(options: {
  pathKey: string
  count: number
  reason: 'path' | 'total'
  /** When create_from_document, ask to create instead of "what to change". */
  turnJob?: string
}): string {
  if (options.turnJob === 'create_from_document') {
    if (options.reason === 'total') {
      return (
        `I inspected source files ${options.count} times but did not create the prototype. ` +
        'No new file was written — reply "Create the HTML page" (or name the path) to continue.'
      )
    }
    const label =
      options.pathKey.startsWith('artifact:') || options.pathKey.startsWith('__')
        ? 'the brief'
        : options.pathKey
    return (
      `I kept reading ${label} (${options.count} looks) without creating the prototype. ` +
      'No new file was written — reply "Create the HTML page" to continue from the brief.'
    )
  }

  if (options.turnJob === 'create_from_large_source') {
    if (options.reason === 'total') {
      return (
        `I inspected the source ${options.count} times but did not finish the deck. ` +
        'Reply "Continue" to write source-text.txt + deck-outline.md and emit Google Slides — do not re-upload.'
      )
    }
    const label =
      options.pathKey.startsWith('artifact:') || options.pathKey.startsWith('__')
        ? 'the source'
        : options.pathKey
    return (
      `I kept reading ${label} (${options.count} looks) without writing an outline or deck. ` +
      'Reply "Continue" to write source-text.txt + deck-outline.md then Google Slides from that outline.'
    )
  }

  if (options.turnJob === 'edit_range') {
    if (options.reason === 'total') {
      return (
        `I inspected the presentation ${options.count} times without rewriting the requested range. ` +
        'Reply "Continue" to load only those slides and write them back.'
      )
    }
    const label =
      options.pathKey.startsWith('artifact:') || options.pathKey.startsWith('__')
        ? 'the presentation'
        : options.pathKey
    return (
      `I kept reading ${label} (${options.count} looks) without rewriting the slide/page range. ` +
      'Reply "Continue" — use a structure-only read, then edit only that range.'
    )
  }

  return (
    "I read through the material but couldn't put my reply together in time. " +
    'Nothing was changed and the file was left unchanged — reply "Continue" and I will answer from what I read.'
  )
}

/**
 * System message after an explore hard-stop. Outside job turns it drives the
 * final reply round, so it asks for the answer rather than a "left unchanged" note.
 */
export function buildFileExploreSystemMessage(
  hit: FileExploreStopHit,
  options?: { turnJob?: string }
): string {
  if (options?.turnJob === 'create_from_document') {
    return (
      `[System] File-explore hard-stop: ${hit.reason === 'path' ? hit.count : hit.totalInspections} ` +
      `inspection tool(s) without create_file` +
      (hit.reason === 'path' ? ` on ${hit.pathKey}` : '') +
      '. Do not call read, grep, glob, or load_copilot_artifact again this turn. ' +
      'If you can still call tools, call create_file once for the prototype; otherwise tell the user no file was created.'
    )
  }
  if (options?.turnJob === 'create_from_large_source') {
    return (
      `[System] File-explore hard-stop: ${hit.reason === 'path' ? hit.count : hit.totalInspections} ` +
      `inspection tool(s) without outline/deck progress` +
      (hit.reason === 'path' ? ` on ${hit.pathKey}` : '') +
      '. Do not call read, grep, glob, or load_copilot_artifact again this turn. ' +
      'If you can still call tools: ensure source-text.txt exists (clean extract), create_file ' +
      'deck-outline.md (bullets), then emit Google Slides from the outline; otherwise tell the user to reply Continue.'
    )
  }
  if (options?.turnJob === 'edit_range') {
    return (
      `[System] File-explore hard-stop: ${hit.reason === 'path' ? hit.count : hit.totalInspections} ` +
      `inspection tool(s) without a range write-back` +
      (hit.reason === 'path' ? ` on ${hit.pathKey}` : '') +
      '. Do not re-read the full deck. Load only the requested slide/page range and write those slides back.'
    )
  }
  return (
    `[System] File-inspection limit reached: ${hit.reason === 'path' ? hit.count : hit.totalInspections} ` +
    `inspection tool(s) without a file write` +
    (hit.reason === 'path' ? ` on ${hit.pathKey}` : '') +
    '. Do not call any tool. Reply to the user now from what you already read in this conversation. ' +
    'If they asked a question or for a review, answer it fully and name any sections you could not verify. ' +
    'If they asked for a change, say the file was left unchanged and describe exactly what you would change. ' +
    'Do not mention inspection limits, loops, or tool names.'
  )
}

/**
 * Groups content reads with their leaf path so offset/limit paging shares one bucket.
 */
export function extractFileExplorePathKey(toolName: string, argsJson: string): string {
  try {
    const parsed = JSON.parse(argsJson.trim() || '{}') as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return `__${toolName}__`
    }
    const record = parsed as Record<string, unknown>
    if (toolName === 'load_copilot_artifact') {
      const artifactId =
        (typeof record.artifactId === 'string' && record.artifactId.trim()) ||
        (typeof record.id === 'string' && record.id.trim()) ||
        ''
      return artifactId ? `artifact:${artifactId}` : '__load_copilot_artifact__'
    }
    const rawPath =
      (typeof record.path === 'string' && record.path.trim()) ||
      (typeof record.filePath === 'string' && record.filePath.trim()) ||
      (typeof record.target === 'string' && record.target.trim()) ||
      ''
    if (!rawPath) return `__${toolName}__`
    return normalizeFileExplorePath(rawPath)
  } catch {
    return `__${toolName}__`
  }
}

function normalizeFileExplorePath(path: string): string {
  let normalized = path.trim()
  try {
    normalized = decodeURIComponent(normalized)
  } catch {
    // Keep the raw path when it is not URI-encoded.
  }
  normalized = normalized.replace(/\\/g, '/')
  if (normalized.endsWith('/content')) {
    normalized = normalized.slice(0, -'/content'.length)
  }
  return normalized.replace(/\/+$/, '') || normalized
}

/**
 * User-facing notice when the agent stops spinning on a dead tool loop.
 * Product voice only — never confess retries/loops (that reads as Copilot failing).
 */
export function buildStagnationUserMessage(_toolName: string, _count: number): string {
  return (
    "I couldn't finish that last step cleanly. Tell me how you'd like to continue — " +
    'for example re-run the workflow, adjust one block, or take a different approach.'
  )
}

/**
 * System nudge so the model does not resume the same failing call.
 */
export function buildStagnationSystemMessage(hit: ToolStagnationHit): string {
  return (
    `[System] Stop calling ${hit.toolName} with equivalent arguments ` +
    `(${hit.count} equivalent calls). Do not mention retries, loops, stagnation, or tool names ` +
    'to the user. Briefly explain the substantive blocker in plain language, summarize what ' +
    'already changed, and offer one clear next step.'
  )
}

/**
 * Coarse arg shape for failed / incomplete edits so value-only retries still
 * count as the same loop. Successful edits fingerprint the full args.
 */
function normalizeArgsForStagnation(
  toolName: string,
  argsJson: string,
  success: boolean,
  result: unknown
): string {
  const trimmed = argsJson.trim() || '{}'
  try {
    const parsed = JSON.parse(trimmed) as unknown
    if (toolName === 'get_blocks_metadata') {
      return JSON.stringify(blockIdsStagnationShape(parsed)).slice(0, FINGERPRINT_ARGS_MAX)
    }
    if (toolName === 'edit_content' && !success) {
      // Content bodies differ on every rewrite; fingerprint by failure class so
      // repeated SyntaxError loops still trip stagnation instead of thinking forever.
      return `edit_content:fail:${outcomeSignature(result)}`
    }
    if (toolName === 'edit_workflow') {
      // Always shape by block/op + full value digest. Truncating raw args to 400
      // chars made large Function bodies with a shared prefix look identical
      // (AbortSignal → setTimeout → bare fetch false-stagnation).
      return JSON.stringify(editWorkflowStagnationShape(parsed, result)).slice(
        0,
        FINGERPRINT_ARGS_MAX
      )
    }
    if (toolName === 'workspace_file' && !success) {
      const errorType = patchFailureErrorType(toolName, result)
      if (errorType) {
        return JSON.stringify({
          path: patchFailurePath(parsed, result),
          errorType,
        }).slice(0, FINGERPRINT_ARGS_MAX)
      }
    }
    return JSON.stringify(sortJson(parsed)).slice(0, FINGERPRINT_ARGS_MAX)
  } catch {
    return trimmed.slice(0, FINGERPRINT_ARGS_MAX)
  }
}

function patchFailureErrorType(toolName: string, result: unknown): string | null {
  if (toolName !== 'workspace_file' || !result || typeof result !== 'object') return null
  const errorType = (result as Record<string, unknown>).errorType
  if (typeof errorType !== 'string' || !WORKSPACE_FILE_PATCH_FAILURE_TYPES.has(errorType)) {
    return null
  }
  return errorType
}

function patchFailurePath(args: unknown, result: unknown): string {
  const resultRecord =
    result && typeof result === 'object' ? (result as Record<string, unknown>) : null
  const data =
    resultRecord?.data && typeof resultRecord.data === 'object'
      ? (resultRecord.data as Record<string, unknown>)
      : null
  if (typeof data?.vfsPath === 'string' && data.vfsPath.trim()) return data.vfsPath.trim()
  if (!args || typeof args !== 'object' || Array.isArray(args)) return ''
  const target = (args as Record<string, unknown>).target
  if (!target || typeof target !== 'object' || Array.isArray(target)) return ''
  const path = (target as Record<string, unknown>).path
  return typeof path === 'string' ? path.trim() : ''
}

function editWorkflowStagnationShape(value: unknown, result: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return sortJson(value)
  const record = value as Record<string, unknown>
  const operations = coerceOps(record.operations ?? record.ops ?? record.edits ?? record.operation)
  const blockKeys = operations
    .map((op) => {
      if (!op || typeof op !== 'object' || Array.isArray(op)) return '?'
      const row = op as Record<string, unknown>
      const blockId =
        (typeof row.block_id === 'string' && row.block_id) ||
        (typeof row.blockId === 'string' && row.blockId) ||
        '?'
      const opType =
        (typeof row.operation_type === 'string' && row.operation_type) ||
        (typeof row.operationType === 'string' && row.operationType) ||
        '?'
      const params =
        row.params && typeof row.params === 'object' && !Array.isArray(row.params)
          ? (row.params as Record<string, unknown>)
          : {}
      const paramKeys = Object.keys(params).sort()
      // Full-content digests so large Function bodies with a shared prefix still differ.
      const valueDigest = paramKeys
        .map((key) => `${key}=${stableValueDigest(params[key])}`)
        .join(';')
        .slice(0, 240)
      return `${blockId}:${opType}:${paramKeys.join(',')}:${valueDigest}`
    })
    .sort()
  return {
    workflowId:
      (typeof record.workflowId === 'string' && record.workflowId) ||
      (typeof record.workflow_id === 'string' && record.workflow_id) ||
      '',
    ops: blockKeys,
    outcome: successOutcomeSignature('edit_workflow', result),
  }
}

/**
 * Stable digest for stagnation fingerprints. Long strings use length + hash so
 * shared prefixes (e.g. a sites[] array) do not collide when the body changes later.
 */
function stableValueDigest(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return digestString(value)
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    return `[${value.map((entry) => stableValueDigest(entry)).join(',')}]`.slice(0, 200)
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    return Object.keys(record)
      .sort()
      .map((key) => `${key}:${stableValueDigest(record[key])}`)
      .join(';')
      .slice(0, 200)
  }
  return '?'
}

function digestString(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length <= 48) return trimmed
  return `${trimmed.length}:${hash32(trimmed)}`
}

/** FNV-1a 32-bit — stable across processes; only used for stagnation digests. */
function hash32(value: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function blockIdsStagnationShape(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return sortJson(value)
  const record = value as Record<string, unknown>
  const raw =
    record.blockIds ??
    record.block_ids ??
    record.blocks ??
    record.blockId ??
    record.block_id ??
    record.params
  const ids = coerceStringIds(raw)
    .map((id) => id.toLowerCase())
    .sort()
  return { blockIds: ids }
}

function coerceOps(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') return [value]
  if (typeof value === 'string' && value.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(value.trim()) as unknown
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

function coerceStringIds(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter(
      (entry): entry is string => typeof entry === 'string' && entry.trim().length > 0
    )
  }
  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim()
    if (trimmed.startsWith('[')) {
      try {
        return coerceStringIds(JSON.parse(trimmed) as unknown)
      } catch {
        return [trimmed]
      }
    }
    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part.length > 0)
    }
    return [trimmed]
  }
  return []
}

function sortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJson)
  if (!value || typeof value !== 'object') return value
  const record = value as Record<string, unknown>
  const sorted: Record<string, unknown> = {}
  for (const key of Object.keys(record).sort()) {
    sorted[key] = sortJson(record[key])
  }
  return sorted
}

function outcomeSignature(result: unknown): string {
  if (result == null) return 'null'
  if (typeof result === 'string') return result.slice(0, 120)
  if (typeof result !== 'object') return String(result).slice(0, 120)
  const record = result as Record<string, unknown>
  const error =
    typeof record.error === 'string'
      ? record.error
      : typeof record.message === 'string'
        ? record.message
        : JSON.stringify(record).slice(0, 120)
  return error.slice(0, 120)
}

/**
 * Successful edits that still request follow-up (lint / skipped ops) share one
 * bucket so the agent cannot thrash on "almost" success forever.
 */
function successOutcomeSignature(toolName: string, result: unknown): string {
  if (toolName !== 'edit_workflow') return 'ok'
  if (isOAuthOnlyEditResult(result)) return 'needs_oauth'
  if (editWorkflowNeedsFollowUp(result)) {
    return `needs_follow_up:${outcomeSignature(result)}`
  }
  return 'ok'
}

/**
 * True when invoke_integration_tool successfully added a Google Slides slide.
 */
export function isSuccessfulGoogleSlidesAddSlide(
  toolName: string,
  argsJson: string,
  result: unknown
): boolean {
  if (toolName !== 'invoke_integration_tool') return false
  const toolId = integrationToolIdFromArgsOrResult(argsJson, result)
  return toolId === 'google_slides_add_slide'
}

function integrationToolIdFromArgsOrResult(argsJson: string, result: unknown): string {
  try {
    const parsed = JSON.parse(argsJson.trim() || '{}') as unknown
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const toolId = (parsed as Record<string, unknown>).toolId
      if (typeof toolId === 'string' && toolId.trim()) return toolId.trim()
    }
  } catch {
    // Fall through to result.
  }
  if (result && typeof result === 'object' && !Array.isArray(result)) {
    const record = result as Record<string, unknown>
    if (typeof record.toolId === 'string' && record.toolId.trim()) return record.toolId.trim()
  }
  return ''
}
