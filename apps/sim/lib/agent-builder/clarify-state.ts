import { compileAgentSpec, type AgentSpec } from '@/lib/agent-builder/agent-spec'

export const CLARIFY_STATE_START = '<CLARIFY_STATE>'
export const CLARIFY_STATE_END = '</CLARIFY_STATE>'

export type ClarifyState = {
  outcome: string
  successCriterion: string
  primaryUser: string
  useCases: Array<{ title: string; description: string }>
  workflows: Array<{
    name: string
    startInputs: unknown[]
    outputKind: string
    responseStyle: string
    outputs: unknown
  }>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function extractClarifyState(raw: string): {
  cleanText: string
  state: unknown
} {
  const startIdx = raw.indexOf(CLARIFY_STATE_START)
  if (startIdx === -1) return { cleanText: raw.trim(), state: null }
  const endIdx = raw.indexOf(CLARIFY_STATE_END, startIdx + CLARIFY_STATE_START.length)
  const jsonRaw =
    endIdx === -1
      ? raw.slice(startIdx + CLARIFY_STATE_START.length).trim()
      : raw.slice(startIdx + CLARIFY_STATE_START.length, endIdx).trim()
  const before = raw.slice(0, startIdx).trim()
  const after = endIdx === -1 ? '' : raw.slice(endIdx + CLARIFY_STATE_END.length).trim()
  let state: unknown = null
  try {
    state = JSON.parse(jsonRaw) as unknown
  } catch {
    state = null
  }
  return { cleanText: [before, after].filter(Boolean).join('\n\n'), state }
}

export function mergeClarifyState(previous: unknown, next: unknown): unknown {
  if (!isRecord(next)) return previous
  if (!isRecord(previous)) return next
  return {
    ...previous,
    ...next,
    useCases: Array.isArray(next.useCases) ? next.useCases : previous.useCases,
    workflows: Array.isArray(next.workflows) ? next.workflows : previous.workflows,
  }
}

export function clarifyStateReady(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (!asString(value.outcome) || !asString(value.successCriterion) || !asString(value.primaryUser)) {
    return false
  }
  if (!Array.isArray(value.useCases) || value.useCases.length === 0) return false
  if (!Array.isArray(value.workflows) || value.workflows.length === 0) return false
  for (const useCase of value.useCases) {
    if (!isRecord(useCase) || !asString(useCase.title) || !asString(useCase.description)) return false
  }
  for (const workflow of value.workflows) {
    const normalized = normalizeClarifyWorkflow(workflow)
    if (!asString(normalized.name)) return false
    if (normalized.outputKind !== 'text' && normalized.outputKind !== 'structured') return false
    if (
      (normalized.outputs === undefined || normalized.outputs === null) &&
      !Array.isArray(normalized.outputSchema)
    ) {
      return false
    }
  }
  return true
}

function normalizeClarifyWorkflow(value: unknown): Record<string, unknown> {
  const workflow = isRecord(value) ? value : {}
  const outputKind = workflow.outputKind === 'text' ? 'text' : 'structured'
  return {
    ...workflow,
    startInputs: Array.isArray(workflow.startInputs) ? workflow.startInputs : [],
    terminal: outputKind === 'text' ? 'Agent' : 'Response',
    responseStyle: outputKind === 'text' ? 'stream' : 'sync',
    replyPath:
      typeof workflow.replyPath === 'string'
        ? workflow.replyPath
        : outputKind === 'text'
          ? 'content'
          : undefined,
    outputSchema: Array.isArray(workflow.outputSchema)
      ? workflow.outputSchema
      : Array.isArray(workflow.outputs)
        ? workflow.outputs
        : [],
    streamSections: Array.isArray(workflow.streamSections) ? workflow.streamSections : [],
  }
}

function resolveUseCaseWorkflow(
  record: Record<string, unknown>,
  workflowNames: string[]
): string {
  const named = asString(record.workflow)
  if (named && workflowNames.includes(named)) return named
  const haystack = `${asString(record.title)} ${asString(record.description)}`.toLowerCase()
  const matched = workflowNames.find((name) => haystack.includes(name.toLowerCase()))
  return matched ?? workflowNames[0] ?? ''
}

function happyInputFromStart(startInputs: unknown): Record<string, unknown> {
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

export function specFromClarifyState(value: unknown, tools: string[] = []): AgentSpec | null {
  if (!clarifyStateReady(value) || !isRecord(value)) return null
  const workflows = Array.isArray(value.workflows)
    ? value.workflows.map((item) => normalizeClarifyWorkflow(item))
    : []
  const workflowNames = workflows.flatMap((workflow) => {
    const name = asString(workflow.name)
    return name ? [name] : []
  })
  const useCases = Array.isArray(value.useCases)
    ? value.useCases.map((item, index) => {
        const record = isRecord(item) ? item : {}
        return {
          id: asString(record.id) || `case-${index + 1}`,
          title: record.title,
          description: record.description,
          workflow: resolveUseCaseWorkflow(record, workflowNames),
          kind: record.kind,
          input: record.input,
          dependsOn: record.dependsOn,
        }
      })
    : []
  const usedIds = new Set(useCases.map((useCase) => useCase.id))
  for (const workflow of workflows) {
    const name = asString(workflow.name)
    if (!name) continue
    if (useCases.some((useCase) => useCase.workflow === name && useCase.kind !== 'invalid')) {
      continue
    }
    let id = `${name}-happy`
    let suffix = 2
    while (usedIds.has(id)) {
      id = `${name}-happy-${suffix}`
      suffix += 1
    }
    usedIds.add(id)
    useCases.push({
      id,
      title: name,
      description: `Happy path for ${name}`,
      workflow: name,
      kind: 'happy',
      input: happyInputFromStart(workflow.startInputs),
      dependsOn: undefined,
    })
  }
  const compiled = compileAgentSpec({
    outcome: value.outcome,
    successCriterion: value.successCriterion,
    primaryUser: value.primaryUser,
    tools: Array.isArray(value.tools) ? value.tools : tools,
    workflows,
    useCases,
  })
  return compiled.ok ? compiled.spec : null
}
