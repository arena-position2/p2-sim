import { generateShortId } from '@sim/utils/id'
import {
  type AgentSpec,
  type AgentSpecAssertion,
  type AgentSpecWorkflow,
  type CompiledHarnessCase,
  workflowByName,
} from '@/lib/agent-builder/agent-spec'
import type { HarnessRun } from '@/lib/agent-builder/harness-run'
import { ensureWorkspaceFileFolderPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import { uploadWorkspaceFile } from '@/lib/uploads/contexts/workspace/file-manager'

export type JudgedHarnessCase = {
  passed: boolean
  error: string | null
  expectedStatus: '2xx' | 'non-2xx'
  expectedResult: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** True when the body is the execute failure envelope, not a Response object. */
export function isExecuteFailureEnvelope(value: unknown): boolean {
  if (!isRecord(value) || value.success !== false) return false
  return 'output' in value || 'error' in value || 'executionId' in value
}

function unwrapResponseEnvelope(output: unknown): unknown {
  if (!isRecord(output) || !isRecord(output.data)) return output
  const keys = Object.keys(output)
  if (
    keys.every(
      (key) => key === 'data' || key === 'status' || key === 'headers' || key === 'success'
    )
  ) {
    return output.data
  }
  return output
}

function unwrapOutput(output: unknown): unknown {
  if (!isRecord(output)) return output
  if (typeof output.success === 'boolean' && 'output' in output) {
    return unwrapResponseEnvelope(output.output)
  }
  if (isRecord(output.data) && output.success !== undefined) return output.data
  return unwrapResponseEnvelope(output)
}

function readPath(value: unknown, path: string): unknown {
  const parts = path.split('.').filter(Boolean)
  let current = value
  for (const part of parts) {
    if (!isRecord(current) || !(part in current)) return undefined
    current = current[part]
  }
  return current
}

function bodyContains(value: unknown, token: string): boolean {
  return JSON.stringify(value).includes(token)
}

function isTableAck(value: string): boolean {
  return (
    /\b(inserted|updated|deleted|created)\b/i.test(value) && value.trim().split(/\s+/).length <= 8
  )
}

function sectionKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function sectionSeen(seen: string[], name: string): boolean {
  const want = name.trim().toLowerCase()
  const slug = sectionKey(name)
  return seen.some((section) => {
    const current = section.trim().toLowerCase()
    return current === want || sectionKey(section) === slug
  })
}

export function stampSuiteToken(
  input: Record<string, unknown>,
  token: string
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...input }
  const bag = isRecord(next.input) ? { ...next.input } : next
  for (const [key, value] of Object.entries(bag)) {
    if (typeof value !== 'string' || !value.trim()) continue
    const lower = key.toLowerCase()
    if (lower.includes('url') || lower.includes('link') || /^https?:\/\//i.test(value)) continue
    bag[key] = `${value} ${token}`
  }
  if (isRecord(next.input)) return { ...next, input: bag }
  return bag
}

export function bindDependsOn(
  input: Record<string, unknown>,
  dependsOn: CompiledHarnessCase['dependsOn'],
  obtainedByCaseId: Map<string, unknown>
): { input: Record<string, unknown>; error: string | null } {
  if (!dependsOn) return { input, error: null }
  const source = unwrapOutput(obtainedByCaseId.get(dependsOn.caseId))
  const next: Record<string, unknown> = { ...input }
  const bag = isRecord(next.input) ? { ...next.input } : next
  for (const [field, path] of Object.entries(dependsOn.bind)) {
    const value = readPath(source, path)
    if (value === undefined) {
      return { input, error: `Chained case is missing earlier value "${path}".` }
    }
    bag[field] = value
  }
  if (isRecord(next.input)) return { input: { ...next, input: bag }, error: null }
  return { input: bag, error: null }
}

function looksLikeUrlField(field: AgentSpecWorkflow['startInputs'][number]): boolean {
  const kind = field.kind?.toLowerCase() ?? ''
  const name = field.name.toLowerCase()
  return kind.includes('url') || name.includes('url') || name.includes('link')
}

export async function fillDummyInputs(params: {
  workflow: AgentSpecWorkflow
  sample: CompiledHarnessCase
  workspaceId: string
  userId: string
  agentSlug: string
}): Promise<{ input: Record<string, unknown>; error: string | null }> {
  const input: Record<string, unknown> = { ...params.sample.input }
  const invalid = params.sample.kind === 'invalid'
  for (const field of params.workflow.startInputs) {
    if (!invalid && input[field.name] === undefined) {
      input[field.name] = field.example
    }
    const value = input[field.name]
    if (!invalid && field.required && (value === undefined || value === null || value === '')) {
      return { input, error: `Case is missing required input "${field.name}".` }
    }
    if (!invalid && field.type === 'files') {
      const present = value !== undefined && value !== null && value !== ''
      if (field.required || present) {
        const uploaded = await uploadDummyFile(params)
        input[field.name] = [{ id: uploaded }]
      }
    }
    if (
      !invalid &&
      looksLikeUrlField(field) &&
      field.required &&
      (typeof value !== 'string' || !/^https:\/\//i.test(value))
    ) {
      return { input, error: `Case is missing a reachable URL for "${field.name}".` }
    }
  }
  return { input: { input }, error: null }
}

async function uploadDummyFile(params: {
  workspaceId: string
  userId: string
  agentSlug: string
  workflow: AgentSpecWorkflow
}): Promise<string> {
  const kind =
    params.workflow.startInputs.find((field) => field.type === 'files')?.kind?.toLowerCase() ??
    'txt'
  const folderSegments = ['agent-builder', params.agentSlug, 'harness-fixtures']
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: params.workspaceId,
    userId: params.userId,
    pathSegments: folderSegments,
  })
  const name = `dummy-${generateShortId()}.${kind.includes('csv') ? 'csv' : kind.includes('json') ? 'json' : 'txt'}`
  const body = kind.includes('csv')
    ? 'id,name\n1,sample\n'
    : kind.includes('json')
      ? '{"ok":true}\n'
      : 'Agent Builder dummy file.\n'
  const uploaded = await uploadWorkspaceFile(
    params.workspaceId,
    params.userId,
    Buffer.from(body, 'utf-8'),
    name,
    'text/plain',
    { folderId, notifyWorkspaceChange: true }
  )
  return uploaded.id
}

export function judgeCompiledHarnessCase(params: {
  sample: CompiledHarnessCase
  run: HarnessRun
  liveToken?: string
}): JudgedHarnessCase {
  const expectedStatus = params.sample.expectedStatus
  const expectedResult = params.sample.expectedResult
  const obtained2xx =
    params.run.statusCode >= 200 &&
    params.run.statusCode < 300 &&
    !isExecuteFailureEnvelope(params.run.output)
  const output = unwrapOutput(params.run.output)

  const fail = (error: string): JudgedHarnessCase => ({
    passed: false,
    error,
    expectedStatus,
    expectedResult,
  })

  if (params.run.error === 'The harness did not run this case.') {
    return fail(params.run.error)
  }

  if (params.sample.expectedStatus === '2xx' && params.run.error) {
    return fail(params.run.error)
  }

  for (const assertion of params.sample.assertions) {
    const result = applyAssertion(assertion, {
      obtained2xx,
      output,
      run: params.run,
      liveToken: params.liveToken,
    })
    if (result) return fail(result)
  }

  return { passed: true, error: null, expectedStatus, expectedResult }
}

function applyAssertion(
  assertion: AgentSpecAssertion,
  ctx: {
    obtained2xx: boolean
    output: unknown
    run: HarnessRun
    liveToken?: string
  }
): string | null {
  switch (assertion.type) {
    case 'status':
      if (assertion.expected === '2xx' && !ctx.obtained2xx) {
        return ctx.run.outputBody.trim() || `HTTP ${ctx.run.statusCode}`
      }
      if (assertion.expected === 'non-2xx' && ctx.obtained2xx) {
        return 'Invalid case returned HTTP 2xx.'
      }
      return null
    case 'paths': {
      const missing = assertion.paths.filter((path) => readPath(ctx.output, path) === undefined)
      return missing.length > 0 ? `Missing output paths: ${missing.join(', ')}` : null
    }
    case 'reply': {
      const reply =
        readPath(ctx.output, assertion.path) ??
        (isRecord(ctx.output) ? ctx.output.content : undefined) ??
        (isRecord(ctx.output) && isRecord(ctx.output.output)
          ? ctx.output.output.content
          : undefined)
      if (typeof reply !== 'string' || !reply.trim())
        return 'Happy-path case did not return a reply.'
      if (isTableAck(reply)) return 'Happy-path case returned a table acknowledgement.'
      return null
    }
    case 'containsToken':
      if (!ctx.liveToken || !bodyContains(ctx.output, ctx.liveToken)) {
        return 'Chained case did not return the earlier live token.'
      }
      return null
    case 'errorShape':
      if (
        ctx.obtained2xx &&
        !(isRecord(ctx.run.output) && (ctx.run.output.success === false || ctx.run.output.error))
      ) {
        return 'Invalid case did not return an error shape.'
      }
      return null
    case 'streamFinal':
      if (ctx.run.error) return ctx.run.error
      if (ctx.output === undefined || isExecuteFailureEnvelope(ctx.run.output)) {
        return 'Stream ended without a final body.'
      }
      return null
    case 'streamSections': {
      const missing = assertion.names.filter((name) => !sectionSeen(ctx.run.streamSections, name))
      return missing.length > 0 ? `Stream missing JSON Render steps: ${missing.join(', ')}` : null
    }
    case 'thinkingPresent':
      return ctx.run.thinkingSeen ? null : 'stream_thinking produced no thinking frames.'
    case 'toolCallsPresent':
      return ctx.run.toolCallsSeen ? null : 'Execute stream produced no tool-call frames.'
    default:
      return null
  }
}

export function workflowForCase(spec: AgentSpec, sample: CompiledHarnessCase): AgentSpecWorkflow {
  const workflow = workflowByName(spec, sample.workflowName)
  if (!workflow) {
    throw new Error(`Spec has no workflow for case "${sample.title}".`)
  }
  return workflow
}
