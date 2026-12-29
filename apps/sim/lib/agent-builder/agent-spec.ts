import { compareStrings } from '@sim/utils/string'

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

export type AgentSpecStartField = {
  name: string
  type: AgentSpecFieldType
  required: boolean
  example: unknown
  kind?: string
}

export type AgentSpecOutputField = {
  name: string
  type: string
  required: boolean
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
}

export type AgentSpec = {
  outcome: string
  successCriterion: string
  primaryUser: string
  tools: string[]
  workflows: AgentSpecWorkflow[]
  useCases: AgentSpecUseCase[]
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

export type AgentSpecCompileResult =
  | { ok: true; spec: AgentSpec }
  | { ok: false; errors: string[] }

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/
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

function normalizeFieldType(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const type = value.trim().toLowerCase()
  if (type === 'file' || type === 'files' || type === 'file[]') return 'files'
  return type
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
  if (!IDENTIFIER.test(name)) {
    errors.push(`Workflow "${workflowName}" Start field "${name || '?'}" is not an identifier.`)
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

function parseOutputField(value: unknown): AgentSpecOutputField | null {
  if (!isRecord(value)) return null
  const name = asString(value.name)
  if (!IDENTIFIER.test(name)) return null
  return {
    name,
    type: asString(value.type) || 'string',
    required: asBoolean(value.required, true),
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
  const outputSchema = Array.isArray(value.outputSchema)
    ? value.outputSchema.flatMap((field) => {
        const parsed = parseOutputField(field)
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
  if (value.responseStyle === 'stream_steps' && streamSections.length === 0) {
    errors.push(`Workflow "${name}" stream_steps needs declared section names.`)
  }
  if (
    value.responseStyle === 'async' &&
    (value.stream === true || value.includeSteps === true || value.includeThinking === true)
  ) {
    errors.push(`Workflow "${name}" cannot combine async with stream flags.`)
  }

  if (outputKind === 'structured' && value.responseStyle !== 'sync') {
    errors.push(`Workflow "${name}" structured Response output uses sync execute.`)
  }
  if (outputKind === 'text' && value.responseStyle !== 'stream') {
    errors.push(`Workflow "${name}" Agent text output uses stream execute.`)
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

/** Compiles untrusted spec JSON. Shape errors fail closed. */
export function compileAgentSpec(value: unknown): AgentSpecCompileResult {
  const errors: string[] = []
  if (!isRecord(value)) return { ok: false, errors: ['Spec is not an object.'] }

  const outcome = asString(value.outcome)
  const successCriterion = asString(value.successCriterion)
  const primaryUser = asString(value.primaryUser)
  if (!outcome) errors.push('Spec is missing outcome.')
  if (!successCriterion) errors.push('Spec is missing successCriterion.')
  if (!primaryUser) errors.push('Spec is missing primaryUser.')

  const tools = Array.isArray(value.tools)
    ? Array.from(
        new Set(value.tools.flatMap((item) => (asString(item) ? [asString(item)] : [])))
      ).sort(compareStrings)
    : []

  const workflows = Array.isArray(value.workflows)
    ? value.workflows.flatMap((item) => {
        const parsed = parseWorkflow(item, errors)
        return parsed ? [parsed] : []
      })
    : []
  if (workflows.length === 0) errors.push('Spec has no workflows.')

  const names = new Set(workflows.map((workflow) => workflow.name))
  if (names.size !== workflows.length) errors.push('Workflow names must be unique.')

  const useCases = Array.isArray(value.useCases)
    ? value.useCases.flatMap((item) => {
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
      errors.push(`Use case "${useCase.title}" depends on unknown case "${useCase.dependsOn.caseId}".`)
    }
  }

  for (const workflow of workflows) {
    if (!useCases.some((useCase) => useCase.workflow === workflow.name && useCase.kind === 'happy')) {
      errors.push(`Workflow "${workflow.name}" has no happy-path use case.`)
    }
  }

  for (const useCase of useCases) {
    if (useCase.kind !== 'happy') continue
    const workflow = workflows.find((entry) => entry.name === useCase.workflow)
    if (!workflow) continue
    const checkable = deriveCaseAssertions(workflow, useCase).filter(
      (assertion) => assertion.type !== 'status'
    )
    if (checkable.length === 0) {
      errors.push(`Use case "${useCase.title}" has no checkable assertion.`)
    }
  }

  if (errors.length > 0) return { ok: false, errors }
  return {
    ok: true,
    spec: { outcome, successCriterion, primaryUser, tools, workflows, useCases },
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
  if (workflow.outputKind === 'text') {
    assertions.push({ type: 'reply', path: workflow.replyPath || 'content' })
  } else {
    assertions.push({ type: 'paths', paths: requiredOutputPaths(workflow) })
  }
  if (useCase.dependsOn) assertions.push({ type: 'containsToken' })
  return assertions
}

export function compileHarnessCases(spec: AgentSpec): CompiledHarnessCase[] {
  return spec.useCases.flatMap((useCase) => {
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
}

export function executeEnvelopeForStyle(style: AgentSpecStyle): {
  stream?: true
  includeSteps?: true
  includeThinking?: true
  async?: true
} {
  switch (style) {
    case 'stream':
      return { stream: true }
    case 'stream_steps':
      return { stream: true, includeSteps: true }
    case 'stream_thinking':
      return { stream: true, includeThinking: true }
    case 'async':
      return { async: true }
    default:
      return {}
  }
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
    '## 7. Autonomy, Guardrails & Privacy',
    '- Autonomy follows the confirmed spec.',
    '',
    '## 8. Interface & Experience',
    '- JSON Render is out of this slice. The product is the deployed execute API.',
  ].join('\n')
}

export function specFingerprint(spec: AgentSpec, markdown?: string): string {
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
  const trimmed = raw.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, '$1').trim()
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
