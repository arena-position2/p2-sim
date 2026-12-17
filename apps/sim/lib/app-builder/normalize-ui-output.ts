/**
 * Safety-net reshape of execute terminal output for JSON Render state.
 * Aligns stored state with the binding contract: Response `{ data }` bodies and
 * legacy Agent `content` JSON strings become flat bindable objects.
 */

const AGENT_METADATA_KEYS = new Set([
  'model',
  'tokens',
  'toolCalls',
  'providerTiming',
  'cost',
  'content',
  'answers',
  '_responseFormatWarning',
])

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function tryParseJsonString(value: string): unknown | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const unfenced = trimmed.startsWith('```')
    ? trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
    : trimmed
  if (!(unfenced.startsWith('{') || unfenced.startsWith('['))) return null
  try {
    return JSON.parse(unfenced) as unknown
  } catch {
    return null
  }
}

function unwrapResponseDataEnvelope(output: Record<string, unknown>): unknown {
  if (!('data' in output)) return output
  const data = output.data
  if (data === null || data === undefined) return output
  if (!isPlainObject(data) && !Array.isArray(data)) return output

  const keys = Object.keys(output)
  const onlyEnvelope = keys.every((key) => key === 'data' || key === 'status' || key === 'headers')
  if (!onlyEnvelope) return output

  return data
}

function liftAgentContentJson(output: Record<string, unknown>): Record<string, unknown> {
  const content = output.content
  if (typeof content !== 'string') return output

  const parsed = tryParseJsonString(content)
  if (parsed === null) return output

  if (Array.isArray(parsed)) {
    return { ...output, content: parsed }
  }

  if (!isPlainObject(parsed)) return output

  const lifted: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(output)) {
    if (key === 'content') continue
    lifted[key] = value
  }
  for (const [key, value] of Object.entries(parsed)) {
    if (AGENT_METADATA_KEYS.has(key) && key !== 'content') continue
    lifted[key] = value
  }
  if ('content' in parsed) lifted.content = parsed.content
  return lifted
}

/**
 * Normalize terminal output so `/data/result/<field>` matches the binding contract.
 * - Response handler envelope → store `data`
 * - Agent JSON-in-`content` → lift keys onto the object
 */
export function normalizeUiOutput(output: unknown): unknown {
  if (!isPlainObject(output)) return output

  const afterEnvelope = unwrapResponseDataEnvelope(output)
  if (!isPlainObject(afterEnvelope)) return afterEnvelope

  return liftAgentContentJson(afterEnvelope)
}
