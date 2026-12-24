import { compareStrings } from '@sim/utils/string'
import { asRecord } from '@/lib/app-builder/curl'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'

const DEFAULT_TARGET = '/data/result'

/** Agent / execute metadata — not primary UI bind targets unless the app prompt asks. */
const SKIP_FIELD_KEYS = new Set([
  'model',
  'tokens',
  'toolCalls',
  'providerTiming',
  'cost',
  'content',
  'success',
  'executionId',
  'metadata',
  'error',
  'logs',
  'traceSpans',
  'runId',
  'status',
  'headers',
])

const PRIMARY_LIST_NAME_HINTS = [
  'brief',
  'briefs',
  'row',
  'rows',
  'item',
  'items',
  'result',
  'results',
  'record',
  'records',
  'card',
  'cards',
  'product',
  'products',
  'article',
  'articles',
]

/** State prefixes the UI may use that are not from the execute sample. */
const ALLOWED_STATE_PREFIXES = ['/form/', '/ui/', '/run/', '/filters/', '/selection/', '/config/']

export type BindingContractList = {
  key: string
  statePath: string
  itemKeys: string[]
  objectRows: boolean
}

export type BindingContractField = {
  key: string
  statePath: string
  kind: 'array' | 'object' | 'scalar'
}

export type BindingContract = {
  version: 1
  defaultTarget: string
  unwrappedJsonStrings: boolean
  lists: BindingContractList[]
  primaryList: BindingContractList | null
  fields: BindingContractField[]
  forbiddenSiblingPaths: string[]
  rules: string[]
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function hadJsonStringFields(value: unknown): boolean {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed.startsWith('{') || trimmed.startsWith('[') || trimmed.startsWith('```')
  }
  if (!isPlainObject(value)) return false
  return Object.values(value).some((item) => typeof item === 'string' && hadJsonStringFields(item))
}

function itemKeysOf(rows: unknown[]): string[] {
  const keys = new Set<string>()
  for (const row of rows) {
    if (!isPlainObject(row)) continue
    for (const key of Object.keys(row)) keys.add(key)
  }
  return [...keys].sort((a, b) => compareStrings(a, b))
}

function arrayHasObjectRows(rows: unknown[]): boolean {
  return rows.some((row) => isPlainObject(row))
}

function fieldKind(value: unknown): BindingContractField['kind'] {
  if (Array.isArray(value)) return 'array'
  if (isPlainObject(value)) return 'object'
  return 'scalar'
}

function scoreObjectList(list: BindingContractList): number {
  let score = list.itemKeys.length * 10
  const lower = list.key.toLowerCase()
  for (const hint of PRIMARY_LIST_NAME_HINTS) {
    if (lower === hint || lower.includes(hint)) {
      score += 50
      break
    }
  }
  return score
}

/**
 * Prefer execute `output`; unwrap Response `{ data, status, headers }` and Agent content JSON
 * so contract paths match what runtime stores at the runEndpoint target.
 */
function parseBindRoot(
  responseText: string
): { root: unknown; unwrappedJsonStrings: boolean } | null {
  const trimmed = responseText.trim()
  if (!trimmed) return null
  try {
    const parsed: unknown = JSON.parse(trimmed)
    const record = asRecord(parsed)
    const rawOutput = record.output !== undefined ? record.output : parsed
    const unwrappedJsonStrings = hadJsonStringFields(rawOutput)
    return { root: normalizeUiOutput(rawOutput), unwrappedJsonStrings }
  } catch {
    return null
  }
}

function mergeRoots(left: unknown, right: unknown): unknown {
  if (left === undefined || left === null || left === '') return right
  if (right === undefined || right === null || right === '') return left
  if (Array.isArray(left) && Array.isArray(right)) return [...left, ...right]
  if (isPlainObject(left) && isPlainObject(right)) {
    const merged: Record<string, unknown> = { ...left }
    for (const [key, value] of Object.entries(right)) {
      merged[key] = key in merged ? mergeRoots(merged[key], value) : value
    }
    return merged
  }
  if (Array.isArray(right) || isPlainObject(right)) return right
  return left
}

function contractFromRoot(
  normalized: unknown,
  unwrappedJsonStrings: boolean,
  defaultTarget: string
): BindingContract {
  if (!isPlainObject(normalized)) {
    return {
      version: 1,
      defaultTarget,
      unwrappedJsonStrings,
      lists: [],
      primaryList: null,
      fields: [],
      forbiddenSiblingPaths: [],
      rules: [
        `runEndpoint target must be "${defaultTarget}".`,
        'Normalized output is not an object — bind scalars from the target only; do not invent list paths.',
      ],
    }
  }

  const objectLists: BindingContractList[] = []
  const fields: BindingContractField[] = []
  const forbiddenSiblingPaths: string[] = []

  for (const key of Object.keys(normalized).sort((a, b) => compareStrings(a, b))) {
    if (SKIP_FIELD_KEYS.has(key)) continue
    const value = normalized[key]
    const statePath = `${defaultTarget}/${key}`
    forbiddenSiblingPaths.push(`/data/${key}`)

    if (Array.isArray(value)) {
      const objectRows = arrayHasObjectRows(value)
      const itemKeys = itemKeysOf(value)
      if (objectRows) {
        objectLists.push({ key, statePath, itemKeys, objectRows: true })
      }
      fields.push({ key, statePath, kind: 'array' })
      continue
    }

    fields.push({ key, statePath, kind: fieldKind(value) })
  }

  // Text-only Agent: allow binding content. Keep content when any sample also returned other fields.
  if (
    typeof normalized.content === 'string' &&
    !fields.some((field) => field.key === 'content')
  ) {
    fields.push({ key: 'content', statePath: `${defaultTarget}/content`, kind: 'scalar' })
  }

  const lists = [...objectLists].sort((a, b) => {
    const diff = scoreObjectList(b) - scoreObjectList(a)
    return diff !== 0 ? diff : compareStrings(a.key, b.key)
  })
  const primaryList = lists[0] ?? null
  const contentOnly =
    typeof normalized.content === 'string' &&
    lists.length === 0 &&
    fields.every((field) => field.key === 'content')

  const rules = [
    `runEndpoint params.target MUST be "${defaultTarget}" (stores the full normalized output object).`,
    'Bind ONLY statePath values listed in this contract. Never invent sibling paths under /data/.',
    primaryList
      ? `PRIMARY card/table list: repeat.statePath MUST be "${primaryList.statePath}" (or filterRows path "${primaryList.key}" on {"$state": "${defaultTarget}"}).`
      : contentOnly
        ? `Text terminal: the prose is pick path "content" from {"$state": "${defaultTarget}"}. Put that string in the text the selected recipe already shows. Do not render this object as cards.`
        : 'No object-row array on the samples — do not invent a card list path.',
    ...lists
      .slice(1)
      .map(
        (list) =>
          `Secondary object list "${list.key}": repeat statePath "${list.statePath}" only if the UI needs a second list.`
      ),
    'Do not use string[] / scalar arrays as card repeat — bind them as chips, callouts, or key_takeaways.',
    'Detail modal: resolve the selected row with findRow from the primary list statePath — do not only store an id.',
    'Never bind model, tokens, toolCalls, status, or headers as card lists.',
    'A field or list that appears in a picked test case is bindable. Do not bind keys that appear only in a skipped case.',
  ]

  if (unwrappedJsonStrings) {
    rules.push(
      'A sample had JSON inside a string (e.g. Agent content). Runtime unwraps and lifts keys — bind the lifted paths below, not the raw string.'
    )
  }

  return {
    version: 1,
    defaultTarget,
    unwrappedJsonStrings,
    lists,
    primaryList,
    fields,
    forbiddenSiblingPaths: [...new Set(forbiddenSiblingPaths)].sort((a, b) => compareStrings(a, b)),
    rules,
  }
}

/**
 * Deterministic preprocess: live execute sample → exact paths the JSON Render LLM may bind.
 * Object-row arrays are ranked for cards; string arrays stay as fields only.
 */
export function buildBindingContract(
  responseSample: string,
  options?: { defaultTarget?: string }
): BindingContract | null {
  const parsed = parseBindRoot(responseSample)
  if (!parsed) return null
  return contractFromRoot(
    parsed.root,
    parsed.unwrappedJsonStrings,
    options?.defaultTarget?.trim() || DEFAULT_TARGET
  )
}

/**
 * One contract for the picked test-case responses. Keys, list rows, and item fields come from
 * those cases only, so a weaker duplicate or a failed case does not change the bind paths.
 */
export function buildBindingContractFromSamples(
  responseSamples: string[],
  options?: { defaultTarget?: string }
): BindingContract | null {
  const parsed = responseSamples
    .map((sample) => parseBindRoot(sample))
    .filter((item): item is { root: unknown; unwrappedJsonStrings: boolean } => item !== null)
  if (parsed.length === 0) return null
  const root = parsed.reduce<unknown>((current, item) => mergeRoots(current, item.root), undefined)
  return contractFromRoot(
    root,
    parsed.some((item) => item.unwrappedJsonStrings),
    options?.defaultTarget?.trim() || DEFAULT_TARGET
  )
}

/** Exact instruction block injected into the JSON Render generate prompt before the free-form PRD. */
export function formatBindingContractInstruction(contract: BindingContract): string {
  const lines = [
    '# Binding contract (REQUIRED — preprocess from the picked test-case responses)',
    '',
    'This contract was built from the test cases chosen for the UI. Copy these paths exactly.',
    'Do not invent /data/<name> siblings of the run target. Layout and copy are yours; paths are not.',
    '',
    ...contract.rules.map((rule) => `- ${rule}`),
    '',
    `runEndpoint target: ${contract.defaultTarget}`,
  ]

  if (contract.primaryList) {
    lines.push(
      '',
      `PRIMARY list: ${contract.primaryList.key} → ${contract.primaryList.statePath} (item keys: ${contract.primaryList.itemKeys.join(', ') || '(none)'})`
    )
  }

  if (contract.lists.length > 0) {
    lines.push('', 'Object-row lists (card/table repeat only):')
    for (const list of contract.lists) {
      const keys =
        list.itemKeys.length > 0 ? `item keys: ${list.itemKeys.join(', ')}` : 'item keys: (none)'
      const tag = contract.primaryList?.key === list.key ? ' [PRIMARY]' : ''
      lines.push(`- ${list.key} → ${list.statePath}${tag} (${keys})`)
    }
  } else {
    lines.push('', 'Object-row lists: (none — do not invent a card list path)')
  }

  if (contract.fields.length > 0) {
    lines.push('', 'Other bindable fields (not card repeats unless listed above as object-row):')
    for (const field of contract.fields) {
      lines.push(`- ${field.key} → ${field.statePath} (${field.kind})`)
    }
  }

  if (contract.forbiddenSiblingPaths.length > 0) {
    lines.push(
      '',
      'FORBIDDEN state paths (nothing writes these):',
      ...contract.forbiddenSiblingPaths.map((path) => `- ${path}`)
    )
  }

  lines.push(
    '',
    'Machine-readable contract (copy paths from here):',
    '```json',
    JSON.stringify(contract, null, 2),
    '```'
  )

  return lines.join('\n')
}

/**
 * Prefers an explicit sample body; otherwise pulls the first Sample Response JSON fence from PRD text.
 */
export function resolveResponseSample(params: {
  responseSample?: string
  prdText?: string
}): string | null {
  const explicit = params.responseSample?.trim()
  if (explicit) return explicit

  const prd = params.prdText?.trim() ?? ''
  if (!prd) return null

  const fence = /Sample Response[^\n]*\n```json\n([\s\S]*?)```/i.exec(prd)
  if (fence?.[1]?.trim()) return fence[1].trim()

  const anyJson = /```json\n([\s\S]*?)```/i.exec(prd)
  if (anyJson?.[1]?.trim()) {
    const body = anyJson[1].trim()
    if (
      body.includes('"output"') ||
      body.includes('"blockOutputs"') ||
      body.includes('"success"')
    ) {
      return body
    }
  }
  return null
}

function isAllowedNonContractPath(path: string): boolean {
  if (!path.startsWith('/')) return true
  return ALLOWED_STATE_PREFIXES.some(
    (prefix) => path === prefix.slice(0, -1) || path.startsWith(prefix)
  )
}

const LIST_PATH_COMPUTEDS = new Set([
  'filterRows',
  'findRow',
  'sortRows',
  'sumRows',
  'groupRows',
  'count',
])

function collectStatePaths(value: unknown, into: Set<string>): void {
  if (typeof value === 'string') return
  if (Array.isArray(value)) {
    for (const item of value) collectStatePaths(item, into)
    return
  }
  if (!isPlainObject(value)) return

  if (typeof value.$state === 'string') into.add(value.$state)
  if (typeof value.$bindState === 'string') into.add(value.$bindState)
  if (isPlainObject(value.repeat) && typeof value.repeat.statePath === 'string') {
    into.add(value.repeat.statePath)
  }
  if (value.action === 'runEndpoint' && isPlainObject(value.params)) {
    if (typeof value.params.target === 'string') into.add(value.params.target)
  }
  if (isPlainObject(value.on)) {
    for (const binding of Object.values(value.on)) collectStatePaths(binding, into)
  }
  for (const child of Object.values(value)) collectStatePaths(child, into)
}

function arrayKeysFromContract(contract: BindingContract): Set<string> {
  const keys = new Set<string>(contract.lists.map((list) => list.key))
  for (const field of contract.fields) {
    if (field.kind === 'array') keys.add(field.key)
  }
  return keys
}

function fieldKeysFromContract(contract: BindingContract): Set<string> {
  return new Set([
    ...contract.lists.map((list) => list.key),
    ...contract.fields.map((field) => field.key),
    ...contract.lists.flatMap((list) => list.itemKeys),
  ])
}

/**
 * Validates filterRows/findRow/… `path` and soft-checks `lift` against the contract allowlist.
 */
function collectComputedBindingIssues(
  value: unknown,
  contract: BindingContract,
  into: string[]
): void {
  if (Array.isArray(value)) {
    for (const item of value) collectComputedBindingIssues(item, contract, into)
    return
  }
  if (!isPlainObject(value)) return

  const computed = value.$computed
  const args = isPlainObject(value.args) ? value.args : null
  if (typeof computed === 'string' && args) {
    const arrayKeys = arrayKeysFromContract(contract)
    const fieldKeys = fieldKeysFromContract(contract)

    if (LIST_PATH_COMPUTEDS.has(computed) && typeof args.path === 'string' && args.path.trim()) {
      const path = args.path.trim()
      const first = path.split('.')[0] ?? path
      if (!arrayKeys.has(path) && !arrayKeys.has(first)) {
        into.push(
          `$computed ${computed} path "${path}" is not a contract list/array key. Use ${contract.primaryList?.key ?? [...arrayKeys][0] ?? '(no list)'} (or omit path when rows is already the array).`
        )
      }
    }

    if (
      LIST_PATH_COMPUTEDS.has(computed) &&
      typeof args.lift === 'string' &&
      args.lift.trim() &&
      contract.lists.length > 0
    ) {
      const lift = args.lift.trim()
      const knownOnRows = contract.lists.some((list) => list.itemKeys.includes(lift))
      // lift names a nested bag on each row (data/fields/product) — allow common bags even if sample rows omitted them
      const commonLift = new Set(['data', 'fields', 'product', 'item', 'row'])
      if (!knownOnRows && !commonLift.has(lift) && !fieldKeys.has(lift)) {
        into.push(
          `$computed ${computed} lift "${lift}" is not an item key on any contract list. Use a nested bag present on sample rows (or omit lift).`
        )
      }
    }

    if (computed === 'pick' && typeof args.path === 'string' && args.path.trim()) {
      const path = args.path.trim()
      const first = path.split('.')[0] ?? path
      if (
        !fieldKeys.has(path) &&
        !fieldKeys.has(first) &&
        first !== 'content' &&
        !arrayKeys.has(first)
      ) {
        into.push(
          `$computed pick path "${path}" is not a contract field. Bind a key from the binding contract.`
        )
      }
    }
  }

  for (const child of Object.values(value)) collectComputedBindingIssues(child, contract, into)
}

/**
 * Flags data paths that violate the binding contract (invented siblings, wrong repeat lists).
 * Form/ui/run paths are allowed. Empty when the contract is null (no sample).
 */
export function readBindingContractIssues(
  spec: unknown,
  contract: BindingContract | null
): string[] {
  if (!contract || !isPlainObject(spec)) return []

  const elements = isPlainObject(spec.elements) ? spec.elements : {}
  const paths = new Set<string>()
  collectStatePaths(elements, paths)

  const allowedExact = new Set<string>([
    contract.defaultTarget,
    ...contract.lists.map((list) => list.statePath),
    ...contract.fields.map((field) => field.statePath),
  ])
  const allowedPrefixes = [...allowedExact].map((path) => `${path}/`)
  const forbidden = new Set(contract.forbiddenSiblingPaths)
  const objectListPaths = new Set(contract.lists.map((list) => list.statePath))

  const issues: string[] = []

  for (const path of paths) {
    if (isAllowedNonContractPath(path)) continue
    if (forbidden.has(path)) {
      issues.push(
        `Forbidden state path "${path}" — use a path under "${contract.defaultTarget}" from the binding contract (e.g. ${contract.primaryList?.statePath ?? `${contract.defaultTarget}/…`}).`
      )
      continue
    }
    const underTarget =
      path === contract.defaultTarget ||
      path.startsWith(`${contract.defaultTarget}/`) ||
      allowedExact.has(path) ||
      allowedPrefixes.some((prefix) => path.startsWith(prefix))
    if (!underTarget && path.startsWith('/data/')) {
      issues.push(
        `Unknown data path "${path}" — bind only paths from the binding contract under "${contract.defaultTarget}".`
      )
    }
  }

  for (const [key, element] of Object.entries(elements)) {
    if (!isPlainObject(element) || !isPlainObject(element.repeat)) continue
    const statePath = element.repeat.statePath
    if (typeof statePath !== 'string') continue
    if (
      contract.lists.length > 0 &&
      !objectListPaths.has(statePath) &&
      statePath.startsWith('/data/')
    ) {
      issues.push(
        `elements.${key}.repeat.statePath "${statePath}" is not an object-row list. Use ${contract.primaryList?.statePath ?? 'a contract list path'} for cards.`
      )
    }
  }

  collectComputedBindingIssues(elements, contract, issues)

  return [...new Set(issues)].slice(0, 10)
}
