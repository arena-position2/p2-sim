import { z } from 'zod'
import type { AgentSpec, AgentSpecInput } from '@/lib/agent-builder/spec'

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

/** The kind of real value a test example needs for an input, or null when the run can make one up. */
export type RealValueKind = 'url' | 'files'

function words(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/**
 * Inputs saved before `format` existed count as links when their key or label names one, so an
 * article-link agent built earlier still asks for a real link.
 */
export function realValueKind(input: AgentSpecInput): RealValueKind | null {
  if (input.type === 'files') return 'files'
  if (input.type !== 'string') return null
  if (input.format === 'url') return 'url'
  const named = [...words(input.key), ...words(input.label)]
  return named.some((word) => LINK_WORDS.has(word)) ? 'url' : null
}

/** Inputs of the spec that a test run cannot fill with a made-up value. */
export function realValueInputs(spec: AgentSpec): Array<AgentSpecInput & { kind: RealValueKind }> {
  return spec.inputs.flatMap((input) => {
    const kind = realValueKind(input)
    return kind ? [{ ...input, kind }] : []
  })
}

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === 'string') return value.trim().length === 0
  if (Array.isArray(value)) return value.length === 0
  return false
}

/** A link a test may request: http(s), with a host that is not a documentation placeholder. */
function isUsableTestLink(value: unknown): value is string {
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

/**
 * Inputs of one example that still need a real value from the user. An optional input left
 * empty is not missing: the run leaves it out.
 */
export function missingRealValues(spec: AgentSpec, input: Record<string, unknown>): string[] {
  return realValueInputs(spec).flatMap((field) => {
    const value = input[field.key]
    if (isEmpty(value)) return field.required ? [field.key] : []
    if (field.kind === 'files') return readTestFileReferences(value) ? [] : [field.key]
    return isUsableTestLink(value) ? [] : [field.key]
  })
}

/** Link values of one example, keyed by input, that the run will request. */
export function exampleLinks(spec: AgentSpec, input: Record<string, unknown>): Map<string, string> {
  const links = new Map<string, string>()
  for (const field of realValueInputs(spec)) {
    const value = input[field.key]
    if (field.kind === 'url' && isUsableTestLink(value)) links.set(field.key, value.trim())
  }
  return links
}
