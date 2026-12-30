import { db } from '@sim/db'
import { workflowBlocks, workflowEdges } from '@sim/db/schema'
import { compareStrings } from '@sim/utils/string'
import { eq, inArray } from 'drizzle-orm'
import {
  type AgentSpec,
  type AgentSpecRecord,
  type AgentSpecWorkflow,
  jsonRenderStreamPlan,
  requiredOutputPaths,
  specHasTableTools,
} from '@/lib/agent-builder/agent-spec'
import { parseResponseEditorObject } from '@/lib/agent-builder/coerce-response-editor-mode'
import { STAMP_BLOCK_NAMES, stampedAgentHasThinking } from '@/lib/agent-builder/graph-stamp'
import {
  assignOwnedWorkflowsToSpecApis,
  loadActiveAgentWorkflows,
} from '@/lib/agent-builder/linked-workflows'
import {
  collectStartFieldRefs,
  listStartFields,
  loadStartInputFormat,
} from '@/lib/agent-builder/start-execute-input'
import {
  evaluateTerminalOutputPolicy,
  responseBlockHasConfiguredBody,
  type TerminalOutputPolicyCheck,
} from '@/lib/agent-builder/terminal-output-policy'
import { isBareWorkflowShell } from '@/lib/agent-builder/workflow-shell'
import { getTableById } from '@/lib/table/service'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import { START_BLOCK_RESERVED_FIELDS } from '@/lib/workflows/types'

export type GraphGateIssue = {
  workflowId: string
  name: string
  issues: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function subBlockValue(subBlocks: unknown, id: string): unknown {
  if (!isRecord(subBlocks)) return undefined
  const entry = subBlocks[id]
  if (!isRecord(entry)) return undefined
  return entry.value
}

function normalizeName(value: string): string {
  return value.trim().toLowerCase()
}

function responseDataKeys(subBlocks: unknown): Set<string> {
  const parsed = parseResponseEditorObject(subBlockValue(subBlocks, 'data'))
  if (parsed) return new Set(Object.keys(parsed))
  const builder = parseResponseEditorObject(subBlockValue(subBlocks, 'builderData'))
  if (builder) return new Set(Object.keys(builder))
  const builderData = subBlockValue(subBlocks, 'builderData')
  if (Array.isArray(builderData)) {
    return new Set(
      builderData.flatMap((item) =>
        isRecord(item) && typeof item.name === 'string' && item.name.trim()
          ? [item.name.trim()]
          : []
      )
    )
  }
  return new Set()
}

function agentHasConfiguredTools(blocks: Array<{ type: string; subBlocks: unknown }>): boolean {
  return blocks.some((block) => {
    if (block.type !== 'agent') return false
    const tools = subBlockValue(block.subBlocks, 'tools')
    return Array.isArray(tools) && tools.length > 0
  })
}

async function checkTerminalOutputPolicy(
  workflowId: string,
  expected: AgentSpecWorkflow['outputKind']
): Promise<TerminalOutputPolicyCheck> {
  const [blocks, edges] = await Promise.all([
    db
      .select({
        id: workflowBlocks.id,
        type: workflowBlocks.type,
        name: workflowBlocks.name,
        enabled: workflowBlocks.enabled,
        subBlocks: workflowBlocks.subBlocks,
      })
      .from(workflowBlocks)
      .where(eq(workflowBlocks.workflowId, workflowId)),
    db
      .select({
        sourceBlockId: workflowEdges.sourceBlockId,
        targetBlockId: workflowEdges.targetBlockId,
      })
      .from(workflowEdges)
      .where(eq(workflowEdges.workflowId, workflowId)),
  ])

  return evaluateTerminalOutputPolicy(blocks, edges, expected)
}

const TABLE_COLUMN_REF = /(?:conversationId|createdAt|updatedAt|threadId|turnIndex)/g

function historyBlockNames(workflowName: string): string[] {
  if (workflowName === 'create_thread') {
    return [STAMP_BLOCK_NAMES.buildThread, STAMP_BLOCK_NAMES.saveThread]
  }
  if (workflowName === 'send_message') {
    return [
      STAMP_BLOCK_NAMES.loadThread,
      STAMP_BLOCK_NAMES.loadTurns,
      STAMP_BLOCK_NAMES.saveUserTurn,
      STAMP_BLOCK_NAMES.saveAssistantTurn,
    ]
  }
  if (workflowName === 'list_threads') return [STAMP_BLOCK_NAMES.listThreads]
  if (workflowName === 'get_thread') {
    return [STAMP_BLOCK_NAMES.loadThread, STAMP_BLOCK_NAMES.loadTurns]
  }
  return []
}

function collectColumnRefs(value: unknown, refs: Set<string>): void {
  if (typeof value === 'string') {
    for (const match of value.matchAll(TABLE_COLUMN_REF)) refs.add(match[0])
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectColumnRefs(item, refs)
    return
  }
  if (!isRecord(value)) return
  for (const nested of Object.values(value)) collectColumnRefs(nested, refs)
}

async function gateOneWorkflow(
  workflowId: string,
  expected: AgentSpecWorkflow,
  records: AgentSpecRecord[]
): Promise<string[]> {
  const issues: string[] = []
  if (await isBareWorkflowShell(workflowId)) {
    issues.push('The graph is still a Start-only shell.')
    return issues
  }

  const startFields = listStartFields(await loadStartInputFormat(workflowId))
  const startByName = new Map(startFields.map((field) => [field.name, field]))
  const expectedNames = new Set(expected.startInputs.map((field) => field.name))
  for (const field of expected.startInputs) {
    const actual = startByName.get(field.name)
    if (!actual) {
      issues.push(`Start is missing field "${field.name}".`)
      continue
    }
    const expectedType = field.type === 'files' ? 'files' : field.type
    const actualType = actual.type === 'file[]' ? 'files' : actual.type
    if (actualType !== expectedType) {
      issues.push(`Start field "${field.name}" type is ${actualType}, expected ${expectedType}.`)
    }
    if (actual.required !== field.required) {
      issues.push(
        `Start field "${field.name}" required is ${String(actual.required)}, expected ${String(field.required)}.`
      )
    }
  }
  for (const field of startFields) {
    if (!expectedNames.has(field.name)) {
      issues.push(`Start has extra field "${field.name}".`)
    }
  }

  const blocks = await db
    .select({
      id: workflowBlocks.id,
      type: workflowBlocks.type,
      name: workflowBlocks.name,
      subBlocks: workflowBlocks.subBlocks,
    })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  const allowedStartRefs = new Set([
    ...startFields.map((field) => field.name),
    ...START_BLOCK_RESERVED_FIELDS,
  ])
  for (const ref of collectStartFieldRefs(blocks)) {
    if (!allowedStartRefs.has(ref)) {
      issues.push(`Graph references Start field "${ref}", which is not on Start.`)
    }
  }

  const terminal = await checkTerminalOutputPolicy(workflowId, expected.outputKind)
  if (!terminal.ok) issues.push(...terminal.issues)

  if (expected.outputKind === 'structured') {
    const response = blocks.find((block) => block.type === 'response')
    if (!response || !responseBlockHasConfiguredBody(response.subBlocks)) {
      issues.push('Structured terminal Response needs a non-empty Editor JSON body.')
    } else {
      const keys = responseDataKeys(response.subBlocks)
      const missing = requiredOutputPaths(expected).filter((path) => !keys.has(path))
      if (missing.length > 0) {
        issues.push(`Response JSON is missing spec output keys: ${missing.join(', ')}.`)
      }
    }
  }
  if (expected.outputKind === 'text' && !blocks.some((block) => block.type === 'agent')) {
    issues.push('Agent text output requires an Agent block.')
  }
  if (expected.outputKind === 'text' && blocks.some((block) => block.type === 'response')) {
    issues.push('Text output cannot wrap the Agent reply in a Response.')
  }

  const specColumns = new Set(
    records.flatMap((record) => record.columns.map((column) => column.name))
  )
  for (const block of blocks) {
    if (block.type !== 'table' && block.type !== 'table_v2') continue
    const tableId =
      subBlockValue(block.subBlocks, 'tableSelector') ??
      subBlockValue(block.subBlocks, 'manualTableId') ??
      subBlockValue(block.subBlocks, 'tableId')
    if (typeof tableId !== 'string' || !tableId.trim()) {
      issues.push(`Table block "${block.name}" has no table id.`)
      continue
    }
    const table = await getTableById(tableId)
    if (!table) {
      issues.push(`Table block "${block.name}" binds a missing table.`)
      continue
    }
    const columnNames = new Set(table.schema.columns.map((column) => column.name))
    const payload = [
      subBlockValue(block.subBlocks, 'data'),
      subBlockValue(block.subBlocks, 'filter'),
      subBlockValue(block.subBlocks, 'rows'),
    ]
    for (const value of payload) {
      if (typeof value !== 'string' || !value.trim()) continue
      const keys = [...value.matchAll(/"([A-Za-z_][A-Za-z0-9_]*)"\s*:/g)].map((match) => match[1])
      const fieldMatch = /"field"\s*:\s*"([A-Za-z_][A-Za-z0-9_]*)"/.exec(value)
      if (fieldMatch?.[1]) keys.push(fieldMatch[1])
      for (const key of keys) {
        if (key === 'field' || key === 'op' || key === 'value' || key === 'all' || key === 'any') {
          continue
        }
        if (!columnNames.has(key)) {
          issues.push(`Table block "${block.name}" uses column "${key}" that is not on the table.`)
        }
      }
    }
  }

  if (specColumns.size > 0) {
    const staleRefs = new Set<string>()
    for (const block of blocks) collectColumnRefs(block.subBlocks, staleRefs)
    for (const ref of staleRefs) {
      if (!specColumns.has(ref)) {
        issues.push(`Graph reads table column "${ref}" that is not a spec column name.`)
      }
    }
  }

  const requiredHistory = historyBlockNames(expected.name)
  const blockNames = new Set(blocks.map((block) => block.name.trim().toLowerCase()))
  for (const name of requiredHistory) {
    if (!blockNames.has(name.toLowerCase())) {
      issues.push(`History API is missing stamped block "${name}".`)
    }
  }

  const blockTypes = new Set(blocks.map((block) => block.type))
  if (
    (expected.responseStyle === 'stream_thinking' || expected.requireThinking) &&
    !blockTypes.has('agent')
  ) {
    issues.push('Thinking frames require an Agent block.')
  }
  if (
    (expected.responseStyle === 'stream_thinking' || expected.requireThinking) &&
    !stampedAgentHasThinking(blocks)
  ) {
    issues.push('Thinking frames require the Agent thinking level to be on.')
  }
  if (expected.requireToolCalls && !agentHasConfiguredTools(blocks)) {
    issues.push('Tool-call frames require an Agent block with configured tools.')
  }
  const names = new Set(blocks.map((block) => normalizeName(block.name)))
  if (expected.responseStyle === 'stream_steps') {
    const workBlocks = blocks.filter(
      (block) =>
        block.type !== 'response' &&
        block.type !== 'starter' &&
        block.type !== 'start' &&
        block.type !== 'start_trigger'
    )
    if (workBlocks.length === 0) {
      issues.push('stream_steps needs at least one intermediate block besides Start and Response.')
    }
    for (const section of expected.streamSections) {
      if (!names.has(normalizeName(section))) {
        issues.push(`stream_steps is missing declared block "${section}".`)
      }
    }
  }
  const loaded = await loadWorkflowFromNormalizedTables(workflowId)
  if (loaded) {
    const plan = jsonRenderStreamPlan({ blocks: loaded.blocks, edges: loaded.edges })
    if (plan.fields.includeSteps) {
      for (const section of plan.sections) {
        if (!names.has(normalizeName(section.name))) {
          issues.push(`JSON Render step "${section.name}" is missing from the graph.`)
        }
      }
    }
  }

  return issues
}

export async function collectSpecGraphIssues(params: {
  spec: AgentSpec
  workspaceId: string
  primaryWorkflowId: string
  workflowIds: string[]
}): Promise<GraphGateIssue[]> {
  const owned = await loadActiveAgentWorkflows(params.workspaceId, [
    params.primaryWorkflowId,
    ...params.workflowIds,
  ])
  const assigned = assignOwnedWorkflowsToSpecApis(
    params.spec.workflows.map((workflow) => workflow.name),
    owned,
    params.primaryWorkflowId
  )
  const issues: GraphGateIssue[] = []

  for (const workflow of owned) {
    const specName = assigned.find((entry) => entry.workflowId === workflow.id)?.specName
    const expected = params.spec.workflows.find((entry) => entry.name === specName)
    if (!expected) {
      issues.push({
        workflowId: workflow.id,
        name: workflow.name,
        issues: [`Workflow "${workflow.name}" is not declared in the spec.`],
      })
      continue
    }
    const workflowIssues = await gateOneWorkflow(workflow.id, expected, params.spec.records)
    if (workflowIssues.length > 0) {
      issues.push({ workflowId: workflow.id, name: workflow.name, issues: workflowIssues })
    }
  }

  const ownedIds = owned.map((workflow) => workflow.id)
  if (ownedIds.length > 0 && params.spec.tools.length > 0) {
    const allBlocks = await db
      .select({
        type: workflowBlocks.type,
        subBlocks: workflowBlocks.subBlocks,
      })
      .from(workflowBlocks)
      .where(inArray(workflowBlocks.workflowId, ownedIds))
    const blockTypes = new Set(allBlocks.map((block) => block.type))
    const missingTools = params.spec.tools.flatMap((tool) => {
      if (tool === 'agent' || tool === 'table' || tool === 'table_v2' || tool === 'workflow') {
        return []
      }
      const present =
        blockTypes.has(tool) ||
        allBlocks.some((block) => {
          const tools = subBlockValue(block.subBlocks, 'tools')
          return Array.isArray(tools) && tools.some((item) => isRecord(item) && item.type === tool)
        })
      return present ? [] : [`Required tool "${tool}" is missing from the owned graphs.`]
    })
    if (missingTools.length > 0) {
      issues.push({
        workflowId: params.primaryWorkflowId,
        name: owned[0]?.name ?? 'Owned workflows',
        issues: missingTools,
      })
    }
    if (specHasTableTools(params.spec.tools) && params.spec.records.length === 0) {
      issues.push({
        workflowId: params.primaryWorkflowId,
        name: owned[0]?.name ?? 'Owned workflows',
        issues: ['Spec tables need an explicit records schema.'],
      })
    }
  }

  for (const specWorkflow of params.spec.workflows) {
    const built = assigned.some((entry) => entry.specName === specWorkflow.name)
    if (!built) {
      issues.push({
        workflowId: params.primaryWorkflowId,
        name: specWorkflow.name,
        issues: [`Spec workflow "${specWorkflow.name}" has not been built.`],
      })
    }
  }

  return issues
}

export async function ownedGraphHash(workflowIds: string[]): Promise<string> {
  const parts: string[] = []
  for (const workflowId of workflowIds) {
    const state = await loadWorkflowFromNormalizedTables(workflowId)
    if (!state) {
      parts.push(`${workflowId}:missing`)
      continue
    }
    const blocks = Object.values(state.blocks)
      .map((block) => ({
        id: block.id,
        type: block.type,
        name: block.name,
        subBlocks: block.subBlocks,
      }))
      .sort((a, b) => compareStrings(a.id, b.id))
    const edges = [...state.edges]
      .map((edge) => `${edge.source}->${edge.target}`)
      .sort(compareStrings)
    parts.push(JSON.stringify({ workflowId, blocks, edges }))
  }
  const canonical = parts.join('|')
  let hash = 0
  for (let i = 0; i < canonical.length; i++) {
    hash = (hash * 31 + canonical.charCodeAt(i)) | 0
  }
  return `${canonical.length}:${hash}`
}
