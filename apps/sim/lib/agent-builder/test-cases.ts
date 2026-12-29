import { isLoopbackHostname, isPrivateIpHost } from '@sim/security/ssrf'
import {
  inferTerminalOutputKind,
  type TerminalOutputKind,
} from '@/lib/agent-builder/terminal-output-policy'

type StartField = {
  name: string
  type: string
  description: string
  required?: boolean
}

type TestCaseDraft = {
  title: string
  description: string
  input: Record<string, unknown>
}

export type LiveRecordIds = {
  created: string[]
  listed: string[]
}

/** Latest successful-run value for each follow-up id field, keyed lowercase. */
export type LiveFollowUpIds = Record<string, string>

type UserValueKind = 'url' | 'files'

export type MissingUserInput = {
  name: string
  kind: UserValueKind
}

const OPERATION_KEYS = ['action', 'operation', 'op', 'intent'] as const
const CREATE_ACTIONS = new Set(['create', 'insert', 'add', 'new'])
const LIST_ACTIONS = new Set(['list', 'search', 'filter', 'query'])
const READ_ACTIONS = new Set(['read', 'get', 'fetch', 'show'])
const UPDATE_ACTIONS = new Set(['update', 'patch', 'edit', 'put'])
const DELETE_ACTIONS = new Set(['delete', 'remove', 'destroy'])
const ROW_ID_KEYS = new Set(['id', 'rowid', 'recordid', 'row_id', 'record_id'])
const LINK_WORDS = new Set(['url', 'urls', 'link', 'links', 'href', 'website'])
const PLACEHOLDER_HOSTS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'example',
  'invalid',
  'localhost',
  'test',
])
const INVALID_CASE = /\b(invalid|should fail|negative)\b/i
const RECORD_OBJECTS = ['item', 'row'] as const
const RECORD_LISTS = ['items', 'rows', 'results', 'briefs'] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function words(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

function fieldBag(input: Record<string, unknown>): Record<string, unknown> {
  return isRecord(input.input) ? input.input : input
}

function writeFieldBag(
  input: Record<string, unknown>,
  nextFields: Record<string, unknown>
): Record<string, unknown> {
  if (isRecord(input.input)) return { ...input, input: nextFields }
  return nextFields
}

function readId(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function pushId(ids: string[], value: unknown): void {
  const id = isRecord(value) ? readId(value.id) : ''
  if (id && !ids.includes(id)) ids.push(id)
}

export function readCaseAction(input: Record<string, unknown>): string {
  const fields = fieldBag(input)
  for (const key of OPERATION_KEYS) {
    const value = fields[key]
    if (typeof value === 'string' && value.trim()) return value.trim().toLowerCase()
  }
  return ''
}

export function isInvalidTestCase(title: string, description: string): boolean {
  return INVALID_CASE.test(`${title} ${description}`)
}

function outputReportsFailure(outputBody: string): boolean {
  const parsed = parseJson(outputBody)
  if (!isRecord(parsed)) return false
  if (parsed.success === false) return true
  return isRecord(parsed.output) && parsed.output.success === false
}

export type HarnessExpectedStatus = '2xx' | 'non-2xx'

export type HarnessCaseJudgement = {
  expectedStatus: HarnessExpectedStatus
  expectedResult: string
  passed: boolean
  error: string | null
}

const HISTORY_CASE = /\b(history|reopen|earlier thread|saved thread|saved work)\b/i
const READER_CASE = /\b(list|read|get|fetch|history|reopen)\b/i

function obtainedIs2xx(statusCode: number): boolean {
  return statusCode >= 200 && statusCode < 300
}

function unwrapResponseEnvelope(output: unknown): unknown {
  if (!isRecord(output) || !isRecord(output.data)) return output
  const keys = Object.keys(output)
  if (
    keys.every(
      (key) => key === 'data' || key === 'status' || key === 'headers' || key === 'success'
    )
  ) {
    return output.data
  }
  return output
}

function unwrapOutput(outputBody: string): unknown {
  const parsed = parseJson(outputBody)
  if (!isRecord(parsed)) return parsed
  if (parsed.output !== undefined) {
    const inner =
      typeof parsed.output === 'string'
        ? (parseJson(parsed.output) ?? parsed.output)
        : parsed.output
    return unwrapResponseEnvelope(inner)
  }
  return unwrapResponseEnvelope(parsed)
}

function listFromOutput(outputBody: string): unknown[] | null {
  const root = unwrapOutput(outputBody)
  if (Array.isArray(root)) return root
  if (!isRecord(root)) return null
  for (const key of RECORD_LISTS) {
    const list = root[key]
    if (Array.isArray(list)) return list
  }
  return null
}

function bodyContainsLiveId(outputBody: string, liveIds: string[]): boolean {
  return liveIds.some((id) => id.length > 0 && outputBody.includes(id))
}

const OUTPUT_FIELD_SKIP = new Set([
  'text',
  'structured',
  'agent',
  'response',
  'output',
  'outputs',
  'kind',
  'json',
  'string',
  'number',
  'boolean',
  'object',
  'array',
])
const REPLY_KEYS = new Set(['content', 'reply', 'answer', 'text'])
const TABLE_ACK =
  /\b(row inserted successfully|rows? updated successfully|rows? deleted successfully)\b/i

function valueHasField(value: unknown, field: string): boolean {
  if (Array.isArray(value)) return value.some((item) => valueHasField(item, field))
  if (!isRecord(value)) return false
  if (field in value) return true
  return Object.values(value).some((child) => valueHasField(child, field))
}

function missingRequiredFields(outputBody: string, requiredFields: string[]): string[] {
  if (requiredFields.length === 0) return []
  const root = unwrapOutput(outputBody)
  return requiredFields.filter((field) => !valueHasField(root, field))
}

function proseText(value: unknown): string {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  if (!text || TABLE_ACK.test(text)) return ''
  return text
}

function bodyHasProseReply(value: unknown, allowBareString = false): boolean {
  if (typeof value === 'string') return allowBareString && Boolean(proseText(value))
  if (Array.isArray(value)) return value.some((item) => bodyHasProseReply(item))
  if (!isRecord(value)) return false
  for (const [key, child] of Object.entries(value)) {
    const lowered = key.trim().toLowerCase()
    if ((REPLY_KEYS.has(lowered) || lowered === 'message') && proseText(child)) return true
    if (isRecord(child) || Array.isArray(child)) {
      if (bodyHasProseReply(child)) return true
    }
  }
  return false
}

function pushOutputField(fields: string[], name: string): void {
  const trimmed = name.trim()
  if (!trimmed || OUTPUT_FIELD_SKIP.has(trimmed.toLowerCase())) return
  if (!fields.includes(trimmed)) fields.push(trimmed)
}

/** Field names from PRD Section 3 Outputs, used to judge a structured happy-path body. */
export function requiredPrdOutputFields(prdContent: string | null | undefined): string[] {
  if (!prdContent) return []
  if (inferTerminalOutputKind(prdContent) !== 'structured') return []
  const section = prdContent.match(/##\s*3\.\s*Inputs[\s\S]*?(?=\n##\s+\d|\s*$)/i)?.[0] ?? ''
  const outputsStart = section.search(/(?:\*\*)?Outputs\b/i)
  if (outputsStart < 0) return []
  const outputs = section.slice(outputsStart)
  const fields: string[] = []
  const lines = outputs.split('\n')
  for (let i = 0; i < lines.length - 2; i++) {
    const headerLine = lines[i]?.trim() ?? ''
    const sepLine = lines[i + 1]?.trim() ?? ''
    if (!headerLine.includes('|') || !sepLine.includes('|')) continue
    const headers = headerLine
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim().toLowerCase())
    const sepCells = sepLine
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim())
    if (!sepCells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue
    const nameIdx = headers.findIndex((header) => header.includes('field') || header === 'name')
    if (nameIdx === -1) continue
    for (let row = i + 2; row < lines.length; row++) {
      const rowLine = lines[row]?.trim() ?? ''
      if (!rowLine.includes('|')) break
      const cells = rowLine
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.replace(/[`*]/g, '').trim())
      const name = cells[nameIdx] ?? ''
      if (name) pushOutputField(fields, name.replace(/\s+/g, '_'))
    }
    if (fields.length > 0) break
  }
  for (const match of outputs.matchAll(/`([A-Za-z][A-Za-z0-9_]*)`/g)) {
    const name = match[1]
    if (name) pushOutputField(fields, name)
  }
  return fields.slice(0, 12)
}

export function expectedStatusForCase(title: string, description: string): HarnessExpectedStatus {
  return isInvalidTestCase(title, description) ? 'non-2xx' : '2xx'
}

export function expectedResultForCase(title: string, description: string): string {
  const text = description.trim() || title.trim()
  return text.length > 0 ? text : 'The PRD describes the expected API result.'
}

/** Pass/fail from expected status/result against the obtained HTTP status and body. */
export function judgeHarnessCase(sample: {
  title: string
  description: string
  status?: 'ran' | 'needs-input'
  statusCode: number
  outputBody: string
  expectedStatus?: HarnessExpectedStatus
  expectedResult?: string
  liveIds?: string[]
  writerSucceeded?: boolean
  requiredFields?: string[]
  outputKind?: TerminalOutputKind
}): HarnessCaseJudgement {
  const expectedStatus =
    sample.expectedStatus ?? expectedStatusForCase(sample.title, sample.description)
  const expectedResult =
    sample.expectedResult ?? expectedResultForCase(sample.title, sample.description)
  if (sample.status === 'needs-input') {
    return { expectedStatus, expectedResult, passed: true, error: null }
  }

  const invalid = expectedStatus === 'non-2xx'
  const obtained2xx = obtainedIs2xx(sample.statusCode)
  const failedBody = outputReportsFailure(sample.outputBody)

  if (invalid) {
    const failedAsExpected = !obtained2xx || failedBody
    return {
      expectedStatus,
      expectedResult,
      passed: failedAsExpected,
      error: failedAsExpected
        ? null
        : sample.outputBody.trim()
          ? sample.outputBody.slice(0, 400)
          : `HTTP ${sample.statusCode}`,
    }
  }

  if (!obtained2xx || failedBody) {
    return {
      expectedStatus,
      expectedResult,
      passed: false,
      error: sample.outputBody.trim()
        ? sample.outputBody.slice(0, 400)
        : `HTTP ${sample.statusCode}`,
    }
  }

  if (!sample.outputBody.trim()) {
    return {
      expectedStatus,
      expectedResult,
      passed: false,
      error: 'Happy-path case returned an empty body.',
    }
  }

  if (sample.outputKind === 'text' && !bodyHasProseReply(unwrapOutput(sample.outputBody), true)) {
    return {
      expectedStatus,
      expectedResult,
      passed: false,
      error: 'Happy-path case did not return the chat reply.',
    }
  }

  const missing = missingRequiredFields(sample.outputBody, sample.requiredFields ?? [])
  if (missing.length > 0) {
    return {
      expectedStatus,
      expectedResult,
      passed: false,
      error: `Happy-path case is missing PRD output fields: ${missing.join(', ')}`,
    }
  }

  const text = `${sample.title} ${sample.description}`
  const liveIds = sample.liveIds ?? []
  if (sample.writerSucceeded && (HISTORY_CASE.test(text) || READER_CASE.test(text))) {
    const list = listFromOutput(sample.outputBody)
    if (list && list.length === 0) {
      return {
        expectedStatus,
        expectedResult,
        passed: false,
        error: 'Reader or history case returned an empty list after a successful write.',
      }
    }
    if (
      liveIds.length > 0 &&
      !bodyContainsLiveId(sample.outputBody, liveIds) &&
      READER_CASE.test(text)
    ) {
      return {
        expectedStatus,
        expectedResult,
        passed: false,
        error: 'Reader or history case did not return the live id from the earlier write.',
      }
    }
  }

  return { expectedStatus, expectedResult, passed: true, error: null }
}

/** True when a case failed its expected status or result. */
export function caseFailedUnexpectedly(sample: {
  title: string
  description: string
  status?: 'ran' | 'needs-input'
  statusCode: number
  outputBody: string
  passed?: boolean
  expectedStatus?: HarnessExpectedStatus
  expectedResult?: string
  liveIds?: string[]
  writerSucceeded?: boolean
  requiredFields?: string[]
  outputKind?: TerminalOutputKind
}): boolean {
  if (sample.status === 'needs-input') return true
  if (typeof sample.passed === 'boolean') return !sample.passed
  return !judgeHarnessCase(sample).passed
}

function actionRank(action: string, invalid: boolean): number {
  if (invalid) return 90
  if (CREATE_ACTIONS.has(action)) return 10
  if (LIST_ACTIONS.has(action)) return 20
  if (!action) return 30
  if (READ_ACTIONS.has(action)) return 40
  if (UPDATE_ACTIONS.has(action)) return 50
  if (DELETE_ACTIONS.has(action)) return 60
  return 30
}

function needsLiveRow(action: string): boolean {
  return READ_ACTIONS.has(action) || UPDATE_ACTIONS.has(action) || DELETE_ACTIONS.has(action)
}

function isRowIdKey(key: string): boolean {
  return ROW_ID_KEYS.has(key.trim().toLowerCase())
}

export function orderTestCases<T extends TestCaseDraft>(cases: T[]): T[] {
  return cases
    .map((sample, index) => ({ sample, index }))
    .sort((left, right) => {
      const leftInvalid = isInvalidTestCase(left.sample.title, left.sample.description)
      const rightInvalid = isInvalidTestCase(right.sample.title, right.sample.description)
      const rank =
        actionRank(readCaseAction(left.sample.input), leftInvalid) -
        actionRank(readCaseAction(right.sample.input), rightInvalid)
      return rank !== 0 ? rank : left.index - right.index
    })
    .map((entry) => entry.sample)
}

function parseJson(text: string): unknown | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  try {
    return JSON.parse(trimmed) as unknown
  } catch {
    return null
  }
}

export function emptyLiveRecordIds(): LiveRecordIds {
  return { created: [], listed: [] }
}

export function harvestRecordIds(outputBody: string, statusCode: number): LiveRecordIds {
  if (statusCode < 200 || statusCode >= 300) return emptyLiveRecordIds()
  const parsed = parseJson(outputBody)
  if (parsed === null) return emptyLiveRecordIds()
  const unwrapped = isRecord(parsed) && parsed.output !== undefined ? parsed.output : parsed
  const root = typeof unwrapped === 'string' ? parseJson(unwrapped) : unwrapped
  if (!isRecord(root) || root.success === false) return emptyLiveRecordIds()
  const created: string[] = []
  const listed: string[] = []
  const topId = readId(root.id)
  if (topId) created.push(topId)
  for (const key of RECORD_OBJECTS) pushId(created, root[key])
  for (const key of RECORD_LISTS) {
    const list = root[key]
    if (!Array.isArray(list)) continue
    for (const item of list) pushId(listed, item)
  }
  return { created, listed }
}

function unwrapHarnessOutput(
  outputBody: string,
  statusCode: number
): Record<string, unknown> | null {
  if (statusCode < 200 || statusCode >= 300) return null
  const parsed = parseJson(outputBody)
  if (parsed === null) return null
  const unwrapped = isRecord(parsed) && parsed.output !== undefined ? parsed.output : parsed
  const root = typeof unwrapped === 'string' ? parseJson(unwrapped) : unwrapped
  if (!isRecord(root) || root.success === false) return null
  return root
}

function collectFollowUpIds(fields: LiveFollowUpIds, value: unknown): void {
  if (!isRecord(value)) return
  for (const [key, child] of Object.entries(value)) {
    if (!isFollowUpIdKey(key)) continue
    const id = readId(child)
    if (id) fields[key.trim().toLowerCase()] = id
  }
}

export function emptyLiveFollowUpIds(): LiveFollowUpIds {
  return {}
}

export function harvestLiveFollowUpIds(outputBody: string, statusCode: number): LiveFollowUpIds {
  const root = unwrapHarnessOutput(outputBody, statusCode)
  if (!root) return emptyLiveFollowUpIds()
  const fields: LiveFollowUpIds = {}
  collectFollowUpIds(fields, root)
  if (isRecord(root.output)) collectFollowUpIds(fields, root.output)
  for (const key of RECORD_OBJECTS) collectFollowUpIds(fields, root[key])
  return fields
}

export function mergeLiveFollowUpIds(
  current: LiveFollowUpIds,
  next: LiveFollowUpIds
): LiveFollowUpIds {
  return { ...current, ...next }
}

function isUserIdKey(key: string): boolean {
  const lowered = key.trim().toLowerCase()
  return lowered === 'user_id' || lowered === 'userid'
}

function isFollowUpIdKey(key: string): boolean {
  const trimmed = key.trim()
  const lowered = trimmed.toLowerCase()
  if (!trimmed || isUserIdKey(trimmed) || ROW_ID_KEYS.has(lowered)) return false
  return lowered.endsWith('_id') || /[a-z]Id$/.test(trimmed)
}

export function mergeLiveRecordIds(current: LiveRecordIds, next: LiveRecordIds): LiveRecordIds {
  const created = [...current.created]
  const listed = [...current.listed]
  for (const id of next.created) {
    if (!created.includes(id)) created.push(id)
  }
  for (const id of next.listed) {
    if (!listed.includes(id)) listed.push(id)
  }
  return { created, listed }
}

function allLiveRecordIds(live: LiveRecordIds): string[] {
  return [...new Set([...live.listed, ...live.created])]
}

function pickLiveId(live: LiveRecordIds, preferUnused: boolean, usedIds: Set<string>): string {
  const pool = live.created.length > 0 ? live.created : live.listed
  if (pool.length === 0) return ''
  if (preferUnused) {
    for (let index = pool.length - 1; index >= 0; index--) {
      const id = pool[index]
      if (id && !usedIds.has(id)) return id
    }
  }
  return pool[pool.length - 1] ?? ''
}

function currentIdIsPreferred(current: string, live: LiveRecordIds): boolean {
  if (!current) return false
  if (live.created.length > 0) return live.created.includes(current)
  return live.listed.includes(current)
}

export function bindLiveRecordIds(
  input: Record<string, unknown>,
  live: LiveRecordIds,
  options?: { invalid?: boolean; usedIds?: Set<string>; lockedKeys?: Iterable<string> }
): Record<string, unknown> {
  if (options?.invalid || allLiveRecordIds(live).length === 0) return input
  const action = readCaseAction(input)
  if (action && !needsLiveRow(action)) return input
  const locked = new Set(
    [...(options?.lockedKeys ?? [])].map((key) => key.trim().toLowerCase()).filter(Boolean)
  )
  const fields = { ...fieldBag(input) }
  let changed = false
  for (const [key, value] of Object.entries(fields)) {
    if (!isRowIdKey(key) || locked.has(key.trim().toLowerCase())) continue
    const current = readId(value)
    if (currentIdIsPreferred(current, live)) continue
    const next = pickLiveId(live, DELETE_ACTIONS.has(action), options?.usedIds ?? new Set())
    if (!next || next === current) continue
    fields[key] = next
    changed = true
  }
  return changed ? writeFieldBag(input, fields) : input
}

/**
 * Later cases reuse ids an earlier successful run returned, including follow-up
 * fields such as `thread_id` or `conversationId`. Row `id` binding stays in
 * {@link bindLiveRecordIds}.
 */
export function bindLiveFollowUpIds(
  input: Record<string, unknown>,
  live: LiveFollowUpIds,
  options?: { invalid?: boolean; lockedKeys?: Iterable<string> }
): Record<string, unknown> {
  if (options?.invalid || Object.keys(live).length === 0) return input
  const locked = new Set(
    [...(options?.lockedKeys ?? [])].map((key) => key.trim().toLowerCase()).filter(Boolean)
  )
  const fields = { ...fieldBag(input) }
  let changed = false
  for (const [key, value] of Object.entries(fields)) {
    const lowered = key.trim().toLowerCase()
    if (!isFollowUpIdKey(key) || locked.has(lowered)) continue
    const next = live[lowered]
    if (!next) continue
    const current = readId(value)
    if (current === next) continue
    fields[key] = next
    changed = true
  }
  return changed ? writeFieldBag(input, fields) : input
}

export function readCaseRecordIds(input: Record<string, unknown>): string[] {
  const fields = fieldBag(input)
  return Object.entries(fields).flatMap(([key, value]) => {
    if (!isRowIdKey(key)) return []
    const id = readId(value)
    return id ? [id] : []
  })
}

export function caseNeedsReboundId(
  input: Record<string, unknown>,
  live: LiveRecordIds,
  invalid: boolean,
  lockedKeys?: Iterable<string>
): boolean {
  if (invalid || !needsLiveRow(readCaseAction(input))) return false
  const bound = bindLiveRecordIds(input, live, { invalid, lockedKeys })
  return JSON.stringify(bound) !== JSON.stringify(input)
}

export function isUsableTestLink(value: unknown): boolean {
  if (typeof value !== 'string') return false
  let parsed: URL
  try {
    parsed = new URL(value.trim())
  } catch {
    return false
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
  const host = parsed.hostname.toLowerCase()
  if (isLoopbackHostname(host) || isPrivateIpHost(host)) return false
  if (PLACEHOLDER_HOSTS.has(host)) return false
  for (const placeholder of PLACEHOLDER_HOSTS) {
    if (host.endsWith(`.${placeholder}`)) return false
  }
  return true
}

function hasFileValue(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(
      (item) => isRecord(item) && (typeof item.key === 'string' || typeof item.url === 'string')
    )
  }
  return isRecord(value) && (typeof value.key === 'string' || typeof value.url === 'string')
}

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === 'string') return value.trim().length === 0
  if (Array.isArray(value)) return value.length === 0
  return false
}

export function userValueKind(field: StartField): UserValueKind | null {
  if (field.type === 'file[]' || field.type === 'files' || field.type === 'file') return 'files'
  const named = [...words(field.name), ...words(field.description)]
  return named.some((word) => LINK_WORDS.has(word)) ? 'url' : null
}

export function missingUserInputs(
  input: Record<string, unknown>,
  fields: StartField[]
): MissingUserInput[] {
  const values = fieldBag(input)
  return fields.flatMap((field) => {
    const kind = userValueKind(field)
    if (!kind) return []
    const present = field.name in values
    const value = values[field.name]
    if (kind === 'files' && hasFileValue(value)) return []
    if (kind === 'url' && isUsableTestLink(value)) return []
    if (field.required === false && (!present || isBlank(value))) return []
    return [{ name: field.name, kind }]
  })
}

export function missingInputNames(missing: Array<string | MissingUserInput> | undefined): string[] {
  if (!missing) return []
  return missing.map((item) => (typeof item === 'string' ? item : item.name))
}

export function applyUserInputs(
  input: Record<string, unknown>,
  values: Record<string, unknown>
): Record<string, unknown> {
  const fields = { ...fieldBag(input) }
  for (const [key, value] of Object.entries(values)) fields[key] = value
  return writeFieldBag(input, fields)
}

const EXECUTE_ENVELOPE_KEYS = new Set([
  'stream',
  'includeSteps',
  'includeThinking',
  'includeToolCalls',
  'selectedOutputs',
])

/** Start-field values from a stored execute body, without the request envelope. */
export function readCaseInputFields(input: Record<string, unknown>): Record<string, unknown> {
  const fields = { ...fieldBag(input) }
  if (isRecord(input.input)) return fields
  for (const key of EXECUTE_ENVELOPE_KEYS) delete fields[key]
  return fields
}

/** Union of keys the user typed, so a later bind cannot overwrite them. */
export function mergeLockedInputs(current: string[] | undefined, next: Iterable<string>): string[] {
  const locked = [...(current ?? [])]
  for (const key of next) {
    const name = key.trim()
    if (name && !locked.includes(name)) locked.push(name)
  }
  return locked
}
