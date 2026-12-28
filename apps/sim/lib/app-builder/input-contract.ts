import { compareStrings } from '@sim/utils/string'

export type InputControl = 'toggle' | 'date' | 'textarea' | 'number' | 'text' | 'file'

export type InputFieldContract = {
  key: string
  control: InputControl
  required: boolean
  kind: string
  example: string
}

export type InputContract = {
  fields: InputFieldContract[]
  forbiddenKeys: string[]
  /** True when the names came from the execute `input` object. */
  fromCurl: boolean
}

export type InputFieldSource = { key: string; type: string }

const FORM_PREFIX = '/form/'

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function sectionThree(prdText: string): string {
  const match = /##\s*3\.?\s*inputs[\s\S]*?(?=\n##\s|\n#\s|$)/i.exec(prdText)
  return match?.[0] ?? ''
}

type TableRow = {
  name: string
  type: string
  kind: string
  required: boolean
  example: string
}

function cells(line: string): string[] {
  return line
    .split('|')
    .slice(1, -1)
    .map((cell) =>
      cell
        .trim()
        .replace(/^\*+|\*+$/g, '')
        .replace(/^`+|`+$/g, '')
    )
}

function columnIndex(header: string[], pattern: RegExp): number {
  return header.findIndex((cell) => pattern.test(cell))
}

function parseInputTable(prdText: string): TableRow[] {
  const lines = sectionThree(prdText)
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('|'))
  const headerIndex = lines.findIndex(
    (line) => /field name/i.test(line) && /arena type/i.test(line)
  )
  if (headerIndex < 0) return []
  const header = cells(lines[headerIndex]).map((cell) => cell.toLowerCase())
  const nameAt = columnIndex(header, /field name/)
  const typeAt = columnIndex(header, /arena type/)
  const kindAt = columnIndex(header, /kind/)
  const requiredAt = columnIndex(header, /required/)
  const exampleAt = columnIndex(header, /example/)
  if (nameAt < 0) return []
  const rows: TableRow[] = []
  for (const line of lines.slice(headerIndex + 1)) {
    if (/^\|\s*-+/.test(line)) continue
    const row = cells(line)
    const name = row[nameAt]?.trim() ?? ''
    if (!name || /^-+$/.test(name)) continue
    const requiredCell = requiredAt >= 0 ? (row[requiredAt] ?? '') : ''
    rows.push({
      name,
      type: typeAt >= 0 ? (row[typeAt] ?? '') : '',
      kind: kindAt >= 0 ? (row[kindAt] ?? '') : '',
      required: /^(y|yes|true|required)$/i.test(requiredCell.trim()),
      example: exampleAt >= 0 ? (row[exampleAt] ?? '') : '',
    })
  }
  return rows
}

function controlFor(type: string, kind: string, key = ''): InputControl {
  const blob = `${type} ${kind} ${key}`.toLowerCase()
  if (blob.includes('file')) return 'file'
  if (blob.includes('bool')) return 'toggle'
  if (blob.includes('date')) return 'date'
  if (/long text|textarea|markdown|paragraph/.test(blob)) return 'textarea'
  if (blob.includes('number') || blob.includes('integer')) return 'number'
  return 'text'
}

function matchRow(key: string, rows: TableRow[]): TableRow | undefined {
  const exact = rows.find((row) => row.name === key)
  if (exact) return exact
  const normalized = normalizeKey(key)
  if (!normalized) return undefined
  return rows.find((row) => normalizeKey(row.name) === normalized)
}

/**
 * Form fields the spec may bind. Execute `input` keys win. A PRD column that does not match a
 * curl key is forbidden, so the form cannot post a name the workflow never reads.
 */
export function buildInputContract(params: {
  prdText?: string
  inputFields?: InputFieldSource[]
}): InputContract | null {
  const rows = parseInputTable(params.prdText ?? '')
  const curlFields = params.inputFields?.filter((field) => field.key.trim().length > 0) ?? []
  if (curlFields.length === 0 && rows.length === 0) return null

  if (curlFields.length === 0) {
    return {
      fromCurl: false,
      forbiddenKeys: [],
      fields: rows.map((row) => ({
        key: row.name,
        control: controlFor(row.type, row.kind, row.name),
        required: row.required,
        kind: row.kind,
        example: row.example,
      })),
    }
  }

  const used = new Set<TableRow>()
  const fields: InputFieldContract[] = []
  for (const field of curlFields) {
    if (fields.some((item) => item.key === field.key)) continue
    const row = matchRow(field.key, rows)
    if (row) used.add(row)
    fields.push({
      key: field.key,
      control: controlFor(row?.type || field.type, row?.kind ?? '', field.key),
      required: row?.required ?? false,
      kind: row?.kind ?? '',
      example: row?.example ?? '',
    })
  }

  const forbiddenKeys = rows
    .filter((row) => !used.has(row))
    .map((row) => row.name)
    .sort((a, b) => compareStrings(a, b))

  return { fromCurl: true, fields, forbiddenKeys }
}

function controlWord(control: InputControl): string {
  if (control === 'file') return 'form_input type file (uploads to the workspace)'
  if (control === 'toggle') return 'toggle_switch'
  if (control === 'date') return 'form_date_picker'
  if (control === 'textarea') return 'form_textarea'
  if (control === 'number') return 'form_input type number'
  return 'form_input'
}

/** User-message block listing the only `/form` keys the spec may bind. */
export function formatInputContractInstruction(contract: InputContract): string {
  const lines = [
    '# Input contract (REQUIRED)',
    '',
    contract.fromCurl
      ? 'Form keys are the execute input keys. Do not rename them to match a different PRD column.'
      : 'No execute input sample was found. Form keys are the PRD input table.',
    'Bind each field with {"$bindState": "/form/<key>"} on its value.',
    ...(contract.fields.some((field) => field.control === 'file')
      ? ['On a chat screen, chat_composer attachments at /ui/attachments supply the file fields.']
      : []),
    '',
  ]
  for (const field of contract.fields) {
    const bits = [field.required ? 'required' : 'optional', controlWord(field.control)]
    if (field.kind) bits.push(field.kind)
    if (field.example) bits.push(`example ${field.example}`)
    lines.push(`- ${field.key} (${bits.join(', ')}) → {"$bindState": "/form/${field.key}"}`)
  }
  if (contract.forbiddenKeys.length > 0) {
    lines.push('', 'Do not bind these names. The execute input does not accept them:')
    for (const key of contract.forbiddenKeys) lines.push(`- /form/${key}`)
  }
  return lines.join('\n')
}

function collectFormKeys(value: unknown, into: Set<string>): void {
  if (typeof value === 'string') return
  if (Array.isArray(value)) {
    for (const item of value) collectFormKeys(item, into)
    return
  }
  if (!isRecord(value)) return
  if (typeof value.$bindState === 'string' && value.$bindState.startsWith(FORM_PREFIX)) {
    into.add(value.$bindState.slice(FORM_PREFIX.length))
  }
  if (value.action === 'runEndpoint' && isRecord(value.params) && isRecord(value.params.input)) {
    for (const key of Object.keys(value.params.input)) into.add(key)
  }
  for (const child of Object.values(value)) collectFormKeys(child, into)
}

/**
 * Flags `/form` keys the execute body does not accept, and required keys the spec never binds.
 */
export function readInputContractIssues(spec: unknown, contract: InputContract | null): string[] {
  if (!contract || !isRecord(spec)) return []
  const elements = isRecord(spec.elements) ? spec.elements : spec
  const used = new Set<string>()
  collectFormKeys(elements, used)
  const chatAttachments = Object.values(elements).some(
    (element) => isRecord(element) && element.type === 'chat_composer'
  )
  if (chatAttachments) {
    for (const field of contract.fields) {
      if (field.control === 'file') used.add(field.key)
    }
  }
  const allowed = new Set(contract.fields.map((field) => field.key))
  const issues: string[] = []
  for (const key of used) {
    if (!allowed.has(key)) {
      issues.push(
        `Form key "${key}" is not an execute input. Bind /form/${contract.fields[0]?.key ?? '<key>'} instead of /form/${key}.`
      )
    }
  }
  for (const field of contract.fields) {
    if (field.required && !used.has(field.key)) {
      issues.push(`Required input "${field.key}" has no {"$bindState": "/form/${field.key}"}.`)
    }
  }
  return [...new Set(issues)]
}
