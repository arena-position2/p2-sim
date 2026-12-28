import { readSectionSpecs, type StreamSectionSpec } from '@/lib/workflows/streaming/sections'

export type WorkflowEndpoint = {
  name: string
  method: string
  url: string
  /** Client-only. Never sent to the model and never written into the spec. */
  headers: Record<string, string>
  body: Record<string, unknown>
}

export type InputFieldType = 'string' | 'number' | 'boolean' | 'array' | 'object' | 'null'

/** The only endpoint facts the model sees. Headers and query strings are left out. */
export type EndpointDescriptor = {
  name: string
  method: string
  url: string
  inputFields: { key: string; type: InputFieldType }[]
  stream: boolean
  /** True when the saved curl asks for `step` frames. */
  includeSteps: boolean
  /**
   * Earlier blocks the page should render. Empty for a sync curl.
   * Each entry is a stage section, never the app result.
   */
  sections: StreamSectionSpec[]
  /**
   * Block selectors the live execute request asks for. When non-empty, the response
   * includes `blockOutputs` keyed by these strings (whole-block when the selector has no path).
   */
  selectedOutputs: string[]
  /** Present only for workflow calls. The value is the signed-in user, never an API key. */
  headers?: { 'X-Sim-Email': string }
}

export type ParseCurlsResult =
  | { ok: true; endpoints: WorkflowEndpoint[] }
  | { ok: false; error: string }

type ParsedCurl = {
  url: string
  method: string
  headers: Record<string, string>
  body: string | null
}
type RawCurl = { label: string; text: string }

const DATA_FLAGS = new Set(['-d', '--data', '--data-raw', '--data-binary', '--data-ascii'])

export function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function tokenize(input: string): string[] {
  const text = input.replace(/\\\r?\n/g, ' ')
  const tokens: string[] = []
  let current = ''
  let hasToken = false
  let quote: "'" | '"' | null = null

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote === "'") {
      if (ch === "'") quote = null
      else current += ch
      continue
    }
    if (quote === '"') {
      if (ch === '"') quote = null
      else if (ch === '\\' && i + 1 < text.length && '"\\$`'.includes(text[i + 1]))
        current += text[++i]
      else current += ch
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      hasToken = true
      continue
    }
    if (ch === '\\' && i + 1 < text.length) {
      current += text[++i]
      hasToken = true
      continue
    }
    if (/\s/.test(ch)) {
      if (hasToken) tokens.push(current)
      current = ''
      hasToken = false
      continue
    }
    current += ch
    hasToken = true
  }

  if (quote) throw new Error('The curl has an unclosed quote.')
  if (hasToken) tokens.push(current)
  return tokens
}

/** Reads the curl flags the Sim API examples use: -X, -H, -d, --url. Other flags are ignored. */
function parseCurlText(input: string): ParsedCurl {
  const tokens = tokenize(input.trim())
  if (tokens[0] === 'curl') tokens.shift()

  let url = ''
  let method: string | null = null
  const headers: Record<string, string> = {}
  let body: string | null = null

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const readValue = (): string => {
      const value = tokens[++i]
      if (value === undefined) throw new Error(`Missing a value after ${token}.`)
      return value
    }

    if (token === '-X' || token === '--request') {
      method = readValue()
    } else if (token === '-H' || token === '--header') {
      const header = readValue()
      const colon = header.indexOf(':')
      if (colon > 0)
        headers[header.slice(0, colon).trim().toLowerCase()] = header.slice(colon + 1).trim()
    } else if (DATA_FLAGS.has(token)) {
      body = readValue()
    } else if (token === '--url') {
      url = readValue()
    } else if (token.startsWith('-')) {
    } else if (!url) {
      url = token
    }
  }

  if (!url) throw new Error('No URL found.')
  return {
    url,
    method: (method ?? (body !== null ? 'POST' : 'GET')).toUpperCase(),
    headers,
    body,
  }
}

function isCurlStart(line: string): boolean {
  return /^curl(\s|$)/.test(line)
}

/** A backslash at the end of a line means the command continues on the next line. */
function continuesCommand(lines: string[]): boolean {
  return lines.length > 0 && lines[lines.length - 1].endsWith('\\')
}

/** Splits pasted text into curls. A `# comment` line just above a curl becomes its label. */
function splitCurls(input: string): RawCurl[] {
  const raws: RawCurl[] = []
  let pendingLabel = ''
  let currentLabel = ''
  let current: string[] | null = null

  const flush = () => {
    if (current) raws.push({ label: currentLabel, text: current.join('\n') })
    current = null
  }

  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (isCurlStart(line)) {
      flush()
      currentLabel = pendingLabel
      pendingLabel = ''
      current = [line]
    } else if (line.startsWith('#') && !(current && continuesCommand(current))) {
      flush()
      pendingLabel = line.replace(/^#+\s*/, '')
    } else if (current) {
      current.push(line)
    }
  }
  flush()
  return raws
}

function slugify(label: string): string {
  return label
    .toLowerCase()
    .replace(/\bcurl\b/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function uniqueName(base: string, used: Set<string>): string {
  let name = base
  let suffix = 2
  while (used.has(name)) name = `${base}-${suffix++}`
  used.add(name)
  return name
}

function checkUrl(value: string): string | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return 'The URL is not valid.'
  }
  const isLocalHttp =
    url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
  if (url.protocol !== 'https:' && !isLocalHttp)
    return 'The URL must use https (or http on localhost).'
  return null
}

/** Reads one or more pasted curls. Each becomes an endpoint named after its `# comment` label. */
export function parseWorkflowCurls(input: string): ParseCurlsResult {
  const raws = splitCurls(input)
  if (raws.length === 0) return { ok: false, error: 'Paste at least one curl command.' }

  const used = new Set<string>()
  const endpoints: WorkflowEndpoint[] = []

  for (const [index, raw] of raws.entries()) {
    const fallback = `Curl ${index + 1}`
    let parsed: ParsedCurl
    try {
      parsed = parseCurlText(raw.text)
    } catch (error) {
      return {
        ok: false,
        error: `${fallback}: ${error instanceof Error ? error.message : 'Could not parse it.'}`,
      }
    }

    const urlError = checkUrl(parsed.url)
    if (urlError) return { ok: false, error: `${fallback}: ${urlError}` }

    let body: Record<string, unknown> = {}
    if (parsed.body !== null) {
      let decoded: unknown
      try {
        decoded = JSON.parse(parsed.body)
      } catch {
        return { ok: false, error: `${fallback}: the body is not valid JSON.` }
      }
      if (decoded === null || typeof decoded !== 'object' || Array.isArray(decoded)) {
        return { ok: false, error: `${fallback}: the body must be a JSON object.` }
      }
      body = decoded as Record<string, unknown>
    }

    const name = uniqueName(slugify(raw.label) || `endpoint-${index + 1}`, used)
    endpoints.push({ name, method: parsed.method, url: parsed.url, headers: parsed.headers, body })
  }

  return { ok: true, endpoints }
}

function fieldType(value: unknown): InputFieldType {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'string') return 'string'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  return 'object'
}

const SIM_EMAIL_HEADER = 'x-sim-email'

/** Deployed workflow execute routes require `X-Sim-Email` and bill that user. */
export function isWorkflowExecuteUrl(url: string): boolean {
  return workflowIdFromExecuteUrl(url) !== null
}

/** Workflow id from a deployed execute URL, or null when the URL is not a workflow call. */
export function workflowIdFromExecuteUrl(url: string): string | null {
  try {
    const pathname = new URL(url, 'http://localhost').pathname
    const match = /^\/api\/(?:v2\/)?workflows\/([^/]+)\/execute\/?$/.exec(pathname)
    return match?.[1] ?? null
  } catch {
    return null
  }
}

export function describeEndpoint(endpoint: WorkflowEndpoint, actorEmail = ''): EndpointDescriptor {
  const url = new URL(endpoint.url)
  const selectedOutputs = Array.isArray(endpoint.body.selectedOutputs)
    ? endpoint.body.selectedOutputs.filter((item): item is string => typeof item === 'string')
    : []
  const email = actorEmail.trim()
  const needsEmail =
    email.length > 0 &&
    (isWorkflowExecuteUrl(endpoint.url) ||
      Object.keys(endpoint.headers).some((key) => key.toLowerCase() === SIM_EMAIL_HEADER))
  return {
    name: endpoint.name,
    method: endpoint.method,
    url: `${url.origin}${url.pathname}`,
    inputFields: Object.entries(asRecord(endpoint.body.input)).map(([key, value]) => ({
      key,
      type: fieldType(value),
    })),
    stream: endpoint.body.stream === true,
    includeSteps: endpoint.body.includeSteps === true,
    sections: readSectionSpecs(endpoint.body.sections),
    selectedOutputs,
    ...(needsEmail ? { headers: { 'X-Sim-Email': email } } : {}),
  }
}

/** Sample values from the curl's `input` object. They seed the form and never reach the model. */
export function sampleInputs(
  endpoint: WorkflowEndpoint
): Record<string, string | number | boolean> {
  const sample: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(asRecord(endpoint.body.input))) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      sample[key] = value
    }
  }
  return sample
}

function isEndpointLike(value: Record<string, unknown>): boolean {
  return (
    typeof value.name === 'string' &&
    typeof value.method === 'string' &&
    typeof value.url === 'string' &&
    typeof value.headers === 'object' &&
    value.headers !== null &&
    typeof value.body === 'object' &&
    value.body !== null
  )
}

/** Reads endpoints back out of store state. Entries that do not match the shape are dropped. */
export function readWorkflowEndpoints(value: unknown): WorkflowEndpoint[] {
  if (!Array.isArray(value)) return []
  return value
    .map(asRecord)
    .filter(isEndpointLike)
    .map((record) => {
      const headers: Record<string, string> = {}
      for (const [key, headerValue] of Object.entries(asRecord(record.headers))) {
        if (typeof headerValue === 'string') headers[key] = headerValue
      }
      return {
        name: String(record.name),
        method: String(record.method),
        url: String(record.url),
        headers,
        body: asRecord(record.body),
      }
    })
}

export function readEndpointDescriptors(value: unknown): EndpointDescriptor[] {
  if (!Array.isArray(value)) return []
  return value.map(asRecord).flatMap((record) => {
    if (typeof record.name !== 'string' || typeof record.url !== 'string') return []
    const inputFields = Array.isArray(record.inputFields)
      ? record.inputFields
          .map(asRecord)
          .flatMap((field) =>
            typeof field.key === 'string' && typeof field.type === 'string'
              ? [{ key: field.key, type: field.type as InputFieldType }]
              : []
          )
      : []
    const selectedOutputs = Array.isArray(record.selectedOutputs)
      ? record.selectedOutputs.filter((item): item is string => typeof item === 'string')
      : []
    return [
      {
        name: record.name,
        method: typeof record.method === 'string' ? record.method : 'POST',
        url: record.url,
        inputFields,
        stream: record.stream === true,
        includeSteps: record.includeSteps === true,
        sections: readSectionSpecs(record.sections),
        selectedOutputs,
      },
    ]
  })
}

function isFileRef(value: unknown): boolean {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  if (typeof record.id !== 'string' || !record.id.trim()) return false
  const keys = Object.keys(record)
  if (keys.length === 1) return true
  return (
    typeof record.name === 'string' ||
    typeof record.key === 'string' ||
    typeof record.url === 'string'
  )
}

function isFileInputField(key: string, value: unknown): boolean {
  const name = key.trim().toLowerCase()
  if (name === 'file' && typeof value === 'string') return false
  if (name === 'files' || name === 'file' || name.endsWith('files')) return true
  return Array.isArray(value) && value.length > 0 && value.every(isFileRef)
}

/** Execute reads Start files from `input`. Chat attachments arrive here and must land on those fields. */
function applyExecuteFiles(
  input: Record<string, unknown>,
  files: unknown[]
): Record<string, unknown> {
  const next = { ...input }
  const keys = Object.keys(next).filter((key) => isFileInputField(key, next[key]))
  if (files.length > 0) {
    if (keys.length === 0) next.files = files
    else for (const key of keys) next[key] = files
    return next
  }
  for (const key of keys) {
    const value = next[key]
    if (typeof value !== 'string' || !value.trim()) continue
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed) || isFileRef(parsed)) continue
    } catch {}
    next[key] = []
  }
  return next
}

/** Form values become the endpoint's `input`. Other body fields (such as `stream`) stay as pasted. */
export function withInputs(
  endpoint: WorkflowEndpoint,
  inputs: Record<string, unknown>,
  files: unknown[] = []
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    ...endpoint.body,
    input: applyExecuteFiles({ ...asRecord(endpoint.body.input), ...inputs }, files),
  }
  if (files.length > 0) body.files = files
  if (body.stream === true && body.includeToolCalls !== false) body.includeToolCalls = true
  return body
}

/** True while a shell quote (single or double) is still open at the end of `text`. Escapes outside single quotes are honored. */
function hasOpenQuote(text: string): boolean {
  let quote: "'" | '"' | null = null
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote === "'") {
      if (ch === "'") quote = null
      continue
    }
    if (ch === '\\') {
      i++
      continue
    }
    if (quote === '"') {
      if (ch === '"') quote = null
    } else if (ch === "'" || ch === '"') {
      quote = ch
    }
  }
  return quote !== null
}

/** A curl block is complete when its quotes close and it does not end in a line continuation. */
function isCompleteCurl(lines: string[]): boolean {
  const text = lines.join('\n')
  return !hasOpenQuote(text) && !text.trimEnd().endsWith('\\')
}

/**
 * Splits free text from the Curls box into curl commands and prose notes. A `# label` line directly above a curl stays
 * with it as that curl's label. Any other line that is not part of a curl (PRD-style notes, API descriptions) goes to `notes`.
 */
export function splitCurlText(input: string): { curls: string; notes: string } {
  const blocks: string[] = []
  const notes: string[] = []
  let pendingComments: string[] = []
  let current: { label: string | null; lines: string[] } | null = null

  const flush = () => {
    if (!current) return
    const header = current.label ? [current.label] : []
    blocks.push([...header, ...current.lines].join('\n'))
    current = null
  }

  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (current) {
      if (!isCompleteCurl(current.lines)) {
        current.lines.push(rawLine)
        continue
      }
      flush()
    }
    if (line === '') {
      // A blank line ends any pending `# comment`, so the comment stays a note. Runs of blank lines collapse to one.
      notes.push(...pendingComments)
      pendingComments = []
      if (notes.length > 0 && notes[notes.length - 1] !== '') notes.push('')
      continue
    }
    if (isCurlStart(line)) {
      const label = pendingComments.length > 0 ? pendingComments[pendingComments.length - 1] : null
      notes.push(...pendingComments.slice(0, -1))
      pendingComments = []
      current = { label, lines: [rawLine.trim()] }
    } else if (line.startsWith('#')) {
      pendingComments.push(line)
    } else {
      notes.push(...pendingComments, line)
      pendingComments = []
    }
  }
  flush()
  notes.push(...pendingComments)

  return { curls: blocks.join('\n\n'), notes: notes.join('\n').trim() }
}

/** True when this call must carry the signed-in email, not the address baked into a saved curl. */
export function headersNeedActorEmail(url: string, headers: Record<string, string>): boolean {
  if (isWorkflowExecuteUrl(url)) return true
  return Object.keys(headers).some((key) => key.toLowerCase() === SIM_EMAIL_HEADER)
}

/**
 * Drops any `X-Sim-Email` from a saved curl and sets the signed-in address.
 * Workflow execute calls always get the header. Other calls get it only when the curl already had one.
 */
export function withLoggedInWorkflowEmail(
  url: string,
  headers: Record<string, string>,
  email: string
): Record<string, string> {
  const actor = email.trim()
  const next: Record<string, string> = {}
  let present = false
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === SIM_EMAIL_HEADER) {
      present = true
      continue
    }
    next[key] = value
  }
  if ((isWorkflowExecuteUrl(url) || present) && actor) next['X-Sim-Email'] = actor
  return next
}

const SIM_EMAIL_VALUE = /((?:x-sim-email)\s*[:=]\s*["']?)[^\s'"`,|]+/gi

/** Rewrites every `X-Sim-Email` value in PRD or curl text to the signed-in address. */
export function replaceSimEmailInText(text: string, email: string): string {
  const actor = email.trim()
  if (!actor || !text) return text
  return text.replace(SIM_EMAIL_VALUE, (_match, prefix: string) => `${prefix}${actor}`)
}

/** PRD or curl text that will call a workflow, or that already names the billing header. */
export function textHasWorkflowApi(text: string): boolean {
  return /\/api\/(?:v2\/)?workflows\/[^/\s"'`]+\/execute\b/i.test(text) || /x-sim-email/i.test(text)
}

/**
 * Hides credentials in text the model will read: API keys, authorization values, and any `sk-…` token.
 * `X-Sim-Email` stays, already rewritten to the signed-in user, so the model knows which address the call uses.
 * Applied to the prompt, the PRD, and the notes before they leave the server.
 */
export function redactSecrets(text: string): string {
  return text
    .replace(/((?:x-api-key|authorization)\s*[:=]\s*)[^\s'"`,|]+/gi, '$1[REDACTED]')
    .replace(/\bsk-[A-Za-z0-9_-]{8,}/g, '[REDACTED_KEY]')
}
