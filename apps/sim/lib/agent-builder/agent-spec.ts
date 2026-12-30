import { compareStrings } from '@sim/utils/string'
import { blocksFromRecord, planStream, type StreamPlan } from '@/lib/workflows/streaming/sections'

export const AGENT_SPEC_STYLES = [
  'sync',
  'stream',
  'stream_steps',
  'stream_thinking',
  'async',
] as const

export type AgentSpecStyle = (typeof AGENT_SPEC_STYLES)[number]
export type AgentSpecOutputKind = 'text' | 'structured'
export type AgentSpecTerminal = 'Agent' | 'Response'
export type AgentSpecFieldType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'files'
export type AgentSpecOutputFieldType = 'string' | 'number' | 'boolean' | 'object' | 'array'
export type AgentSpecRecordColumnType = 'string' | 'number' | 'boolean' | 'date' | 'json'

export type AgentSpecStartField = {
  name: string
  type: AgentSpecFieldType
  required: boolean
  example: unknown
  kind?: string
}

export type AgentSpecOutputField = {
  name: string
  type: AgentSpecOutputFieldType
  required: boolean
}

export type AgentSpecRecordColumn = {
  name: string
  type: AgentSpecRecordColumnType
  required: boolean
}

export type AgentSpecRecord = {
  name: string
  columns: AgentSpecRecordColumn[]
}

export type AgentSpecUseCase = {
  id: string
  title: string
  description: string
  workflow: string
  kind: 'happy' | 'invalid'
  input: Record<string, unknown>
  dependsOn?: {
    caseId: string
    bind: Record<string, string>
  }
}

export type AgentSpecWorkflow = {
  name: string
  nested: boolean
  startInputs: AgentSpecStartField[]
  outputKind: AgentSpecOutputKind
  terminal: AgentSpecTerminal
  replyPath?: string
  outputSchema: AgentSpecOutputField[]
  responseStyle: AgentSpecStyle
  streamSections: string[]
  requireThinking: boolean
  requireToolCalls: boolean
}

export type AgentSpec = {
  outcome: string
  successCriterion: string
  primaryUser: string
  tools: string[]
  workflows: AgentSpecWorkflow[]
  useCases: AgentSpecUseCase[]
  records: AgentSpecRecord[]
}

export type AgentSpecAssertion =
  | { type: 'status'; expected: '2xx' | 'non-2xx' }
  | { type: 'paths'; paths: string[] }
  | { type: 'reply'; path: string }
  | { type: 'containsToken'; path?: string }
  | { type: 'errorShape' }
  | { type: 'streamFinal' }
  | { type: 'streamSections'; names: string[] }
  | { type: 'thinkingPresent' }
  | { type: 'toolCallsPresent' }

export type CompiledHarnessCase = {
  id: string
  title: string
  description: string
  workflowName: string
  kind: 'happy' | 'invalid'
  input: Record<string, unknown>
  dependsOn?: AgentSpecUseCase['dependsOn']
  assertions: AgentSpecAssertion[]
  expectedStatus: '2xx' | 'non-2xx'
  expectedResult: string
}

export type AgentSpecCompileResult = { ok: true; spec: AgentSpec } | { ok: false; errors: string[] }

export type AgentSpecCompileOptions = {
  /**
   * Re-pick generic `sync`/`stream` styles from each workflow's nature.
   * Off when reloading a saved spec so confirmed fingerprints stay stable.
   */
  inferStyles?: boolean
}

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/
const FIELD_NAME_MAX = 32
const PLACEHOLDER_HOSTS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'example',
  'invalid',
  'localhost',
  'test',
])
const STREAM_STYLES = new Set<AgentSpecStyle>(['stream', 'stream_steps', 'stream_thinking'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function isStyle(value: unknown): value is AgentSpecStyle {
  return typeof value === 'string' && (AGENT_SPEC_STYLES as readonly string[]).includes(value)
}

function styleAlias(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const style = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  if (style === 'thinking' || style === 'stream_thinking' || style === 'include_thinking') {
    return 'stream_thinking'
  }
  if (
    style === 'steps' ||
    style === 'stream_steps' ||
    style === 'include_steps' ||
    style === 'json_render_steps'
  ) {
    return 'stream_steps'
  }
  if (style === 'job' || style === 'poll' || style === 'async') return 'async'
  if (style === 'stream' || style === 'streaming') return 'stream'
  if (style === 'sync' || style === 'json') return 'sync'
  return style
}

function isFieldType(value: unknown): value is AgentSpecFieldType {
  return (
    value === 'string' ||
    value === 'number' ||
    value === 'boolean' ||
    value === 'object' ||
    value === 'array' ||
    value === 'files'
  )
}

function isOutputFieldType(value: unknown): value is AgentSpecOutputFieldType {
  return (
    value === 'string' ||
    value === 'number' ||
    value === 'boolean' ||
    value === 'object' ||
    value === 'array'
  )
}

function isRecordColumnType(value: unknown): value is AgentSpecRecordColumnType {
  return (
    value === 'string' ||
    value === 'number' ||
    value === 'boolean' ||
    value === 'date' ||
    value === 'json'
  )
}

function isSpecFieldName(name: string): boolean {
  return IDENTIFIER.test(name) && name.length <= FIELD_NAME_MAX
}

function compactFieldName(name: string): string {
  return name.replace(/[_-]/g, '').toLowerCase()
}

export function specHasTableTools(tools: string[]): boolean {
  return tools.some((tool) => tool === 'table' || tool === 'table_v2')
}

function normalizeFieldType(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const type = value.trim().toLowerCase()
  if (type === 'file' || type === 'files' || type === 'file[]') return 'files'
  if (type === 'text' || type === 'str') return 'string'
  if (type === 'int' || type === 'integer' || type === 'float' || type === 'double') return 'number'
  if (type === 'bool') return 'boolean'
  if (type === 'json' || type === 'dict') return 'object'
  if (type === 'list') return 'array'
  return type
}

function toIdentifier(value: string): string {
  const trimmed = value.trim()
  if (IDENTIFIER.test(trimmed)) return trimmed
  const coerced = trimmed.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
  if (IDENTIFIER.test(coerced)) return coerced
  if (/^[0-9]/.test(coerced) && IDENTIFIER.test(`field_${coerced}`)) return `field_${coerced}`
  return trimmed
}

function workflowNameOf(value: string): string {
  const identifier = toIdentifier(value)
  return IDENTIFIER.test(identifier) ? identifier.toLowerCase() : value.trim()
}

function workflowKey(value: string): string {
  return workflowNameOf(value).toLowerCase()
}

function fieldNameOf(value: Record<string, unknown>): string {
  return asString(value.name) || asString(value.field) || asString(value.key)
}

function isFileFieldName(name: string): boolean {
  const key = name.toLowerCase()
  return key === 'file' || key === 'files'
}

function looksLikeListName(name: string): boolean {
  const key = name.toLowerCase()
  return (
    key === 'messages' ||
    key === 'threads' ||
    key === 'items' ||
    key === 'rows' ||
    key === 'results' ||
    key === 'list' ||
    (key.endsWith('s') && key !== 'status' && key !== 'address' && key !== 'class')
  )
}

function normalizeOutputKind(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const kind = value.trim().toLowerCase()
  if (kind === 'text' || kind === 'prose' || kind === 'chat' || kind === 'stream') return 'text'
  if (kind === 'structured' || kind === 'json' || kind === 'object' || kind === 'sync') {
    return 'structured'
  }
  return kind
}

function startInputsFromValue(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (!isRecord(value)) return []
  return Object.entries(value).map(([name, field]) => {
    if (isRecord(field)) return { name, ...field }
    if (typeof field === 'string' && field.trim()) return { name, type: field }
    return { name }
  })
}

function normalizeStartFieldInput(value: unknown): unknown {
  if (typeof value === 'string' && value.trim()) {
    const name = value.trim()
    const type = isFileFieldName(name) ? 'files' : 'string'
    return { name, type, required: type !== 'files' }
  }
  if (!isRecord(value)) return value
  const name = fieldNameOf(value)
  const normalizedType = normalizeFieldType(value.type)
  const type =
    isFieldType(normalizedType) || typeof value.type === 'string'
      ? normalizedType
      : isFileFieldName(name)
        ? 'files'
        : typeof value.type === 'undefined'
          ? 'string'
          : normalizedType
  const required =
    typeof value.required === 'boolean' ? value.required : type === 'files' ? false : true
  return {
    ...value,
    name,
    type,
    required,
    example: value.example ?? value.exampleValue ?? value.sample,
  }
}

function normalizeOutputFieldInput(value: unknown): unknown {
  if (typeof value === 'string' && value.trim()) {
    const name = value.trim()
    return { name, type: looksLikeListName(name) ? 'array' : 'string', required: true }
  }
  if (!isRecord(value)) return value
  const name = fieldNameOf(value)
  const normalizedType = normalizeFieldType(value.type)
  const inferred =
    asString(normalizedType) ||
    (looksLikeListName(name) && !asString(value.type) ? 'array' : 'string')
  return {
    ...value,
    name,
    type: inferred,
    required: asBoolean(value.required, true),
  }
}

function normalizeOutputSchemaInput(workflow: Record<string, unknown>): unknown[] {
  if (Array.isArray(workflow.outputSchema) && workflow.outputSchema.length > 0) {
    return workflow.outputSchema.map((field) => normalizeOutputFieldInput(field))
  }
  const outputs = workflow.outputs
  if (Array.isArray(outputs)) {
    return outputs.map((field) => normalizeOutputFieldInput(field))
  }
  if (isRecord(outputs)) {
    return Object.entries(outputs).map(([name, type]) =>
      normalizeOutputFieldInput({
        name,
        type: typeof type === 'string' ? type : 'string',
        required: true,
      })
    )
  }
  if (typeof outputs === 'string' && isSpecFieldName(outputs.trim())) {
    return [normalizeOutputFieldInput(outputs.trim())]
  }
  return Array.isArray(workflow.outputSchema) ? workflow.outputSchema : []
}

function inferOutputKind(workflow: Record<string, unknown>): unknown {
  const explicit = normalizeOutputKind(workflow.outputKind)
  if (explicit === 'text' || explicit === 'structured') return explicit
  const terminal = asString(workflow.terminal)
  const style = asString(workflow.responseStyle).toLowerCase()
  if (terminal === 'Response' || style === 'sync') return 'structured'
  if (Array.isArray(workflow.outputSchema) && workflow.outputSchema.length > 0) return 'structured'
  if (Array.isArray(workflow.outputs) && workflow.outputs.length > 0) return 'structured'
  if (isRecord(workflow.outputs)) return 'structured'
  if (typeof workflow.outputs === 'string' && workflow.outputs.trim()) {
    const outputs = workflow.outputs.trim().toLowerCase()
    if (
      outputs === 'content' ||
      outputs === 'reply' ||
      outputs === 'text' ||
      workflow.outputs.includes(' ')
    ) {
      return 'text'
    }
    if (IDENTIFIER.test(toIdentifier(workflow.outputs))) return 'structured'
    return 'text'
  }
  if (terminal === 'Agent' || asString(workflow.replyPath)) return 'text'
  const name = workflowNameOf(asString(workflow.name) || asString(workflow.id))
  if (name === 'send_message' || name === 'chat' || name.endsWith('_chat')) return 'text'
  if (style === 'stream' || style.startsWith('stream_')) return 'text'
  return 'structured'
}

function workflowsFromValue(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (!isRecord(value)) return []
  return Object.entries(value).map(([name, workflow]) =>
    isRecord(workflow) ? { name, ...workflow } : { name }
  )
}

const CRUD_WORKFLOW =
  /^(list|get|fetch|load|read|search|lookup|query|find|save|create|update|delete|insert|upsert|archive|mark|set|remove)(_|$)|_(list|get|history|lookup)$/
const LLM_TOKENS = new Set([
  'research',
  'analyze',
  'analysis',
  'extract',
  'summarize',
  'summary',
  'generate',
  'draft',
  'classify',
  'parse',
  'process',
  'ingest',
  'crawl',
  'scrape',
  'enrich',
  'review',
  'plan',
  'score',
  'brief',
  'briefs',
  'report',
  'transcribe',
  'ocr',
  'rank',
])
const ASYNC_TOKENS = new Set(['batch', 'overnight', 'enqueue', 'background'])
const ACTION_TOOL_SKIP = new Set(['table', 'agent', 'workflow'])

function workflowNameTokens(name: string): string[] {
  return name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

function nameHasToken(name: string, tokens: Set<string>): boolean {
  return workflowNameTokens(name).some((token) => tokens.has(token))
}

function startInputRecords(startInputs: unknown): Record<string, unknown>[] {
  if (!Array.isArray(startInputs)) return []
  return startInputs.flatMap((field) => (isRecord(field) ? [field] : []))
}

function workflowHasFiles(startInputs: unknown): boolean {
  return startInputRecords(startInputs).some(
    (field) => field.type === 'files' || isFileFieldName(asString(field.name))
  )
}

function workflowHasUrl(startInputs: unknown): boolean {
  return startInputRecords(startInputs).some((field) => {
    const name = asString(field.name).toLowerCase()
    const kind = asString(field.kind).toLowerCase()
    return (
      kind === 'url' ||
      name === 'url' ||
      name.endsWith('_url') ||
      name.includes('link') ||
      name.includes('website')
    )
  })
}

function isCrudWorkflowName(name: string): boolean {
  return CRUD_WORKFLOW.test(name.toLowerCase())
}

function isSearchWorkflowName(name: string): boolean {
  return /^(search|lookup|query|find)(_|$)/.test(name.toLowerCase())
}

function isInstantCrudWorkflow(workflow: Record<string, unknown>, specTools: string[]): boolean {
  const name = asString(workflow.name)
  if (!isCrudWorkflowName(name) || workflowHasFiles(workflow.startInputs)) return false
  if (
    isSearchWorkflowName(name) &&
    (workflowHasUrl(workflow.startInputs) || specHasActionTools(specTools))
  ) {
    return false
  }
  return true
}

function specHasActionTools(tools: string[]): boolean {
  return tools.some((tool) => !ACTION_TOOL_SKIP.has(tool))
}

function streamSectionsOf(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => (asString(item) ? [asString(item)] : []))
}

function isGenericResponseStyle(outputKind: unknown, rawStyle: unknown): boolean {
  const style = styleAlias(rawStyle)
  if (!isStyle(style)) return true
  if (outputKind === 'text' && (style === 'stream' || style === 'sync')) return true
  if (outputKind === 'structured' && style === 'sync') return true
  return false
}

/** Picks the execute style that fits this workflow's inputs and name. */
function inferBestResponseStyle(
  workflow: Record<string, unknown>,
  specTools: string[]
): AgentSpecStyle {
  const name = asString(workflow.name).toLowerCase()
  const outputKind = workflow.outputKind === 'text' ? 'text' : 'structured'
  const streamSections = streamSectionsOf(workflow.streamSections)
  if (workflow.requireThinking === true) return 'stream_thinking'
  if (nameHasToken(name, ASYNC_TOKENS) || /_(job|poll)$/.test(name)) return 'async'
  if (isInstantCrudWorkflow(workflow, specTools)) {
    return outputKind === 'text' ? 'stream' : 'sync'
  }
  if (outputKind === 'text') {
    return streamSections.length > 0 ? 'stream_steps' : 'stream'
  }
  if (
    workflowHasFiles(workflow.startInputs) ||
    workflowHasUrl(workflow.startInputs) ||
    nameHasToken(name, LLM_TOKENS) ||
    workflow.nested === true ||
    streamSections.length > 0 ||
    workflow.requireToolCalls === true
  ) {
    return 'stream_steps'
  }
  return 'sync'
}

function normalizeWorkflowInput(
  value: unknown,
  specTools: string[],
  inferStyles: boolean
): unknown {
  if (!isRecord(value)) return value
  const outputKind = inferOutputKind(value)
  const startInputs = startInputsFromValue(value.startInputs ?? value.inputs).map((field) =>
    normalizeStartFieldInput(field)
  )
  const streamSections = streamSectionsOf(value.streamSections)
  const named = {
    ...value,
    name: workflowNameOf(asString(value.name) || asString(value.id) || ''),
    startInputs,
    outputKind,
    streamSections,
  }
  const requested = resolveResponseStyle(outputKind, value.responseStyle)
  const responseStyle =
    inferStyles && isGenericResponseStyle(outputKind, value.responseStyle)
      ? inferBestResponseStyle(named, specTools)
      : requested
  return {
    ...named,
    terminal:
      outputKind === 'text' ? 'Agent' : outputKind === 'structured' ? 'Response' : value.terminal,
    responseStyle,
    replyPath:
      typeof value.replyPath === 'string'
        ? value.replyPath
        : outputKind === 'text'
          ? 'content'
          : value.replyPath,
    outputSchema: outputKind === 'text' ? [] : normalizeOutputSchemaInput({ ...value, outputKind }),
    requireThinking:
      value.requireThinking === true ||
      styleAlias(value.responseStyle) === 'stream_thinking' ||
      responseStyle === 'stream_thinking',
    requireToolCalls: value.requireToolCalls === true || value.includeToolCalls === true,
  }
}

function resolveResponseStyle(outputKind: unknown, rawStyle: unknown): AgentSpecStyle {
  const style = styleAlias(rawStyle)
  if (isStyle(style)) {
    if (outputKind === 'text' && style === 'sync') return 'stream'
    return style
  }
  return outputKind === 'text' ? 'stream' : 'sync'
}

function resolveUseCaseWorkflowName(
  record: Record<string, unknown>,
  workflowNames: string[]
): string {
  const named = asString(record.workflow)
  if (named) {
    const matchedName = workflowNames.find((name) => workflowKey(name) === workflowKey(named))
    if (matchedName) return matchedName
  }
  const haystack = `${asString(record.title)} ${asString(record.description)}`.toLowerCase()
  const matched = workflowNames.find(
    (name) => haystack.includes(name.toLowerCase()) || haystack.includes(name.replaceAll('_', ' '))
  )
  if (matched) return matched
  if (named) return workflowNameOf(named)
  return workflowNames[0] ?? ''
}

function happyInputFromStartInputs(startInputs: unknown): Record<string, unknown> {
  if (!Array.isArray(startInputs)) return {}
  const input: Record<string, unknown> = {}
  for (const field of startInputs) {
    if (!isRecord(field)) continue
    const name = asString(field.name)
    if (!name || field.example === undefined) continue
    input[name] = field.example
  }
  return input
}

function normalizeUseCaseInput(
  value: unknown,
  index: number,
  workflowNames: string[]
): Record<string, unknown> {
  const record = isRecord(value) ? value : {}
  const title = asString(record.title) || `Case ${index + 1}`
  return {
    ...record,
    id: asString(record.id) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title,
    description: asString(record.description) || title,
    workflow: resolveUseCaseWorkflowName(record, workflowNames),
    kind: record.kind === 'invalid' ? 'invalid' : 'happy',
    input: isRecord(record.input) ? record.input : {},
  }
}

function fillMissingHappyUseCases(
  workflows: unknown[],
  useCases: Record<string, unknown>[]
): Record<string, unknown>[] {
  const next = [...useCases]
  const usedIds = new Set(
    next.flatMap((useCase) => (asString(useCase.id) ? [asString(useCase.id)] : []))
  )
  for (const workflow of workflows) {
    if (!isRecord(workflow)) continue
    const name = asString(workflow.name)
    if (!name) continue
    if (next.some((useCase) => useCase.workflow === name && useCase.kind !== 'invalid')) continue
    let id = `${name}-happy`
    let suffix = 2
    while (usedIds.has(id)) {
      id = `${name}-happy-${suffix}`
      suffix += 1
    }
    usedIds.add(id)
    next.push({
      id,
      title: name,
      description: `Happy path for ${name}`,
      workflow: name,
      kind: 'happy',
      input: happyInputFromStartInputs(workflow.startInputs),
    })
  }
  return next
}

function requiredStartFields(startInputs: unknown): Array<{ name: string }> {
  if (!Array.isArray(startInputs)) return []
  return startInputs.flatMap((field) => {
    if (!isRecord(field) || field.required === false) return []
    const name = asString(field.name)
    return name ? [{ name }] : []
  })
}

function invalidInputFromStartInputs(startInputs: unknown): Record<string, unknown> {
  const happy = happyInputFromStartInputs(startInputs)
  const required = requiredStartFields(startInputs)[0]
  if (!required) return happy
  const next = { ...happy }
  delete next[required.name]
  return next
}

function fillMissingInvalidUseCases(
  workflows: unknown[],
  useCases: Record<string, unknown>[]
): Record<string, unknown>[] {
  const next = [...useCases]
  const usedIds = new Set(
    next.flatMap((useCase) => (asString(useCase.id) ? [asString(useCase.id)] : []))
  )
  for (const workflow of workflows) {
    if (!isRecord(workflow)) continue
    const name = asString(workflow.name)
    if (!name || requiredStartFields(workflow.startInputs).length === 0) continue
    if (next.some((useCase) => useCase.workflow === name && useCase.kind === 'invalid')) continue
    let id = `${name}-invalid`
    let suffix = 2
    while (usedIds.has(id)) {
      id = `${name}-invalid-${suffix}`
      suffix += 1
    }
    usedIds.add(id)
    next.push({
      id,
      title: `${name} missing required input`,
      description: `Invalid path for ${name} omits a required Start field.`,
      workflow: name,
      kind: 'invalid',
      input: invalidInputFromStartInputs(workflow.startInputs),
    })
  }
  return next
}

function normalizeToolsInput(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const tool = asString(item)
      .toLowerCase()
      .replace(/[\s-]+/g, '_')
    if (!tool) return []
    if (tool === 'tables' || tool === 'user_table' || tool === 'workspace_table') return ['table']
    return [tool]
  })
}

function normalizeRecordsInput(value: unknown): unknown[] {
  if (!Array.isArray(value)) return []
  return value.map((entry) => {
    if (!isRecord(entry)) return entry
    const name = asString(entry.name) || asString(entry.table)
    const columns = Array.isArray(entry.columns)
      ? entry.columns.map((column) => {
          if (typeof column === 'string' && column.trim()) {
            return { name: column.trim(), type: 'string', required: true }
          }
          if (!isRecord(column)) return column
          return {
            ...column,
            name: fieldNameOf(column),
            type: normalizeRecordColumnType(column.type) || 'string',
            required: asBoolean(column.required, true),
          }
        })
      : []
    return { ...entry, name, columns }
  })
}

function fillMissingDependsOn(
  workflows: unknown[],
  useCases: Record<string, unknown>[]
): Record<string, unknown>[] {
  const produced = new Map<string, { workflow: string; field: string }>()
  for (const workflow of workflows) {
    if (!isRecord(workflow)) continue
    const workflowName = asString(workflow.name)
    const schema = Array.isArray(workflow.outputSchema) ? workflow.outputSchema : []
    for (const field of schema) {
      if (!isRecord(field)) continue
      const name = asString(field.name)
      if (!workflowName || !name) continue
      const key = compactFieldName(name)
      if (!produced.has(key)) produced.set(key, { workflow: workflowName, field: name })
    }
  }
  const happyByWorkflow = new Map<string, Record<string, unknown>>()
  for (const useCase of useCases) {
    if (useCase.kind === 'invalid') continue
    const workflow = asString(useCase.workflow)
    if (workflow && !happyByWorkflow.has(workflow)) happyByWorkflow.set(workflow, useCase)
  }
  return useCases.map((useCase) => {
    if (useCase.kind === 'invalid' || isRecord(useCase.dependsOn)) return useCase
    const workflow = workflows.find(
      (entry) => isRecord(entry) && asString(entry.name) === asString(useCase.workflow)
    )
    if (!isRecord(workflow) || !Array.isArray(workflow.startInputs)) return useCase
    const bind: Record<string, string> = {}
    let producerWorkflow = ''
    for (const field of workflow.startInputs) {
      if (!isRecord(field) || field.required === false) continue
      const name = asString(field.name)
      const producer = produced.get(compactFieldName(name))
      if (!name || !producer || producer.workflow === asString(workflow.name)) continue
      producerWorkflow = producer.workflow
      bind[name] = producer.field
    }
    const parent = producerWorkflow ? happyByWorkflow.get(producerWorkflow) : undefined
    const caseId = parent ? asString(parent.id) : ''
    if (!caseId || Object.keys(bind).length === 0) return useCase
    return { ...useCase, dependsOn: { caseId, bind } }
  })
}

function fillHappyUseCaseInputs(
  workflows: unknown[],
  useCases: Record<string, unknown>[]
): Record<string, unknown>[] {
  const byName = new Map<string, unknown>()
  for (const workflow of workflows) {
    if (!isRecord(workflow)) continue
    const name = asString(workflow.name)
    if (name) byName.set(name, workflow.startInputs)
  }
  return useCases.map((useCase) => {
    if (useCase.kind === 'invalid') return useCase
    const startInputs = byName.get(asString(useCase.workflow))
    const examples = happyInputFromStartInputs(startInputs)
    const input = isRecord(useCase.input) ? { ...useCase.input } : {}
    for (const [key, value] of Object.entries(examples)) {
      if (input[key] === undefined) input[key] = value
    }
    return { ...useCase, input }
  })
}

/** Turns model or Clarify JSON into the shape compileAgentSpec checks. */
function normalizeAgentSpecInput(value: unknown, inferStyles: boolean): unknown {
  if (!isRecord(value)) return value
  const source = isRecord(value.spec) && !asString(value.outcome) ? value.spec : value
  if (!isRecord(source)) return value
  const tools = normalizeToolsInput(source.tools)
  const workflows = workflowsFromValue(source.workflows).map((workflow) =>
    normalizeWorkflowInput(workflow, tools, inferStyles)
  )
  const workflowNames = workflows.flatMap((workflow) => {
    if (!isRecord(workflow)) return []
    const name = asString(workflow.name)
    return name ? [name] : []
  })
  const useCases = fillMissingDependsOn(
    workflows,
    fillHappyUseCaseInputs(
      workflows,
      fillMissingInvalidUseCases(
        workflows,
        fillMissingHappyUseCases(
          workflows,
          Array.isArray(source.useCases)
            ? source.useCases.map((useCase, index) =>
                normalizeUseCaseInput(useCase, index, workflowNames)
              )
            : []
        )
      )
    )
  )
  return {
    ...source,
    tools,
    workflows,
    useCases,
    records: normalizeRecordsInput(source.records),
  }
}

function hostOf(value: string): string | null {
  try {
    return new URL(value).hostname.toLowerCase()
  } catch {
    return null
  }
}

function isPlaceholderUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return true
  const host = hostOf(value.trim())
  if (!host) return true
  return PLACEHOLDER_HOSTS.has(host) || host.endsWith('.example') || host.endsWith('.invalid')
}

function looksLikeUrlField(field: AgentSpecStartField): boolean {
  const kind = field.kind?.toLowerCase() ?? ''
  const name = field.name.toLowerCase()
  return kind.includes('url') || name.includes('url') || name.includes('link')
}

function parseStartField(
  value: unknown,
  errors: string[],
  workflowName: string
): AgentSpecStartField | null {
  if (!isRecord(value)) {
    errors.push(`Workflow "${workflowName}" has an invalid Start field.`)
    return null
  }
  const name = asString(value.name)
  if (!isSpecFieldName(name)) {
    errors.push(
      `Workflow "${workflowName}" Start field "${name || '?'}" must be a short identifier.`
    )
    return null
  }
  if (name.toLowerCase() === 'user_id') {
    errors.push(`Workflow "${workflowName}" cannot use Start field user_id.`)
    return null
  }
  const type = normalizeFieldType(value.type)
  if (!isFieldType(type)) {
    errors.push(`Workflow "${workflowName}" Start field "${name}" has an invalid type.`)
    return null
  }
  return {
    name,
    type,
    required: asBoolean(value.required, true),
    example: normalizeExample(type, value.example),
    ...(asString(value.kind) ? { kind: asString(value.kind) } : {}),
  }
}

function normalizeExample(type: AgentSpecFieldType, example: unknown): unknown {
  if (type === 'number' && typeof example === 'string' && example.trim()) {
    const parsed = Number(example)
    return Number.isFinite(parsed) ? parsed : example
  }
  if (type === 'boolean' && (example === 'true' || example === 'false')) {
    return example === 'true'
  }
  if (type !== 'object' && type !== 'array') return example
  if (typeof example !== 'string' || !example.trim()) return example
  try {
    return JSON.parse(example) as unknown
  } catch {
    return example
  }
}

function hasUsableExample(field: AgentSpecStartField): boolean {
  const example = field.example
  if (example === undefined || example === null) return false
  if (field.type === 'string') return typeof example === 'string' && example.trim().length > 0
  if (field.type === 'number') return typeof example === 'number' && Number.isFinite(example)
  if (field.type === 'boolean') return typeof example === 'boolean'
  if (field.type === 'object') return isRecord(example)
  if (field.type === 'array') return Array.isArray(example)
  return example !== ''
}

function parseOutputField(
  value: unknown,
  errors: string[],
  workflowName: string
): AgentSpecOutputField | null {
  if (!isRecord(value)) {
    errors.push(`Workflow "${workflowName}" has an invalid output field.`)
    return null
  }
  const name = asString(value.name)
  if (!isSpecFieldName(name)) {
    errors.push(
      `Workflow "${workflowName}" output field "${name || '?'}" must be a short identifier.`
    )
    return null
  }
  const type = normalizeFieldType(value.type)
  if (!isOutputFieldType(type)) {
    errors.push(`Workflow "${workflowName}" output field "${name}" has an invalid type.`)
    return null
  }
  if (looksLikeListName(name) && type !== 'array' && type !== 'object') {
    errors.push(`Workflow "${workflowName}" list field "${name}" must use type array or object.`)
    return null
  }
  return {
    name,
    type,
    required: asBoolean(value.required, true),
  }
}

function normalizeRecordColumnType(value: unknown): unknown {
  const type = normalizeFieldType(value)
  if (type === 'object' || type === 'array' || type === 'files') return 'json'
  if (type === 'timestamp' || type === 'datetime') return 'date'
  return type
}

function parseRecordColumn(
  value: unknown,
  errors: string[],
  tableName: string
): AgentSpecRecordColumn | null {
  if (!isRecord(value)) {
    errors.push(`Record "${tableName}" has an invalid column.`)
    return null
  }
  const name = asString(value.name)
  if (!isSpecFieldName(name)) {
    errors.push(`Record "${tableName}" column "${name || '?'}" must be a short identifier.`)
    return null
  }
  const type = normalizeRecordColumnType(value.type)
  if (!isRecordColumnType(type)) {
    errors.push(`Record "${tableName}" column "${name}" has an invalid type.`)
    return null
  }
  return { name, type, required: asBoolean(value.required, true) }
}

function parseRecord(value: unknown, errors: string[]): AgentSpecRecord | null {
  if (!isRecord(value)) {
    errors.push('A records entry is not an object.')
    return null
  }
  const name = asString(value.name) || asString(value.table)
  if (!isSpecFieldName(name)) {
    errors.push(`Record table "${name || '?'}" must be a short identifier.`)
    return null
  }
  const columns = Array.isArray(value.columns)
    ? value.columns.flatMap((column) => {
        const parsed = parseRecordColumn(column, errors, name)
        return parsed ? [parsed] : []
      })
    : []
  if (columns.length === 0) {
    errors.push(`Record "${name}" needs columns.`)
    return null
  }
  return { name, columns }
}

function specIsChat(spec: { workflows: Array<{ name: string }>; tools: string[] }): boolean {
  if (!specHasTableTools(spec.tools)) return false
  const names = new Set(spec.workflows.map((workflow) => workflow.name))
  return names.has('send_message') || (names.has('create_thread') && names.has('list_threads'))
}

const CHAT_THREADS_COLUMNS = ['thread_id', 'title', 'created_at', 'updated_at'] as const
const CHAT_TURNS_REQUIRED_COLUMNS = [
  'thread_id',
  'turn_index',
  'role',
  'content',
  'created_at',
] as const

function requireChatRecords(records: AgentSpecRecord[], errors: string[]): void {
  const threads = records.find((record) => compactFieldName(record.name).includes('thread'))
  const turns = records.find((record) => compactFieldName(record.name).includes('turn'))
  if (!threads) {
    errors.push('Chat records need a threads table.')
  } else {
    const names = new Set(threads.columns.map((column) => column.name))
    for (const column of CHAT_THREADS_COLUMNS) {
      if (!names.has(column)) errors.push(`Threads table is missing column "${column}".`)
    }
  }
  if (!turns) {
    errors.push('Chat records need a turns table.')
  } else {
    const names = new Set(turns.columns.map((column) => column.name))
    for (const column of CHAT_TURNS_REQUIRED_COLUMNS) {
      if (!names.has(column)) errors.push(`Turns table is missing column "${column}".`)
    }
  }
}

function parseWorkflow(value: unknown, errors: string[]): AgentSpecWorkflow | null {
  if (!isRecord(value)) {
    errors.push('A workflow entry is not an object.')
    return null
  }
  const name = asString(value.name)
  if (!name) {
    errors.push('A workflow is missing its name.')
    return null
  }
  if (!isStyle(value.responseStyle)) {
    errors.push(`Workflow "${name}" is missing a valid response style.`)
    return null
  }
  const outputKind =
    value.outputKind === 'text' ? 'text' : value.outputKind === 'structured' ? 'structured' : null
  if (!outputKind) {
    errors.push(`Workflow "${name}" is missing output kind text or structured.`)
    return null
  }
  const terminal =
    value.terminal === 'Agent' ? 'Agent' : value.terminal === 'Response' ? 'Response' : null
  if (!terminal) {
    errors.push(`Workflow "${name}" is missing terminal Agent or Response.`)
    return null
  }
  const startInputs = Array.isArray(value.startInputs)
    ? value.startInputs.flatMap((field) => {
        const parsed = parseStartField(field, errors, name)
        return parsed ? [parsed] : []
      })
    : []
  const outputSchema =
    outputKind === 'text'
      ? []
      : Array.isArray(value.outputSchema)
        ? value.outputSchema.flatMap((field) => {
            const parsed = parseOutputField(field, errors, name)
            return parsed ? [parsed] : []
          })
        : []
  const replyPath = asString(value.replyPath) || (outputKind === 'text' ? 'content' : '')
  const streamSections = Array.isArray(value.streamSections)
    ? value.streamSections.flatMap((item) => (asString(item) ? [asString(item)] : []))
    : []

  if (outputKind === 'text' && !replyPath) {
    errors.push(`Workflow "${name}" text output needs replyPath.`)
  }
  if (outputKind === 'text' && replyPath && !isSpecFieldName(replyPath)) {
    errors.push(`Workflow "${name}" replyPath must be a short identifier.`)
  }
  if (outputKind === 'structured' && outputSchema.length === 0) {
    errors.push(`Workflow "${name}" structured output needs outputSchema.`)
  }
  if (outputKind === 'text' && terminal !== 'Agent') {
    errors.push(`Workflow "${name}" text output must use an Agent terminal.`)
  }
  if (outputKind === 'structured' && terminal !== 'Response') {
    errors.push(`Workflow "${name}" structured output must use a Response terminal.`)
  }
  if (STREAM_STYLES.has(value.responseStyle) && terminal !== 'Agent' && terminal !== 'Response') {
    errors.push(`Workflow "${name}" stream style needs a streamable terminal.`)
  }
  if (
    value.responseStyle === 'async' &&
    (value.stream === true ||
      value.includeSteps === true ||
      value.includeThinking === true ||
      value.includeToolCalls === true)
  ) {
    errors.push(`Workflow "${name}" cannot combine async with stream flags.`)
  }
  if (outputKind === 'text' && value.responseStyle === 'sync') {
    errors.push(`Workflow "${name}" Agent text output uses stream execute.`)
  }
  if (value.responseStyle === 'stream_thinking' && value.requireThinking === false) {
    errors.push(`Workflow "${name}" stream_thinking requires thinking frames.`)
  }

  for (const field of startInputs) {
    if (field.required && !hasUsableExample(field)) {
      errors.push(`Workflow "${name}" Start field "${field.name}" needs a dummy example.`)
    }
    if (
      field.type === 'files' &&
      field.required &&
      (field.example === undefined || field.example === '')
    ) {
      errors.push(`Workflow "${name}" file field "${field.name}" needs a dummy example.`)
    }
    if (looksLikeUrlField(field) && field.required && isPlaceholderUrl(field.example)) {
      errors.push(`Workflow "${name}" URL field "${field.name}" needs a reachable example URL.`)
    }
  }

  return {
    name,
    nested: value.nested === true,
    startInputs,
    outputKind,
    terminal,
    ...(replyPath ? { replyPath } : {}),
    outputSchema,
    responseStyle: value.responseStyle,
    streamSections,
    requireThinking: value.requireThinking === true || value.responseStyle === 'stream_thinking',
    requireToolCalls: value.requireToolCalls === true || value.includeToolCalls === true,
  }
}

function parseUseCase(
  value: unknown,
  errors: string[],
  workflowNames: Set<string>
): AgentSpecUseCase | null {
  if (!isRecord(value)) {
    errors.push('A use case is not an object.')
    return null
  }
  const title = asString(value.title)
  const workflow = asString(value.workflow)
  if (!title) {
    errors.push('A use case is missing its title.')
    return null
  }
  if (!workflowNames.has(workflow)) {
    errors.push(`Use case "${title}" names unknown workflow "${workflow}".`)
    return null
  }
  const input = isRecord(value.input) ? value.input : {}
  const dependsOn =
    isRecord(value.dependsOn) && asString(value.dependsOn.caseId) && isRecord(value.dependsOn.bind)
      ? {
          caseId: asString(value.dependsOn.caseId),
          bind: Object.fromEntries(
            Object.entries(value.dependsOn.bind).flatMap(([key, path]) =>
              asString(path) ? [[key, asString(path)]] : []
            )
          ),
        }
      : undefined
  return {
    id: asString(value.id) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title,
    description: asString(value.description) || title,
    workflow,
    kind: value.kind === 'invalid' ? 'invalid' : 'happy',
    input,
    ...(dependsOn ? { dependsOn } : {}),
  }
}

/**
 * Compiles untrusted spec JSON.
 * Aliases are normalized first; remaining shape errors fail closed.
 */
export function compileAgentSpec(
  value: unknown,
  options?: AgentSpecCompileOptions
): AgentSpecCompileResult {
  const errors: string[] = []
  const spec = normalizeAgentSpecInput(value, options?.inferStyles !== false)
  if (!isRecord(spec)) return { ok: false, errors: ['Spec is not an object.'] }

  const outcome = asString(spec.outcome)
  const successCriterion = asString(spec.successCriterion)
  const primaryUser = asString(spec.primaryUser)
  if (!outcome) errors.push('Spec is missing outcome.')
  if (!successCriterion) errors.push('Spec is missing successCriterion.')
  if (!primaryUser) errors.push('Spec is missing primaryUser.')

  const tools = Array.isArray(spec.tools)
    ? Array.from(
        new Set(spec.tools.flatMap((item) => (asString(item) ? [asString(item)] : [])))
      ).sort(compareStrings)
    : []

  const workflows = Array.isArray(spec.workflows)
    ? spec.workflows.flatMap((item) => {
        const parsed = parseWorkflow(item, errors)
        return parsed ? [parsed] : []
      })
    : []
  if (workflows.length === 0) errors.push('Spec has no workflows.')

  const names = new Set(workflows.map((workflow) => workflow.name))
  if (names.size !== workflows.length) errors.push('Workflow names must be unique.')

  const useCases = Array.isArray(spec.useCases)
    ? spec.useCases.flatMap((item) => {
        const parsed = parseUseCase(item, errors, names)
        return parsed ? [parsed] : []
      })
    : []
  if (useCases.length === 0) errors.push('Spec has no use cases.')

  const caseIds = new Set(useCases.map((useCase) => useCase.id))
  if (caseIds.size !== useCases.length) errors.push('Use case ids must be unique.')
  for (const useCase of useCases) {
    if (!useCase.dependsOn) continue
    if (!caseIds.has(useCase.dependsOn.caseId)) {
      errors.push(
        `Use case "${useCase.title}" depends on unknown case "${useCase.dependsOn.caseId}".`
      )
    }
  }

  for (const workflow of workflows) {
    if (
      !useCases.some((useCase) => useCase.workflow === workflow.name && useCase.kind === 'happy')
    ) {
      errors.push(`Workflow "${workflow.name}" has no happy-path use case.`)
    }
    if (
      workflow.startInputs.some((field) => field.required) &&
      !useCases.some((useCase) => useCase.workflow === workflow.name && useCase.kind === 'invalid')
    ) {
      errors.push(`Workflow "${workflow.name}" has no invalid-path use case.`)
    }
  }

  for (const useCase of useCases) {
    if (useCase.kind !== 'happy') continue
    const workflow = workflows.find((entry) => entry.name === useCase.workflow)
    if (!workflow) continue
    for (const field of workflow.startInputs) {
      if (!field.required) continue
      if (useCase.input[field.name] === undefined) {
        errors.push(
          `Use case "${useCase.title}" happy-path input is missing required Start field "${field.name}".`
        )
      }
    }
    const checkable = deriveCaseAssertions(workflow, useCase).filter(
      (assertion) => assertion.type !== 'status'
    )
    if (checkable.length === 0) {
      errors.push(`Use case "${useCase.title}" has no checkable assertion.`)
    }
  }

  const records = Array.isArray(spec.records)
    ? spec.records.flatMap((item) => {
        const parsed = parseRecord(item, errors)
        return parsed ? [parsed] : []
      })
    : []
  if (specHasTableTools(tools) && records.length === 0) {
    errors.push('Specs that use tables need an explicit records array.')
  }
  if (specIsChat({ workflows, tools })) {
    requireChatRecords(records, errors)
  }

  const spellings = new Map<string, string>()
  const noteSpelling = (name: string, where: string) => {
    const compact = compactFieldName(name)
    const existing = spellings.get(compact)
    if (existing && existing !== name) {
      errors.push(`Field "${name}" in ${where} must use the same spelling as "${existing}".`)
      return
    }
    if (!existing) spellings.set(compact, name)
  }
  for (const workflow of workflows) {
    for (const field of workflow.startInputs) noteSpelling(field.name, `Start of ${workflow.name}`)
    for (const field of workflow.outputSchema) {
      noteSpelling(field.name, `outputs of ${workflow.name}`)
    }
  }
  for (const useCase of useCases) {
    for (const key of Object.keys(useCase.input)) {
      if (isSpecFieldName(key)) noteSpelling(key, `use case "${useCase.title}"`)
    }
  }
  for (const record of records) {
    for (const column of record.columns) noteSpelling(column.name, `record "${record.name}"`)
  }

  const produced = new Map<string, { workflow: string; field: string }>()
  for (const workflow of workflows) {
    for (const field of workflow.outputSchema) {
      const key = compactFieldName(field.name)
      if (!produced.has(key)) {
        produced.set(key, { workflow: workflow.name, field: field.name })
      }
    }
  }
  for (const useCase of useCases) {
    if (useCase.kind !== 'happy') continue
    const workflow = workflows.find((entry) => entry.name === useCase.workflow)
    if (!workflow) continue
    for (const field of workflow.startInputs) {
      const producer = produced.get(compactFieldName(field.name))
      if (!producer || producer.workflow === workflow.name) continue
      const depends = useCase.dependsOn
      const bound =
        depends &&
        Object.entries(depends.bind).some(
          ([key, path]) =>
            compactFieldName(key) === compactFieldName(field.name) &&
            compactFieldName(path.split('.').pop() ?? path) === compactFieldName(producer.field)
        )
      if (!bound) {
        errors.push(
          `Use case "${useCase.title}" needs dependsOn that binds Start field "${field.name}" from "${producer.workflow}".`
        )
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors }
  return {
    ok: true,
    spec: { outcome, successCriterion, primaryUser, tools, workflows, useCases, records },
  }
}

export function workflowByName(spec: AgentSpec, name: string): AgentSpecWorkflow | undefined {
  return spec.workflows.find((workflow) => workflow.name === name)
}

export function requiredOutputPaths(workflow: AgentSpecWorkflow): string[] {
  if (workflow.outputKind === 'text') return [workflow.replyPath || 'content']
  return workflow.outputSchema.filter((field) => field.required).map((field) => field.name)
}

/** Default assertions the judge runs for one compiled case. */
export function deriveCaseAssertions(
  workflow: AgentSpecWorkflow,
  useCase: AgentSpecUseCase
): AgentSpecAssertion[] {
  if (useCase.kind === 'invalid') {
    return [{ type: 'status', expected: 'non-2xx' }, { type: 'errorShape' }]
  }
  const assertions: AgentSpecAssertion[] = [{ type: 'status', expected: '2xx' }]
  if (STREAM_STYLES.has(workflow.responseStyle)) assertions.push({ type: 'streamFinal' })
  if (workflow.responseStyle === 'stream_steps') {
    assertions.push({ type: 'streamSections', names: workflow.streamSections })
  }
  if (workflow.requireThinking) assertions.push({ type: 'thinkingPresent' })
  if (workflow.requireToolCalls) assertions.push({ type: 'toolCallsPresent' })
  if (workflow.outputKind === 'text') {
    assertions.push({ type: 'reply', path: workflow.replyPath || 'content' })
  } else {
    assertions.push({ type: 'paths', paths: requiredOutputPaths(workflow) })
  }
  if (useCase.dependsOn) assertions.push({ type: 'containsToken' })
  return assertions
}

export function compileHarnessCases(spec: AgentSpec): CompiledHarnessCase[] {
  const compiled: CompiledHarnessCase[] = spec.useCases.flatMap((useCase) => {
    const workflow = workflowByName(spec, useCase.workflow)
    if (!workflow) return []
    return [
      {
        id: useCase.id,
        title: useCase.title,
        description: useCase.description,
        workflowName: useCase.workflow,
        kind: useCase.kind,
        input: useCase.input,
        ...(useCase.dependsOn ? { dependsOn: useCase.dependsOn } : {}),
        assertions: deriveCaseAssertions(workflow, useCase),
        expectedStatus: useCase.kind === 'invalid' ? 'non-2xx' : '2xx',
        expectedResult: useCase.description,
      },
    ]
  })
  const byId = new Map(compiled.map((sample) => [sample.id, sample]))
  const ordered: CompiledHarnessCase[] = []
  const visiting = new Set<string>()
  const visited = new Set<string>()
  const visit = (sample: CompiledHarnessCase) => {
    if (visited.has(sample.id)) return
    if (visiting.has(sample.id)) return
    visiting.add(sample.id)
    const parentId = sample.dependsOn?.caseId
    const parent = parentId ? byId.get(parentId) : undefined
    if (parent) visit(parent)
    visiting.delete(sample.id)
    visited.add(sample.id)
    ordered.push(sample)
  }
  for (const sample of compiled) visit(sample)
  return ordered
}

export type ExecuteEnvelope = {
  stream?: true
  includeSteps?: true
  includeThinking?: true
  includeToolCalls?: true
  async?: true
}

export function executeEnvelopeForStyle(style: AgentSpecStyle): ExecuteEnvelope {
  switch (style) {
    case 'stream':
      return { stream: true, includeToolCalls: true }
    case 'stream_steps':
      return { stream: true, includeSteps: true, includeToolCalls: true }
    case 'stream_thinking':
      return { stream: true, includeThinking: true, includeToolCalls: true }
    case 'async':
      return { async: true }
    default:
      return {}
  }
}

/** Spec envelope plus JSON Render stream/steps when the built graph needs them. */
export function executeEnvelopeForWorkflow(
  workflow: AgentSpecWorkflow,
  graph?: { blocks: unknown; edges: unknown }
): ExecuteEnvelope {
  const envelope = executeEnvelopeForStyle(workflow.responseStyle)
  if (envelope.async) return envelope
  const plan = graph ? planStream(blocksFromRecord(graph.blocks), graph.edges) : null
  const stream = envelope.stream === true || plan?.fields.stream === true
  if (!stream) {
    if (!workflow.requireThinking && !workflow.requireToolCalls) return envelope
    return {
      stream: true,
      includeToolCalls: true,
      ...(workflow.requireThinking ? { includeThinking: true } : {}),
    }
  }
  return {
    stream: true,
    includeToolCalls: true,
    ...(envelope.includeSteps || plan?.fields.includeSteps ? { includeSteps: true } : {}),
    ...(envelope.includeThinking || workflow.requireThinking ? { includeThinking: true } : {}),
  }
}

export function jsonRenderStreamPlan(graph: { blocks: unknown; edges: unknown }): StreamPlan {
  return planStream(blocksFromRecord(graph.blocks), graph.edges)
}

function uniqueNames(values: string[]): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const value of values) {
    const name = value.trim()
    if (!name) continue
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    names.push(name)
  }
  return names
}

/**
 * Overlay JSON Render `/run/steps` section names on a happy-path case after
 * the graph exists. Spec-declared `stream_steps` names stay in the list.
 */
export function withJsonRenderHappyAssertions(
  assertions: AgentSpecAssertion[],
  workflow: AgentSpecWorkflow,
  graph: { blocks: unknown; edges: unknown } | null,
  kind: AgentSpecUseCase['kind']
): AgentSpecAssertion[] {
  if (kind !== 'happy') return assertions
  const envelope = executeEnvelopeForWorkflow(workflow, graph ?? undefined)
  const next = [...assertions]
  if (envelope.stream && !next.some((assertion) => assertion.type === 'streamFinal')) {
    next.push({ type: 'streamFinal' })
  }
  if (
    envelope.stream &&
    workflow.requireToolCalls &&
    !next.some((assertion) => assertion.type === 'toolCallsPresent')
  ) {
    next.push({ type: 'toolCallsPresent' })
  }
  if (!envelope.includeSteps) return next
  if (workflow.responseStyle !== 'stream_steps') return next
  const planned = graph
    ? jsonRenderStreamPlan(graph).sections.flatMap((section) => [section.name, section.slug])
    : []
  const names = uniqueNames([...workflow.streamSections, ...planned])
  if (names.length === 0) return next
  const existing = next.findIndex((assertion) => assertion.type === 'streamSections')
  if (existing === -1) {
    next.push({ type: 'streamSections', names })
    return next
  }
  const current = next[existing]
  if (current?.type !== 'streamSections') return next
  next[existing] = { type: 'streamSections', names: uniqueNames([...current.names, ...names]) }
  return next
}

function markdownTable(headers: string[], rows: string[][]): string {
  const head = `| ${headers.join(' |')} |`
  const sep = `| ${headers.map(() => '---').join(' | ')} |`
  const body = rows.map((row) => `| ${row.join(' | ')} |`).join('\n')
  return [head, sep, body].join('\n')
}

/** Human-readable PRD rendered only from a compiled spec. */
export function renderPrdFromSpec(spec: AgentSpec, agentName: string): string {
  const workflowSections = spec.workflows
    .map((workflow) => {
      const inputs =
        workflow.startInputs.length === 0
          ? 'None'
          : markdownTable(
              ['Field Name', 'Arena Type', 'Kind / Format', 'Required', 'Example Value'],
              workflow.startInputs.map((field) => [
                field.name,
                field.type,
                field.kind ?? '',
                field.required ? 'yes' : 'no',
                typeof field.example === 'string'
                  ? field.example
                  : JSON.stringify(field.example ?? ''),
              ])
            )
      const outputs =
        workflow.outputKind === 'text'
          ? `- **Output kind:** \`text\`\n- **Workflow terminal:** \`Agent\`\n- **Reply path:** \`${workflow.replyPath || 'content'}\``
          : `- **Output kind:** \`structured\`\n- **Workflow terminal:** \`Response\`\n${markdownTable(
              ['Field', 'Type', 'Required'],
              workflow.outputSchema.map((field) => [
                field.name,
                field.type,
                field.required ? 'yes' : 'no',
              ])
            )}`
      return [
        `### ${workflow.name}`,
        workflow.nested ? '- Nested child workflow' : '- Client execute API',
        `- **Response style:** \`${workflow.responseStyle}\``,
        '',
        '**Inputs**',
        inputs,
        '',
        '**Outputs**',
        outputs,
      ].join('\n')
    })
    .join('\n\n')

  const tools =
    spec.tools.length === 0
      ? 'None'
      : markdownTable(
          ['Arena Tool ID / Type'],
          spec.tools.map((tool) => [tool])
        )

  const records =
    spec.records.length === 0
      ? 'None'
      : spec.records
          .map((record) =>
            [
              `### ${record.name}`,
              markdownTable(
                ['Column', 'Type', 'Required'],
                record.columns.map((column) => [
                  column.name,
                  column.type,
                  column.required ? 'yes' : 'no',
                ])
              ),
            ].join('\n')
          )
          .join('\n\n')

  const useCases = spec.useCases
    .map(
      (useCase) =>
        `- **${useCase.title}** (${useCase.workflow}, ${useCase.kind}): ${useCase.description}`
    )
    .join('\n')

  return [
    `# ${agentName} — Agent PRD`,
    '',
    '## 1. Overview',
    `- **One-line summary:** ${spec.outcome}`,
    `- **Measurable goal:** ${spec.successCriterion}`,
    '',
    '## 2. Users & Use Cases',
    `- **Primary user:** ${spec.primaryUser}`,
    useCases,
    '',
    '## 3. Inputs & Outputs',
    workflowSections,
    '',
    '## 4. Trigger & Cadence',
    '- Default trigger: manual / API execute',
    '',
    '## 5. Proposed Workflow & Failure Handling',
    ...spec.workflows.map(
      (workflow) =>
        `- ${workflow.name}: Start → ${workflow.terminal} terminal, style \`${workflow.responseStyle}\``
    ),
    '',
    '## 6. Tools to Be Used, Integrations & Knowledge',
    tools,
    '',
    '## 6b. Records',
    records,
    '',
    '## 7. Autonomy, Guardrails & Privacy',
    '- Autonomy follows the confirmed spec.',
    '',
    '## 8. Interface & Experience',
    '- JSON Render calls the deployed execute API. Graphs that need a timeline stream `includeSteps` and the UI binds `/run/steps`.',
  ].join('\n')
}

export function specFingerprint(spec: unknown, markdown?: string): string {
  const canonical = JSON.stringify({
    spec,
    markdown: markdown ?? '',
  })
  let hash = 0
  for (let i = 0; i < canonical.length; i++) {
    hash = (hash * 31 + canonical.charCodeAt(i)) | 0
  }
  return `${canonical.length}:${hash}`
}

export function extractJsonObject(raw: string): unknown {
  const trimmed = raw
    .trim()
    .replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, '$1')
    .trim()
  try {
    return JSON.parse(trimmed) as unknown
  } catch {
    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')
    if (start < 0 || end <= start) return null
    try {
      return JSON.parse(trimmed.slice(start, end + 1)) as unknown
    } catch {
      return null
    }
  }
}

export function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
}
