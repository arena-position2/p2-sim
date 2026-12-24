import {
  buildBindingContract,
  buildBindingContractFromSamples,
  type BindingContract,
} from '@/lib/app-builder/binding-contract'
import { asRecord } from '@/lib/app-builder/curl'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'

type TestCaseSample = {
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
}

type SelectedTestCases = {
  selected: TestCaseSample[]
  skipped: Array<{ title: string; reason: string }>
  samples: string[]
}

const WEAK_TITLE = /\b(invalid|empty|error|edge|fail|missing)\b/i
const OPERATION_KEYS = ['action', 'operation', 'op', 'intent']

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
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

function outputRoot(outputBody: string): unknown | null {
  const parsed = parseJson(outputBody)
  if (parsed === null) return null
  const record = asRecord(parsed)
  if (record.success === false) return null
  const raw = record.output !== undefined ? record.output : parsed
  return normalizeUiOutput(raw)
}

function isSuccessfulCase(sample: TestCaseSample): boolean {
  if (sample.statusCode < 200 || sample.statusCode >= 300) return false
  return outputRoot(sample.outputBody) !== null
}

function inputRecord(payload: string): Record<string, unknown> {
  const parsed = parseJson(payload)
  const record = asRecord(parsed)
  if (record.input !== undefined && isRecord(record.input)) return record.input
  return record
}

function operationKey(sample: TestCaseSample): string {
  const input = inputRecord(sample.inputPayload)
  for (const key of OPERATION_KEYS) {
    const value = input[key]
    if (typeof value === 'string' && value.trim()) return value.trim().toLowerCase()
  }
  return ''
}

/** Field keys only, so an empty list and a filled list of the same API stay in one group. */
function shapeSignature(sample: TestCaseSample): string {
  const contract = buildBindingContract(sample.outputBody)
  if (!contract) return 'unreadable'
  return contract.fields
    .map((field) => field.key)
    .sort()
    .join(',')
}

function groupKey(sample: TestCaseSample): string {
  return `${operationKey(sample)}|${shapeSignature(sample)}`
}

function caseScore(sample: TestCaseSample): number {
  const contract = buildBindingContract(sample.outputBody)
  if (!contract) return 0
  const itemKeys = contract.lists.reduce((total, list) => total + list.itemKeys.length, 0)
  const weak = WEAK_TITLE.test(`${sample.title} ${sample.description}`) ? 0 : 20
  return contract.lists.length * 100 + itemKeys * 10 + contract.fields.length + weak
}

function readCase(value: unknown): TestCaseSample | null {
  if (!isRecord(value)) return null
  const outputBody = typeof value.outputBody === 'string' ? value.outputBody : ''
  if (!outputBody.trim()) return null
  return {
    title: typeof value.title === 'string' && value.title.trim() ? value.title.trim() : 'Test case',
    description: typeof value.description === 'string' ? value.description : '',
    inputPayload: typeof value.inputPayload === 'string' ? value.inputPayload : '',
    statusCode: typeof value.statusCode === 'number' ? value.statusCode : 0,
    outputBody,
  }
}

/** Reads structured test cases from a generate request. */
function readTestCases(value: unknown): TestCaseSample[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const sample = readCase(item)
    return sample ? [sample] : []
  })
}

/** Pulls the saved test-case document out of the PRD text when the request omitted the array. */
function extractTestCasesFromText(prdText: string): TestCaseSample[] {
  const cases: TestCaseSample[] = []
  const blocks = prdText.split(/## Test Case \d+:\s*/i).slice(1)
  for (const block of blocks) {
    const title = block.split('\n')[0]?.trim() || 'Test case'
    const statusMatch = /HTTP Status:\*\*\s*`?(\d+)/i.exec(block) ?? /HTTP (\d+)/i.exec(block)
    const inputMatch = /### Input\s*```json\n([\s\S]*?)```/i.exec(block)
    const outputMatch = /### API response[^\n]*\n```json\n([\s\S]*?)```/i.exec(block)
    if (!outputMatch?.[1]?.trim()) continue
    cases.push({
      title,
      description: '',
      inputPayload: inputMatch?.[1]?.trim() ?? '',
      statusCode: statusMatch ? Number(statusMatch[1]) : 200,
      outputBody: outputMatch[1].trim(),
    })
  }
  return cases
}

/** Structured cases from the request, or the test-case document already in the PRD text. */
export function collectUiTestCases(params: {
  testCases?: unknown
  prdText?: string
}): TestCaseSample[] {
  const fromRequest = readTestCases(params.testCases)
  if (fromRequest.length > 0) return fromRequest
  return extractTestCasesFromText(params.prdText ?? '')
}

/**
 * Picks one representative per distinct successful use case. Failed cases, empty results, and
 * weaker duplicates of the same operation or shape are left out.
 */
function selectTestCasesForUi(cases: TestCaseSample[]): SelectedTestCases {
  const skipped: SelectedTestCases['skipped'] = []
  const usable: TestCaseSample[] = []
  for (const sample of cases) {
    if (!isSuccessfulCase(sample)) {
      skipped.push({
        title: sample.title,
        reason: 'failed or returned no bindable result',
      })
      continue
    }
    const contract = buildBindingContract(sample.outputBody)
    if (!contract || (contract.fields.length === 0 && contract.lists.length === 0)) {
      skipped.push({ title: sample.title, reason: 'no bindable fields' })
      continue
    }
    usable.push(sample)
  }

  const groups = new Map<string, TestCaseSample[]>()
  for (const sample of usable) {
    const key = groupKey(sample)
    const group = groups.get(key) ?? []
    group.push(sample)
    groups.set(key, group)
  }

  const selected: TestCaseSample[] = []
  for (const group of groups.values()) {
    const ranked = [...group].sort((left, right) => caseScore(right) - caseScore(left))
    const best = ranked[0]
    if (!best) continue
    selected.push(best)
    const operation = operationKey(best)
    for (const extra of ranked.slice(1)) {
      skipped.push({
        title: extra.title,
        reason: operation
          ? `same operation as "${best.title}"`
          : `same response shape as "${best.title}"`,
      })
    }
  }

  return {
    selected,
    skipped,
    samples: selected.map((sample) => sample.outputBody),
  }
}

/** Binding contract from the picked test cases, or from one fallback sample. */
export function bindingContractFromTestCases(
  cases: TestCaseSample[],
  fallbackSample?: string
): { contract: BindingContract | null; selection: SelectedTestCases } {
  const selection = selectTestCasesForUi(cases)
  if (selection.samples.length > 0) {
    return {
      contract: buildBindingContractFromSamples(selection.samples),
      selection,
    }
  }
  return {
    contract: fallbackSample ? buildBindingContract(fallbackSample) : null,
    selection,
  }
}

function fieldType(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'string') return 'string'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  return 'object'
}

/** Input keys used by the picked cases, so the form covers those operations. */
export function inputFieldsFromTestCases(
  cases: TestCaseSample[]
): Array<{ key: string; type: string }> {
  const fields: Array<{ key: string; type: string }> = []
  for (const sample of cases) {
    for (const [key, value] of Object.entries(inputRecord(sample.inputPayload))) {
      if (!key.trim() || fields.some((field) => field.key === key)) continue
      fields.push({ key, type: fieldType(value) })
    }
  }
  return fields
}

/** Curl keys first, then any extra key a picked case actually sent. */
export function mergeInputFields(
  curlFields: Array<{ key: string; type: string }>,
  caseFields: Array<{ key: string; type: string }>
): Array<{ key: string; type: string }> {
  const fields = curlFields.filter((field) => field.key.trim().length > 0)
  for (const field of caseFields) {
    if (!field.key.trim() || fields.some((item) => item.key === field.key)) continue
    fields.push(field)
  }
  return fields
}

/** Prompt block naming the cases the UI must handle, and the ones it should ignore. */
export function formatTestCaseInstruction(selection: SelectedTestCases): string {
  if (selection.selected.length === 0 && selection.skipped.length === 0) return ''
  const lines = [
    '# Test cases (REQUIRED)',
    '',
    'Build the UI from the picked cases below. Each picked case is a use case the app must handle.',
    'Do not bind paths that appear only in a skipped case.',
    '',
    'Picked cases:',
  ]
  for (const sample of selection.selected) {
    const inputKeys = Object.keys(inputRecord(sample.inputPayload))
    const contract = buildBindingContract(sample.outputBody)
    const outputKeys = [
      ...(contract?.lists.map((list) => list.key) ?? []),
      ...(contract?.fields.map((field) => field.key) ?? []),
    ]
    lines.push(
      `- ${sample.title}: input ${inputKeys.join(', ') || '(none)'}; output ${[...new Set(outputKeys)].join(', ') || '(none)'}`
    )
  }
  if (selection.skipped.length > 0) {
    lines.push('', 'Skipped cases:')
    for (const sample of selection.skipped) {
      lines.push(`- ${sample.title}: ${sample.reason}`)
    }
  }
  return lines.join('\n')
}
