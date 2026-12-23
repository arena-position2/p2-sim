import { isRecordLike } from '@sim/utils/object'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

/** Keep this many most-recent tool rounds verbatim; older tool bodies are fingerprinted. */
export const LOCAL_COPILOT_MICROCOMPACT_KEEP_RECENT_ROUNDS = 2

/**
 * With a token budget, older rounds are cleared only once the prompt passes this
 * share of it. Clearing below that forces the model to re-read sources it still
 * needs (long-document review paging) and rewrites the cached prompt suffix.
 */
const LOCAL_COPILOT_MICROCOMPACT_PRESSURE_RATIO = 0.75

/**
 * Once clearing starts, keep clearing oldest rounds until the prompt is at or
 * below this share, so the next few rounds do not clear again.
 */
const LOCAL_COPILOT_MICROCOMPACT_TARGET_RATIO = 0.6

const CLEARED_PREFIX = '[Old tool result cleared'

/**
 * Resource ids that must survive microcompact so later rounds can call get/update/
 * add_connector/delete without rediscovering them (Arena KB create → connector spiral).
 */
const STICKY_ID_KEYS = [
  'knowledgeBaseId',
  'workflowId',
  'connectorId',
  'documentId',
  'tableId',
  'fileId',
  'serverId',
  'deploymentId',
  'chatId',
  'folderId',
] as const

export interface MicrocompactResult {
  messages: ChatMessage[]
  clearedCount: number
  charsFreed: number
}

export interface MicrocompactOptions {
  keepRecentRounds?: number
  /**
   * Prompt token budget. When set (with `countTokens`), older rounds are cleared
   * only under budget pressure; when omitted, every round older than
   * `keepRecentRounds` is cleared.
   */
  tokenBudget?: number
  countTokens?: (messages: ChatMessage[]) => number
}

/**
 * Zero-cost compaction: replace aged tool-result bodies with short fingerprints.
 * Preserves user/assistant text and tool_use / tool_result pairing (same toolCallId).
 * Sticky create ids (knowledgeBaseId, workflowId, …) stay on the fingerprint.
 */
export function microcompactMessages(
  messages: ChatMessage[],
  options: MicrocompactOptions = {}
): MicrocompactResult {
  const keepRecentRounds = options.keepRecentRounds ?? LOCAL_COPILOT_MICROCOMPACT_KEEP_RECENT_ROUNDS

  const rounds = findToolRoundIndices(messages)
  if (rounds.length <= keepRecentRounds) {
    return { messages, clearedCount: 0, charsFreed: 0 }
  }

  const clearableRounds = rounds.slice(0, Math.max(0, rounds.length - keepRecentRounds))
  if (clearableRounds.length === 0) {
    return { messages, clearedCount: 0, charsFreed: 0 }
  }

  const { tokenBudget, countTokens } = options
  const underPressure = tokenBudget !== undefined && countTokens !== undefined
  let remainingTokens = underPressure ? countTokens(messages) : 0
  if (underPressure && remainingTokens <= tokenBudget * LOCAL_COPILOT_MICROCOMPACT_PRESSURE_RATIO) {
    return { messages, clearedCount: 0, charsFreed: 0 }
  }
  const targetTokens = underPressure ? tokenBudget * LOCAL_COPILOT_MICROCOMPACT_TARGET_RATIO : 0

  const toolNameByCallId = buildToolNameByCallId(messages)
  const next = [...messages]
  let clearedCount = 0
  let charsFreed = 0

  for (const round of clearableRounds) {
    if (underPressure && remainingTokens <= targetTokens) break
    for (const index of round) {
      const message = next[index]
      if (message.role !== 'tool') continue

      const content = typeof message.content === 'string' ? message.content : ''
      if (content.startsWith(CLEARED_PREFIX)) continue

      const toolName = message.toolCallId ? toolNameByCallId.get(message.toolCallId) : undefined
      const fingerprint = fingerprintToolResult(toolName, content)
      if (fingerprint === content) continue

      const cleared = { ...message, content: fingerprint }
      if (underPressure && countTokens) {
        remainingTokens -= countTokens([message]) - countTokens([cleared])
      }
      next[index] = cleared
      clearedCount += 1
      charsFreed += Math.max(0, content.length - fingerprint.length)
    }
  }

  if (clearedCount === 0) {
    return { messages, clearedCount: 0, charsFreed: 0 }
  }
  return { messages: next, clearedCount, charsFreed }
}

/**
 * Applies {@link microcompactMessages} and replaces the array contents in place.
 */
export function applyMicrocompactInPlace(
  messages: ChatMessage[],
  options?: MicrocompactOptions
): Omit<MicrocompactResult, 'messages'> {
  const result = microcompactMessages(messages, options)
  if (result.clearedCount === 0) {
    return { clearedCount: 0, charsFreed: 0 }
  }
  messages.splice(0, messages.length, ...result.messages)
  return { clearedCount: result.clearedCount, charsFreed: result.charsFreed }
}

/**
 * Builds a compact fingerprint that keeps create/list resource ids for follow-up tools.
 * Exported for unit coverage of the sticky-id contract.
 */
export function fingerprintToolResult(toolName: string | undefined, content: string): string {
  const name = toolName?.trim() || 'tool'
  const parts: string[] = [name]
  try {
    const parsed = JSON.parse(content) as unknown
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>
      if (typeof record.success === 'boolean') {
        parts.push(`success=${record.success}`)
      }
      const sticky = collectStickyFields(record)
      if (sticky.length > 0) {
        parts.push(...sticky)
      }
    }
  } catch {
    // Non-JSON tool bodies still get a name-only fingerprint.
  }
  return `${CLEARED_PREFIX} — ${parts.join(' ')}]`
}

function collectStickyFields(root: Record<string, unknown>): string[] {
  const out: string[] = []
  const seen = new Set<string>()

  const push = (key: string, value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    const token = `${key}=${trimmed}`
    if (seen.has(token)) return
    seen.add(token)
    out.push(token)
  }

  const visit = (value: unknown, depth: number) => {
    if (depth > 3 || value === null || value === undefined) return
    if (Array.isArray(value)) {
      for (const item of value.slice(0, 8)) visit(item, depth + 1)
      return
    }
    if (typeof value !== 'object') return
    const record = value as Record<string, unknown>

    for (const key of STICKY_ID_KEYS) {
      const candidate = record[key]
      if (typeof candidate === 'string') push(key, candidate)
    }

    // create/get payloads nest the resource under `data` with bare `id` + `name`.
    if (typeof record.id === 'string') push('id', record.id)
    if (typeof record.name === 'string') {
      const name = record.name.trim()
      if (name) push('name', JSON.stringify(name))
    }

    // user_table create/get nest the table one level deeper, under `data.table`.
    if (isRecordLike(record.table)) {
      if (typeof record.table.id === 'string') push('tableId', record.table.id)
      visit(record.table, depth + 1)
    }

    if (record.data !== undefined) visit(record.data, depth + 1)
    if (Array.isArray(record.knowledgeBases)) visit(record.knowledgeBases, depth + 1)
    if (Array.isArray(record.tables)) visit(record.tables, depth + 1)
    if (Array.isArray(record.deleted)) visit(record.deleted, depth + 1)
  }

  visit(root, 0)
  return out.slice(0, 12)
}

function findToolRoundIndices(messages: ChatMessage[]): number[][] {
  const rounds: number[][] = []
  let index = 0

  while (index < messages.length) {
    const message = messages[index]
    if (message.role === 'assistant' && message.toolCalls && message.toolCalls.length > 0) {
      const toolIndices: number[] = []
      let cursor = index + 1
      while (cursor < messages.length && messages[cursor].role === 'tool') {
        toolIndices.push(cursor)
        cursor += 1
      }
      if (toolIndices.length > 0) rounds.push(toolIndices)
      index = cursor
      continue
    }
    index += 1
  }

  return rounds
}

function buildToolNameByCallId(messages: ChatMessage[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const message of messages) {
    if (message.role !== 'assistant' || !message.toolCalls) continue
    for (const call of message.toolCalls) {
      map.set(call.id, call.name)
    }
  }
  return map
}
