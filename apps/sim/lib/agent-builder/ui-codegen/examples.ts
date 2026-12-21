import { asRecord, unwrapResponseEnvelope } from '@/lib/app-builder/curl'

export interface RecordedRun {
  title: string
  inputPayload: string
  outputBody: string
}

const MAX_EXAMPLES = 15
const MAX_ARRAY_ITEMS = 2
const MAX_STRING_CHARS = 240
const MAX_EXAMPLE_CHARS = 2_000

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function isResponseEnvelope(value: unknown): boolean {
  return value !== undefined && unwrapResponseEnvelope(value) !== value
}

function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (Array.isArray(value)) return value.length === 0
  return typeof value === 'object' && Object.keys(value as Record<string, unknown>).length === 0
}

/**
 * What the app's `callEndpoint` receives for one recorded run. Test-case bodies are shaped
 * `{ output, blockOutputs, blocks }` and a streamed run with block selections leaves `output` empty,
 * so the terminal Response block's body is read from `blockOutputs` instead.
 */
function appOutputOf(outputBody: string): unknown {
  const body = parseJson(outputBody)
  const record = asRecord(body)
  const responseBodies = Object.values(asRecord(record.blockOutputs)).filter(isResponseEnvelope)
  const lastResponse = responseBodies.at(-1)
  if (lastResponse !== undefined) return unwrapResponseEnvelope(lastResponse)
  if ('output' in record && !isEmpty(record.output)) return unwrapResponseEnvelope(record.output)
  if ('blockOutputs' in record || 'output' in record) return undefined
  return body
}

function shrink(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.length > MAX_STRING_CHARS ? `${value.slice(0, MAX_STRING_CHARS)}…` : value
  }
  if (Array.isArray(value)) return value.slice(0, MAX_ARRAY_ITEMS).map(shrink)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shrink(item)]))
  }
  return value
}

function exampleJson(value: unknown): string {
  const text = JSON.stringify(shrink(value), null, 2)
  return text.length > MAX_EXAMPLE_CHARS ? `${text.slice(0, MAX_EXAMPLE_CHARS)}\n…` : text
}

/** TASK.md section with the real `output` value per recorded run, or '' when none is readable. */
export function responseExamplesMarkdown(runs: RecordedRun[]): string {
  const sections: string[] = []
  let examples = 0
  for (const run of runs) {
    if (examples >= MAX_EXAMPLES) break
    const output = appOutputOf(run.outputBody)
    if (output === undefined) continue
    examples += 1
    const input = asRecord(asRecord(parseJson(run.inputPayload)).input)
    sections.push(
      `### ${run.title}`,
      '',
      `Input: \`${JSON.stringify(shrink(input))}\``,
      '',
      'output:',
      '',
      '```json',
      exampleJson(output),
      '```',
      ''
    )
  }
  return sections.join('\n').trim()
}
