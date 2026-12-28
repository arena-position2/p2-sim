import { compareStrings } from '@sim/utils/string'
import { asRecord, parseWorkflowCurls } from '@/lib/app-builder/curl'

const MAX_SELECTED_OUTPUTS = 50
const ITERATION_SUFFIX = /\s*\(iteration\s+\d+\)\s*$/i
/** Enrich disambiguates duplicate block runs as `Name (2)`; those are not execute selectors. */
const DUPLICATE_RUN_SUFFIX = /\s*\(([2-9]|\d{2,})\)\s*$/
const SKIP_BLOCK_NAMES = new Set(['start', 'starter', 'input', 'webhook', 'schedule', 'chat'])

const AGENT_TEXT_KEYS = new Set([
  'content',
  'model',
  'tokens',
  'toolCalls',
  'cost',
  'providerTiming',
])

export type TerminalKindHint = 'agent-text' | 'response-structured' | 'unknown'

export type ResponseMappingBlock = {
  name: string
  keys: string[]
}

export type UiResponseMapping = {
  outputKeys: string[]
  blocks: ResponseMappingBlock[]
  selectedOutputs: string[]
  terminalKind: TerminalKindHint
}

function topLevelKeys(value: unknown): string[] {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) return ['(array)']
  if (typeof value !== 'object') return [`(${typeof value})`]
  return Object.keys(value as Record<string, unknown>).sort((a, b) => compareStrings(a, b))
}

function detectTerminalKind(output: unknown): TerminalKindHint {
  if (!output || typeof output !== 'object' || Array.isArray(output)) return 'unknown'
  const keys = Object.keys(output as Record<string, unknown>)
  const hasContent = keys.includes('content')
  const nonMeta = keys.filter((key) => !AGENT_TEXT_KEYS.has(key))
  if (
    hasContent &&
    typeof (output as Record<string, unknown>).content === 'string' &&
    nonMeta.length === 0
  ) {
    return 'agent-text'
  }
  if (nonMeta.length > 0 || (hasContent && nonMeta.length > 0)) {
    return 'response-structured'
  }
  if (hasContent) return 'agent-text'
  return keys.length > 0 ? 'response-structured' : 'unknown'
}

/**
 * Block display names from enrich may include "(iteration N)" or duplicate-run
 * suffixes like "(2)"; strip those so selectedOutputs stay valid name selectors.
 */
export function blockSelectorName(label: string): string {
  return label.replace(ITERATION_SUFFIX, '').replace(DUPLICATE_RUN_SUFFIX, '').trim()
}

function parseSample(responseText: string): {
  output: unknown
  blockOutputs: Record<string, unknown>
} | null {
  const trimmed = responseText.trim()
  if (!trimmed) return null
  try {
    const parsed: unknown = JSON.parse(trimmed)
    const record = asRecord(parsed)
    const blockOutputs = asRecord(record.blockOutputs)
    return {
      output: record.output !== undefined ? record.output : parsed,
      blockOutputs,
    }
  } catch {
    return null
  }
}

/**
 * Builds the UI response contract from an enriched execute sample.
 * `selectedOutputs` are block-name selectors (whole-block) for the live curl.
 */
export function buildUiResponseMapping(responseText: string): UiResponseMapping | null {
  const sample = parseSample(responseText)
  if (!sample) return null

  const blocks: ResponseMappingBlock[] = []
  const selectedOutputs: string[] = []
  const seen = new Set<string>()

  for (const [label, value] of Object.entries(sample.blockOutputs)) {
    const name = blockSelectorName(label)
    if (!name || seen.has(name)) continue
    if (SKIP_BLOCK_NAMES.has(name.toLowerCase())) continue
    seen.add(name)
    selectedOutputs.push(name)
    blocks.push({ name, keys: topLevelKeys(value) })
    if (selectedOutputs.length >= MAX_SELECTED_OUTPUTS) break
  }

  return {
    outputKeys: topLevelKeys(sample.output),
    blocks,
    selectedOutputs,
    terminalKind: detectTerminalKind(sample.output),
  }
}

/** Markdown the app-builder model reads so bindings match live execute responses. */
export function formatResponseMappingMarkdown(responseText: string): string | null {
  const mapping = buildUiResponseMapping(responseText)
  if (!mapping) return null

  const terminalHint =
    mapping.terminalKind === 'agent-text'
      ? 'Terminal kind: Agent (text). Bind chat/prose to `content`. Do not invent card list paths (rows/items/briefs) unless those keys exist on output.'
      : mapping.terminalKind === 'response-structured'
        ? 'Terminal kind: Response (structured). Bind object fields and list keys from the sample under the runEndpoint target. Do not bind model/tokens/toolCalls as card lists.'
        : 'Terminal kind: unknown — bind only keys present on terminal output.'

  const lines = [
    '# Response mapping (for UI)',
    '',
    'After `runEndpoint`, the value stored at `target` (and `/run/output`) is the API `output`.',
    'When the request includes `selectedOutputs`, the response also has `blockOutputs` keyed by those selector strings.',
    'The runtime merges `blockOutputs` into the stored value when both are objects — bind either terminal `output` fields or block keys from this mapping.',
    'Prefer terminal `output` for the primary UI when it already has the fields you need.',
    'Use a `blockOutputs` block only when the UI needs fields that are not on `output`.',
    'Do not bind to run metadata (`success`, `runId`, `status`, `logs`, `traceSpans`, `error`).',
    terminalHint,
    '',
    `Terminal output keys: ${mapping.outputKeys.length > 0 ? mapping.outputKeys.join(', ') : '(none / non-object)'}`,
  ]

  if (mapping.blocks.length > 0) {
    lines.push('', 'Block outputs (request with selectedOutputs):')
    for (const block of mapping.blocks) {
      const fields = block.keys.length > 0 ? block.keys.join(', ') : '(empty / non-object)'
      lines.push(`- ${block.name}: ${fields}`)
    }
    lines.push('', `selectedOutputs: ${JSON.stringify(mapping.selectedOutputs)}`)
  } else {
    lines.push('', 'No blockOutputs in the sample — bind only to terminal output.')
  }

  return lines.join('\n')
}

export function withSelectedOutputs(
  payload: Record<string, unknown>,
  selectedOutputs: string[]
): Record<string, unknown> {
  if (selectedOutputs.length === 0) return payload
  return { ...payload, selectedOutputs }
}

/** Reads `selectedOutputs` from a stored Agent Builder execute curl body. */
export function selectedOutputsFromCurlCommand(curlCommand: string): string[] {
  const trimmed = curlCommand.trim()
  if (!trimmed) return []
  const parsed = parseWorkflowCurls(trimmed)
  if (!parsed.ok || parsed.endpoints.length === 0) return []
  const body = asRecord(parsed.endpoints[0]?.body)
  if (!Array.isArray(body.selectedOutputs)) return []
  return body.selectedOutputs
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, MAX_SELECTED_OUTPUTS)
}

export function responseHasBlockOutputs(responseText: string): boolean {
  const sample = parseSample(responseText)
  return Boolean(sample && Object.keys(sample.blockOutputs).length > 0)
}

/** Rebuilds the Agent Builder execute curl so live calls match the documented sample. */
export function buildWorkflowExecuteCurl(params: {
  executeUrl: string
  apiKey: string
  userEmail?: string
  payload: Record<string, unknown>
  extraHeaders?: Record<string, string>
}): string {
  const { executeUrl, apiKey, userEmail, payload, extraHeaders } = params
  return [
    `curl -X POST "${executeUrl}" \\`,
    `  -H "X-API-Key: ${apiKey}" \\`,
    ...(userEmail ? [`  -H "X-Sim-Email: ${userEmail}" \\`] : []),
    ...Object.entries(extraHeaders ?? {}).map(
      ([name, value]) => `  -H "${name}: ${value}" \\`
    ),
    '  -H "Content-Type: application/json" \\',
    `  -d '${JSON.stringify(payload).replaceAll("'", `'\\''`)}'`,
  ].join('\n')
}
