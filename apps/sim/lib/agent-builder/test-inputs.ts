import { z } from 'zod'
import { type AgentSpec, type AgentSpecInput, CHAT_MESSAGE_KEY } from '@/lib/agent-builder/spec'

/** A workspace file a test example passes to a `files` input. */
const testFileReferenceSchema = z.object({
  fileId: z.string().min(1),
  name: z.string().min(1).max(255),
  mimeType: z.string().max(255),
})

export type TestFileReference = z.infer<typeof testFileReferenceSchema>

/** Largest file a test case may pass to the agent; it travels inline in the execute body. */
export const MAX_TEST_FILE_BYTES = 10 * 1024 * 1024
export const MAX_TEST_FILES = 5

const testFileListSchema = z.array(testFileReferenceSchema).min(1).max(MAX_TEST_FILES)

const PLACEHOLDER_HOSTS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'example',
  'invalid',
  'localhost',
  'test',
])
const LINK_WORDS = new Set(['url', 'urls', 'link', 'links', 'href', 'website'])
/** Words that mean the user is supplying the source, not a setting such as tone. */
const SOURCE_WORDS = new Set([
  'text',
  'article',
  'content',
  'passage',
  'document',
  'transcript',
  'material',
  'body',
  'copy',
  'source',
  'articles',
])
const PARAMETER_WORDS = new Set([
  'tone',
  'style',
  'language',
  'format',
  'length',
  'audience',
  'voice',
  'locale',
])

/** The kind of real value a test example needs for an input, or null when the run can make one up. */
export type RealValueKind = 'url' | 'files' | 'verbatim' | 'identifier'

/** The spec fields that decide whether a test can invent an input. */
export interface RealValueSpec {
  class: AgentSpec['class']
  goal: string
  successCriteria: string
  inputs: AgentSpecInput[]
}

function words(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

function mentionsTextOrLink(text: string): boolean {
  const tokens = words(text)
  for (let index = 0; index < tokens.length; index++) {
    const startIsSource = SOURCE_WORDS.has(tokens[index] ?? '')
    const startIsLink = LINK_WORDS.has(tokens[index] ?? '')
    if (!startIsSource && !startIsLink) continue
    const window = tokens.slice(index + 1, index + 13)
    const joinAt = window.findIndex((token) => token === 'or' || token === 'and')
    if (joinAt < 0) continue
    const other = startIsSource ? LINK_WORDS : SOURCE_WORDS
    if (window.slice(joinAt + 1).some((token) => other.has(token))) return true
  }
  return false
}

function mentionsPastedSource(text: string): boolean {
  const tokens = words(text)
  const pasted = tokens.includes('paste') || tokens.includes('pasted')
  if (!pasted) return false
  return tokens.some((token) => SOURCE_WORDS.has(token) || LINK_WORDS.has(token))
}

function mentionsSourceText(text: string): boolean {
  const tokens = words(text)
  return tokens.some(
    (token, index) =>
      token === 'text' &&
      (tokens[index - 1] === 'full' ||
        tokens[index - 1] === 'raw' ||
        tokens[index - 1] === 'article' ||
        tokens[index - 1] === 'source')
  )
}

function ownText(input: AgentSpecInput): string {
  return `${input.key} ${input.label} ${input.description ?? ''}`
}

function parameterLike(input: AgentSpecInput): boolean {
  return words(`${input.key} ${input.label}`).some((word) => PARAMETER_WORDS.has(word))
}

function linkNamed(input: AgentSpecInput): boolean {
  return words(`${input.key} ${input.label}`).some((word) => LINK_WORDS.has(word))
}

/**
 * The goal says the user brings text or a link, and this input is the one that holds it.
 * A field that is only a link stays a link when another input can hold the text.
 */
function goalSelectsVerbatim(spec: RealValueSpec, input: AgentSpecInput): boolean {
  if (input.key === CHAT_MESSAGE_KEY || spec.class === 'chat') return false
  if (!input.required || parameterLike(input)) return false
  if (!mentionsTextOrLink(`${spec.goal} ${spec.successCriteria}`)) return false
  const candidates = spec.inputs.filter(
    (other) =>
      other.type === 'string' &&
      other.required &&
      other.key !== CHAT_MESSAGE_KEY &&
      !parameterLike(other)
  )
  if (candidates.length === 1) return candidates[0]?.key === input.key
  if (linkNamed(input) || input.format === 'url') return false
  return words(ownText(input)).some((word) => SOURCE_WORDS.has(word))
}

/**
 * Inputs saved before `format` existed still ask for a real value when their name or description
 * says the user supplies a link, or text or a link. A made-up sample of either is what the
 * deployed API rejects.
 */
export function realValueKind(input: AgentSpecInput, spec?: RealValueSpec): RealValueKind | null {
  if (input.type === 'files') return 'files'
  if (input.type === 'url') return 'url'
  if (input.type !== 'string') return null
  const described = ownText(input)
  if (
    input.format === 'verbatim' ||
    mentionsTextOrLink(described) ||
    mentionsPastedSource(described) ||
    mentionsSourceText(described)
  ) {
    return 'verbatim'
  }
  if (spec && goalSelectsVerbatim(spec, input)) return 'verbatim'
  if (input.format === 'url' || linkNamed(input)) return 'url'
  if (words(input.description ?? '').some((word) => LINK_WORDS.has(word))) return 'url'
  if (input.format === 'identifier') return 'identifier'
  return null
}

/** Inputs of the spec that a test run cannot fill with a made-up value. */
export function realValueInputs(
  spec: RealValueSpec
): Array<AgentSpecInput & { kind: RealValueKind }> {
  return spec.inputs.flatMap((input) => {
    const kind = realValueKind(input, spec)
    return kind ? [{ ...input, kind }] : []
  })
}

/** Verbatim inputs. A saved test case lists these so the next run keeps what the user gave. */
export function verbatimInputKeys(spec: RealValueSpec): string[] {
  return realValueInputs(spec)
    .filter((field) => field.kind === 'verbatim')
    .map((field) => field.key)
}

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === 'string') return value.trim().length === 0
  if (Array.isArray(value)) return value.length === 0
  return false
}

/** A link a test may request: http(s), with a host that is not a documentation placeholder. */
export function isUsableTestLink(value: unknown): value is string {
  if (typeof value !== 'string') return false
  let parsed: URL
  try {
    parsed = new URL(value.trim())
  } catch {
    return false
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
  const host = parsed.hostname.toLowerCase()
  if (PLACEHOLDER_HOSTS.has(host)) return false
  for (const placeholder of PLACEHOLDER_HOSTS) {
    if (host.endsWith(`.${placeholder}`)) return false
  }
  return true
}

export function readTestFileReferences(value: unknown): TestFileReference[] | null {
  const parsed = testFileListSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

function looksLikeLink(value: string): boolean {
  return /^https?:\/\//i.test(value.trim())
}

/**
 * The example input a run actually sends. Verbatim text the model wrote is cleared until the
 * user saves the case, so a sample article is not posted to the API.
 */
export function inputForTestRun(
  spec: RealValueSpec,
  example: { input: Record<string, unknown>; confirmedInputs?: string[] }
): Record<string, unknown> {
  const confirmed = new Set(example.confirmedInputs ?? [])
  let input = example.input
  for (const field of realValueInputs(spec)) {
    if ((field.kind !== 'verbatim' && field.kind !== 'identifier') || confirmed.has(field.key))
      continue
    if (!(field.key in input)) continue
    if (input === example.input) input = { ...example.input }
    input[field.key] = null
  }
  if (spec.class === 'records' && 'cursor' in input) {
    if (input === example.input) input = { ...example.input }
    input.cursor = ''
  }
  return input
}

/**
 * Inputs of one example that still need a real value from the user. An optional input left
 * empty is not missing: the run leaves it out. Pasted text counts; a string that only looks
 * like a link still has to be a real one.
 */
export function missingRealValues(spec: RealValueSpec, input: Record<string, unknown>): string[] {
  return realValueInputs(spec).flatMap((field) => {
    const value = input[field.key]
    if (field.kind === 'verbatim') {
      if (typeof value !== 'string' || value.trim().length === 0) {
        return field.required ? [field.key] : []
      }
      return looksLikeLink(value) && !isUsableTestLink(value) ? [field.key] : []
    }
    if (isEmpty(value)) return field.required ? [field.key] : []
    if (field.kind === 'files') return readTestFileReferences(value) ? [] : [field.key]
    if (field.kind === 'identifier') {
      return typeof value === 'string' && value.trim().length > 0 ? [] : [field.key]
    }
    return isUsableTestLink(value) ? [] : [field.key]
  })
}

const RESERVED_FIELD_TOKENS = new Set(['input', 'conversation', 'conversationid', 'files'])

/**
 * Start fields a test must not invent. An agent that takes an article link or the article text
 * is the case this catches: a made-up sample is what the workflow rejects, or it grades the
 * wrong page.
 */
export function sourceFieldKeys(fieldNames: string[], goals: string): string[] {
  const goalWantsEither = mentionsTextOrLink(goals)
  return fieldNames.filter((name) => {
    const tokens = words(name)
    if (tokens.length === 0 || tokens.every((token) => RESERVED_FIELD_TOKENS.has(token))) {
      return false
    }
    if (tokens.includes('website') || tokens.includes('company')) return false
    const link = tokens.some((token) => LINK_WORDS.has(token))
    const source = tokens.some(
      (token) => token === 'article' || token === 'text' || token === 'content' || token === 'body'
    )
    if (link || source) return true
    return goalWantsEither && tokens.some((token) => SOURCE_WORDS.has(token))
  })
}

/**
 * A text-or-link pair needs exactly one real value. A link still has to be one the agent can open.
 */
export function sourceEntryError(
  fields: Record<string, unknown>,
  sources: string[]
): { field: string; message: string } | null {
  if (sources.length === 0) return null
  const filled = sources.filter((key) => {
    const value = fields[key]
    return typeof value === 'string' && value.trim().length > 0
  })
  const linkKeys = sources.filter((key) => words(key).some((token) => LINK_WORDS.has(token)))
  const pair = linkKeys.length > 0 && linkKeys.length < sources.length
  if (pair && filled.length === 0) {
    return { field: sources[0] ?? '', message: 'Paste the article text or a link.' }
  }
  if (pair && filled.length > 1) {
    return {
      field: filled[1] ?? filled[0] ?? '',
      message: 'Paste the article text or a link, not both.',
    }
  }
  if (!pair && filled.length === 0) {
    return { field: sources[0] ?? '', message: 'Paste the article text or a link.' }
  }
  for (const key of linkKeys) {
    const value = fields[key]
    if (typeof value === 'string' && value.trim().length > 0 && !isUsableTestLink(value)) {
      return {
        field: key,
        message: 'Paste a real link. A placeholder like example.com will not run.',
      }
    }
  }
  return null
}

/** Link values of one example, keyed by input, that the run will request. */
export function exampleLinks(
  spec: RealValueSpec,
  input: Record<string, unknown>
): Map<string, string> {
  const links = new Map<string, string>()
  for (const field of realValueInputs(spec)) {
    const value = input[field.key]
    if ((field.kind === 'url' || field.kind === 'verbatim') && isUsableTestLink(value)) {
      links.set(field.key, value.trim())
    }
  }
  return links
}

/** Human-needed source keys that form a text-or-link pair, such as article_url and article_text. */
export function sourcePairKeys(spec: RealValueSpec): string[] {
  const human = realValueInputs(spec)
  const named = sourceFieldKeys(
    human.map((field) => field.key),
    `${spec.goal} ${spec.successCriteria}`
  )
  const pair = named.filter((key) => human.some((field) => field.key === key))
  const hasLink = pair.some((key) => words(key).some((token) => LINK_WORDS.has(token)))
  const hasText = pair.some((key) => !words(key).some((token) => LINK_WORDS.has(token)))
  return hasLink && hasText ? pair : []
}

/**
 * Why one example cannot run yet: a missing real link, pasted text, or file, a placeholder
 * link, or both sides of a text-or-link pair.
 */
export function exampleRealValueIssues(
  spec: RealValueSpec,
  input: Record<string, unknown>
): string[] {
  const issues: string[] = []
  const pair = sourcePairKeys(spec)
  const pairError = pair.length > 0 ? sourceEntryError(input, pair) : null
  if (pairError) issues.push(pairError.message)
  for (const key of missingRealValues(spec, input)) {
    if (pair.includes(key)) continue
    issues.push(`${key} needs a real value from you`)
  }
  return issues
}

/**
 * Leaves the unused side of a text-or-link pair empty, so a saved example never sends both.
 */
export function normalizeExampleInput(
  spec: RealValueSpec,
  input: Record<string, unknown>
): Record<string, unknown> {
  const next = { ...input }
  const pair = sourcePairKeys(spec)
  if (pair.length === 0) return next
  const filled = pair.filter((key) => {
    const value = next[key]
    return typeof value === 'string' && value.trim().length > 0
  })
  if (filled.length !== 1) return next
  for (const key of pair) {
    if (!filled.includes(key)) next[key] = null
  }
  return next
}

/**
 * Start-field values for a deploy sample: the example's real inputs, with unused exclusive
 * fields and empty human-needed fields left out so placeholders such as "article text" are
 * never sent beside a real link.
 */
export function deployInputFromExample(
  spec: RealValueSpec,
  placeholder: Record<string, unknown>,
  example: Record<string, unknown>
): Record<string, unknown> {
  const merged = { ...placeholder, ...example }
  for (const field of realValueInputs(spec)) {
    const value = example[field.key]
    if (value === null || value === undefined || value === '') delete merged[field.key]
  }
  for (const key of sourcePairKeys(spec)) {
    const value = example[key]
    if (value === null || value === undefined || value === '') delete merged[key]
  }
  return merged
}

/** Keys the user filled with a real link, pasted text, or file. */
export function confirmedRealValueKeys(
  spec: RealValueSpec,
  input: Record<string, unknown>
): string[] {
  return realValueInputs(spec).flatMap((field) => {
    const value = input[field.key]
    if (field.kind === 'files') return readTestFileReferences(value) ? [field.key] : []
    if (typeof value !== 'string' || value.trim().length === 0) return []
    if (field.kind === 'url' || looksLikeLink(value)) {
      return isUsableTestLink(value) ? [field.key] : []
    }
    return [field.key]
  })
}

/**
 * Copies a confirmed source from an earlier example onto a generated case, so Test does not
 * stop for a value the user already gave.
 */
export function reuseConfirmedSources(
  spec: RealValueSpec,
  input: Record<string, unknown>,
  donors: Array<{ input: Record<string, unknown>; confirmedInputs?: string[] }>
): { input: Record<string, unknown>; confirmedInputs?: string[] } {
  if (exampleRealValueIssues(spec, input).length === 0) {
    const confirmed = confirmedRealValueKeys(spec, input)
    return confirmed.length > 0 ? { input, confirmedInputs: confirmed } : { input }
  }
  const donor = donors.find(
    (example) => exampleRealValueIssues(spec, inputForTestRun(spec, example)).length === 0
  )
  if (!donor) return { input }
  const next = { ...input }
  for (const field of realValueInputs(spec)) {
    if (donor.input[field.key] !== undefined) next[field.key] = donor.input[field.key]
  }
  const confirmed = confirmedRealValueKeys(spec, next)
  return confirmed.length > 0 ? { input: next, confirmedInputs: confirmed } : { input: next }
}
