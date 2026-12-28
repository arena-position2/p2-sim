import {
  type BindingContract,
  buildBindingContract,
  buildBindingContractFromSamples,
} from '@/lib/app-builder/binding-contract'
import { asRecord } from '@/lib/app-builder/curl'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'

type TestCaseSample = {
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
  workflowId?: string
}

type SelectedTestCases = {
  selected: TestCaseSample[]
  skipped: Array<{ title: string; reason: string }>
  samples: string[]
}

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
    ...(typeof value.workflowId === 'string' && value.workflowId.trim()
      ? { workflowId: value.workflowId.trim() }
      : {}),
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
    const workflowMatch = /Workflow ID:\*\*\s*`([^`]+)`/i.exec(block)
    if (!outputMatch?.[1]?.trim()) continue
    cases.push({
      title,
      description: '',
      inputPayload: inputMatch?.[1]?.trim() ?? '',
      statusCode: statusMatch ? Number(statusMatch[1]) : 200,
      outputBody: outputMatch[1].trim(),
      ...(workflowMatch?.[1] ? { workflowId: workflowMatch[1] } : {}),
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
 * Successful cases with bindable output feed the UI contract. Failed cases stay in the
 * document so the page can show those failures, and they do not change bind paths.
 */
function selectTestCasesForUi(cases: TestCaseSample[]): SelectedTestCases {
  const skipped: SelectedTestCases['skipped'] = []
  const selected: TestCaseSample[] = []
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
    selected.push(sample)
  }

  return {
    selected,
    skipped,
    samples: selected.map((sample) => sample.outputBody),
  }
}

/** Binding contract from every successful saved case, or from one fallback sample. */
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

/** Input keys used by the saved cases, so the form covers those operations. */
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

/** Curl keys first, then any extra key a saved case actually sent. */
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

/** Prompt block naming every saved case the UI must handle. */
export function formatTestCaseInstruction(selection: SelectedTestCases): string {
  if (selection.selected.length === 0 && selection.skipped.length === 0) return ''
  const lines = [
    '# Test cases (REQUIRED)',
    '',
    'Build the UI from every case in the saved test-case document. Each case is a use case the app must handle.',
    'Happy-path cases must show the result. Failed or invalid cases must show the failure on the page.',
    'Bind paths from the successful cases only.',
    '',
    'Cases:',
  ]
  for (const sample of selection.selected) {
    const inputKeys = Object.keys(inputRecord(sample.inputPayload))
    const contract = buildBindingContract(sample.outputBody)
    const outputKeys = [
      ...(contract?.lists.map((list) => list.key) ?? []),
      ...(contract?.fields.map((field) => field.key) ?? []),
    ]
    lines.push(
      `- ${sample.title}: ${sample.workflowId ? `workflow ${sample.workflowId}; ` : ''}input ${inputKeys.join(', ') || '(none)'}; output ${[...new Set(outputKeys)].join(', ') || '(none)'}`
    )
  }
  for (const sample of selection.skipped) {
    lines.push(`- ${sample.title}: ${sample.reason}; the page must show this failure`)
  }
  return lines.join('\n')
}
