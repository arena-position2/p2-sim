import type { SessionPrincipal } from '@sim/auth/principal'
import { generateId } from '@sim/utils/id'
import type { BlockState, WorkflowState } from '@sim/workflow-types/workflow'
import type { Edge } from '@xyflow/react'
import {
  type AgentSpec,
  type AgentSpecRecord,
  type AgentSpecWorkflow,
  specHasTableTools,
} from '@/lib/agent-builder/agent-spec'
import { parseResponseEditorObject } from '@/lib/agent-builder/coerce-response-editor-mode'
import {
  assignOwnedWorkflowsToSpecApis,
  loadActiveAgentWorkflows,
} from '@/lib/agent-builder/linked-workflows'
import { syncStartInputFormatFromSpec } from '@/lib/agent-builder/start-execute-input'
import { isBareWorkflowShell } from '@/lib/agent-builder/workflow-shell'
import { createTableUseCase, listTableDefinitionsUseCase } from '@/lib/table/application/tables'
import { TABLE_LIMITS } from '@/lib/table/constants'
import type { ColumnDefinition, TableDefinition, TableSchema } from '@/lib/table/types'
import {
  loadWorkflowFromNormalizedTables,
  saveWorkflowToNormalizedTables,
} from '@/lib/workflows/persistence/utils'
import { isInputDefinitionTrigger } from '@/lib/workflows/triggers/input-definition-triggers'
import { getBlock } from '@/blocks/registry'
import { getPlatformDefaultAgentModel } from '@/providers/models'

export const STAMP_BLOCK_NAMES = {
  buildThread: 'Build Thread',
  saveThread: 'Save Thread',
  loadThread: 'Load Thread',
  loadTurns: 'Load Turns',
  saveUserTurn: 'Save User Turn',
  saveAssistantTurn: 'Save Assistant Turn',
  listThreads: 'List Threads',
  agent: 'Agent',
  response: 'Response',
} as const

export type StampTableIds = Record<string, string>

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function compact(value: string): string {
  return value.replace(/[_-]/g, '').toLowerCase()
}

function blockRef(name: string): string {
  return name.toLowerCase().replace(/[\s.]+/g, '')
}

function subBlock(
  id: string,
  type: BlockState['subBlocks'][string]['type'],
  value: BlockState['subBlocks'][string]['value']
): BlockState['subBlocks'][string] {
  return { id, type, value }
}

function makeBlock(params: {
  type: string
  name: string
  x: number
  subBlocks: BlockState['subBlocks']
}): BlockState {
  const config = getBlock(params.type)
  return {
    id: generateId(),
    type: params.type,
    name: params.name,
    position: { x: params.x, y: 160 },
    subBlocks: params.subBlocks,
    outputs: (config?.outputs ?? {}) as BlockState['outputs'],
    enabled: true,
  }
}

function makeEdge(source: string, target: string): Edge {
  return { id: generateId(), source, target }
}

function tableBlockType(spec: AgentSpec): string {
  return spec.tools.includes('table_v2') ? 'table_v2' : 'table'
}

function ownedTableName(agentId: string, recordName: string): string {
  const compactId = agentId.replace(/-/g, '')
  const name = `ab_${compactId}_${recordName}`
  return name.slice(0, TABLE_LIMITS.MAX_TABLE_NAME_LENGTH)
}

function recordSchema(record: AgentSpecRecord): TableSchema {
  const columns: ColumnDefinition[] = record.columns.map((column) => ({
    name: column.name,
    type: column.type,
    required: column.required,
  }))
  return { columns }
}

function tableHasSpecColumns(table: TableDefinition, record: AgentSpecRecord): boolean {
  const names = new Set(table.schema.columns.map((column) => column.name))
  return record.columns.every((column) => names.has(column.name))
}

function findRecord(spec: AgentSpec, hint: 'thread' | 'turn'): AgentSpecRecord | undefined {
  return spec.records.find((record) => compact(record.name).includes(hint))
}

function isChatSpec(spec: AgentSpec): boolean {
  if (!specHasTableTools(spec.tools)) return false
  const names = new Set(spec.workflows.map((workflow) => workflow.name))
  return names.has('send_message') || (names.has('create_thread') && names.has('list_threads'))
}

function startContentRef(workflow: AgentSpecWorkflow): string {
  const preferred = workflow.startInputs.find((field) =>
    ['content', 'message', 'prompt', 'input', 'text'].includes(field.name)
  )
  if (preferred) return `<start.${preferred.name}>`
  const first = workflow.startInputs.find((field) => field.type !== 'files')
  return first ? `<start.${first.name}>` : '<start.input>'
}

function startThreadRef(workflow: AgentSpecWorkflow): string {
  const field = workflow.startInputs.find((item) => compact(item.name) === 'threadid')
  return field ? `<start.${field.name}>` : '<start.thread_id>'
}

function threadQueryFilter(spec: AgentSpec, threadRef: string): string {
  if (spec.tools.includes('table_v2')) {
    return JSON.stringify({ field: 'thread_id', op: 'eq', value: threadRef })
  }
  return JSON.stringify({ thread_id: threadRef })
}

function findBlock(state: WorkflowState, name: string): BlockState | undefined {
  return Object.values(state.blocks).find(
    (block) => block.name.trim().toLowerCase() === name.trim().toLowerCase()
  )
}

function startBlock(state: WorkflowState): BlockState | undefined {
  return Object.values(state.blocks).find((block) => isInputDefinitionTrigger(block.type))
}

function bindTable(block: BlockState, tableId: string): void {
  block.subBlocks.tableSelector = subBlock('tableSelector', 'table-selector', tableId)
  block.subBlocks.manualTableId = subBlock('manualTableId', 'short-input', tableId)
}

function nextX(state: WorkflowState): number {
  const xs = Object.values(state.blocks).map((block) => block.position.x)
  return (xs.length > 0 ? Math.max(...xs) : 80) + 280
}

function ensureEdge(state: WorkflowState, source: string, target: string): void {
  if (state.edges.some((edge) => edge.source === source && edge.target === target)) return
  state.edges.push(makeEdge(source, target))
}

function putBlock(state: WorkflowState, block: BlockState): BlockState {
  state.blocks[block.id] = block
  return block
}

function ensureAgentBlock(
  state: WorkflowState,
  workflow: AgentSpecWorkflow,
  prompt: string
): BlockState {
  const existing = Object.values(state.blocks).find((block) => block.type === 'agent')
  if (existing) {
    if (workflow.requireThinking || workflow.responseStyle === 'stream_thinking') {
      existing.subBlocks.thinkingLevel = subBlock('thinkingLevel', 'combobox', 'high')
    }
    return existing
  }
  const agent = makeBlock({
    type: 'agent',
    name: STAMP_BLOCK_NAMES.agent,
    x: nextX(state),
    subBlocks: {
      messages: subBlock(
        'messages',
        'messages-input',
        JSON.stringify([
          { role: 'system', content: 'Reply to the caller using the workflow inputs and history.' },
          { role: 'user', content: prompt },
        ])
      ),
      model: subBlock('model', 'combobox', getPlatformDefaultAgentModel()),
      tools: subBlock('tools', 'tool-input', []),
      ...(workflow.requireThinking || workflow.responseStyle === 'stream_thinking'
        ? { thinkingLevel: subBlock('thinkingLevel', 'combobox', 'high') }
        : {}),
    },
  })
  return putBlock(state, agent)
}

function rewriteResponseToSpec(
  state: WorkflowState,
  workflow: AgentSpecWorkflow,
  refs: Record<string, string>
): BlockState {
  const existing = Object.values(state.blocks).find((block) => block.type === 'response')
  const parsed = existing ? parseResponseEditorObject(existing.subBlocks.data?.value) : null
  const existingKeys = parsed ? Object.keys(parsed) : []
  const body: Record<string, unknown> = {}
  for (const field of workflow.outputSchema) {
    const alias = existingKeys.find((key) => compact(key) === compact(field.name))
    const current = alias && parsed ? parsed[alias] : undefined
    if (typeof current === 'string' && current.trim()) {
      body[field.name] = current
      continue
    }
    if (current !== undefined && current !== null && current !== '') {
      body[field.name] = current
      continue
    }
    body[field.name] = refs[field.name] ?? refs[compact(field.name)] ?? ''
  }
  const data = JSON.stringify(body, null, 2)
  if (existing) {
    existing.subBlocks.dataMode = subBlock('dataMode', 'dropdown', 'json')
    existing.subBlocks.data = subBlock('data', 'code', data)
    return existing
  }
  return putBlock(
    state,
    makeBlock({
      type: 'response',
      name: STAMP_BLOCK_NAMES.response,
      x: nextX(state),
      subBlocks: {
        dataMode: subBlock('dataMode', 'dropdown', 'json'),
        data: subBlock('data', 'code', data),
      },
    })
  )
}

function dropResponseBlocks(state: WorkflowState): void {
  const responseIds = Object.values(state.blocks)
    .filter((block) => block.type === 'response')
    .map((block) => block.id)
  if (responseIds.length === 0) return
  for (const id of responseIds) delete state.blocks[id]
  state.edges = state.edges.filter(
    (edge) => !responseIds.includes(edge.source) && !responseIds.includes(edge.target)
  )
}

function makeTableBlock(params: {
  spec: AgentSpec
  name: string
  x: number
  tableId: string
  operation: string
  data?: string
  filter?: string
}): BlockState {
  const block = makeBlock({
    type: tableBlockType(params.spec),
    name: params.name,
    x: params.x,
    subBlocks: {
      operation: subBlock('operation', 'dropdown', params.operation),
      ...(params.data ? { data: subBlock('data', 'code', params.data) } : {}),
      ...(params.filter
        ? {
            filter: subBlock('filter', 'code', params.filter),
            builderMode: subBlock('builderMode', 'dropdown', 'json'),
          }
        : params.operation === 'query_rows'
          ? { builderMode: subBlock('builderMode', 'dropdown', 'json') }
          : {}),
    },
  })
  bindTable(block, params.tableId)
  return block
}

function stampQueryBlock(block: BlockState, tableId: string, filter?: string): void {
  bindTable(block, tableId)
  block.subBlocks.operation = subBlock('operation', 'dropdown', 'query_rows')
  block.subBlocks.builderMode = subBlock('builderMode', 'dropdown', 'json')
  if (filter) block.subBlocks.filter = subBlock('filter', 'code', filter)
}

function stampInsertBlock(block: BlockState, tableId: string, data: string): void {
  bindTable(block, tableId)
  block.subBlocks.operation = subBlock('operation', 'dropdown', 'insert_row')
  block.subBlocks.data = subBlock('data', 'code', data)
}

function stampCreateThread(
  state: WorkflowState,
  spec: AgentSpec,
  workflow: AgentSpecWorkflow,
  tableIds: StampTableIds
): void {
  const threads = findRecord(spec, 'thread')
  const tableId = threads ? tableIds[threads.name] : undefined
  if (!tableId) return
  const start = startBlock(state)
  if (!start) return
  const build =
    findBlock(state, STAMP_BLOCK_NAMES.buildThread) ??
    putBlock(
      state,
      makeBlock({
        type: 'function',
        name: STAMP_BLOCK_NAMES.buildThread,
        x: nextX(state),
        subBlocks: {
          language: subBlock('language', 'dropdown', 'javascript'),
          code: subBlock(
            'code',
            'code',
            [
              "const thread_id = 'thr_' + Date.now().toString(36) + Math.random().toString(36).slice(2)",
              'const now = new Date().toISOString()',
              "const title = 'New chat'",
              'return { thread_id, title, created_at: now, updated_at: now }',
            ].join('\n')
          ),
        },
      })
    )
  build.subBlocks.language = subBlock('language', 'dropdown', 'javascript')
  build.subBlocks.code = subBlock(
    'code',
    'code',
    [
      "const thread_id = 'thr_' + Date.now().toString(36) + Math.random().toString(36).slice(2)",
      'const now = new Date().toISOString()',
      "const title = 'New chat'",
      'return { thread_id, title, created_at: now, updated_at: now }',
    ].join('\n')
  )
  const save =
    findBlock(state, STAMP_BLOCK_NAMES.saveThread) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.saveThread,
        x: nextX(state),
        tableId,
        operation: 'insert_row',
        data: JSON.stringify(
          {
            thread_id: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.thread_id>`,
            title: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.title>`,
            created_at: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.created_at>`,
            updated_at: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.updated_at>`,
          },
          null,
          2
        ),
      })
    )
  stampInsertBlock(
    save,
    tableId,
    JSON.stringify(
      {
        thread_id: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.thread_id>`,
        title: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.title>`,
        created_at: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.created_at>`,
        updated_at: `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.updated_at>`,
      },
      null,
      2
    )
  )
  const refs: Record<string, string> = {}
  for (const field of workflow.outputSchema) {
    refs[field.name] = `<${blockRef(STAMP_BLOCK_NAMES.buildThread)}.result.${field.name}>`
  }
  const response = rewriteResponseToSpec(state, workflow, refs)
  ensureEdge(state, start.id, build.id)
  ensureEdge(state, build.id, save.id)
  ensureEdge(state, save.id, response.id)
}

function stampSendMessage(
  state: WorkflowState,
  spec: AgentSpec,
  workflow: AgentSpecWorkflow,
  tableIds: StampTableIds
): void {
  const threads = findRecord(spec, 'thread')
  const turns = findRecord(spec, 'turn')
  const threadTableId = threads ? tableIds[threads.name] : undefined
  const turnTableId = turns ? tableIds[turns.name] : undefined
  if (!threadTableId || !turnTableId) return
  const start = startBlock(state)
  if (!start) return
  const threadRef = startThreadRef(workflow)
  const contentRef = startContentRef(workflow)
  const loadThread =
    findBlock(state, STAMP_BLOCK_NAMES.loadThread) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.loadThread,
        x: nextX(state),
        tableId: threadTableId,
        operation: 'query_rows',
        filter: threadQueryFilter(spec, threadRef),
      })
    )
  const loadTurns =
    findBlock(state, STAMP_BLOCK_NAMES.loadTurns) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.loadTurns,
        x: nextX(state),
        tableId: turnTableId,
        operation: 'query_rows',
        filter: threadQueryFilter(spec, threadRef),
      })
    )
  const clock =
    findBlock(state, 'Turn Clock') ??
    putBlock(
      state,
      makeBlock({
        type: 'function',
        name: 'Turn Clock',
        x: nextX(state),
        subBlocks: {
          language: subBlock('language', 'dropdown', 'javascript'),
          code: subBlock('code', 'code', 'return { now: new Date().toISOString() }'),
        },
      })
    )
  clock.subBlocks.language = subBlock('language', 'dropdown', 'javascript')
  clock.subBlocks.code = subBlock('code', 'code', 'return { now: new Date().toISOString() }')
  const saveUser =
    findBlock(state, STAMP_BLOCK_NAMES.saveUserTurn) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.saveUserTurn,
        x: nextX(state),
        tableId: turnTableId,
        operation: 'insert_row',
        data: JSON.stringify(
          {
            thread_id: threadRef,
            turn_index: 0,
            role: 'user',
            content: contentRef,
            created_at: '<turnclock.result.now>',
          },
          null,
          2
        ),
      })
    )
  stampQueryBlock(loadThread, threadTableId, threadQueryFilter(spec, threadRef))
  stampQueryBlock(loadTurns, turnTableId, threadQueryFilter(spec, threadRef))
  stampInsertBlock(
    saveUser,
    turnTableId,
    JSON.stringify(
      {
        thread_id: threadRef,
        turn_index: 0,
        role: 'user',
        content: contentRef,
        created_at: '<turnclock.result.now>',
      },
      null,
      2
    )
  )
  const agent = ensureAgentBlock(
    state,
    workflow,
    `History: <${blockRef(STAMP_BLOCK_NAMES.loadTurns)}.rows>\nUser: ${contentRef}`
  )
  const saveAssistant =
    findBlock(state, STAMP_BLOCK_NAMES.saveAssistantTurn) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.saveAssistantTurn,
        x: nextX(state),
        tableId: turnTableId,
        operation: 'insert_row',
        data: JSON.stringify(
          {
            thread_id: threadRef,
            turn_index: 1,
            role: 'assistant',
            content: `<${blockRef(agent.name)}.content>`,
            created_at: '<turnclock.result.now>',
          },
          null,
          2
        ),
      })
    )
  stampInsertBlock(
    saveAssistant,
    turnTableId,
    JSON.stringify(
      {
        thread_id: threadRef,
        turn_index: 1,
        role: 'assistant',
        content: `<${blockRef(agent.name)}.content>`,
        created_at: '<turnclock.result.now>',
      },
      null,
      2
    )
  )
  dropResponseBlocks(state)
  ensureEdge(state, start.id, loadThread.id)
  ensureEdge(state, loadThread.id, loadTurns.id)
  ensureEdge(state, loadTurns.id, clock.id)
  ensureEdge(state, clock.id, saveUser.id)
  ensureEdge(state, saveUser.id, agent.id)
  ensureEdge(state, agent.id, saveAssistant.id)
  agent.subBlocks.messages = subBlock(
    'messages',
    'messages-input',
    JSON.stringify([
      {
        role: 'system',
        content: 'Reply to the caller. Use the loaded thread history when it is present.',
      },
      {
        role: 'user',
        content: `History: <${blockRef(STAMP_BLOCK_NAMES.loadTurns)}.rows>\nUser: ${contentRef}`,
      },
    ])
  )
}

function stampListThreads(
  state: WorkflowState,
  spec: AgentSpec,
  workflow: AgentSpecWorkflow,
  tableIds: StampTableIds
): void {
  const threads = findRecord(spec, 'thread')
  const tableId = threads ? tableIds[threads.name] : undefined
  if (!tableId) return
  const start = startBlock(state)
  if (!start) return
  const list =
    findBlock(state, STAMP_BLOCK_NAMES.listThreads) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.listThreads,
        x: nextX(state),
        tableId,
        operation: 'query_rows',
      })
    )
  stampQueryBlock(list, tableId)
  const listField =
    workflow.outputSchema.find((field) => field.type === 'array' || field.type === 'object') ??
    workflow.outputSchema[0]
  const refs: Record<string, string> = {}
  if (listField) refs[listField.name] = `<${blockRef(STAMP_BLOCK_NAMES.listThreads)}.rows>`
  const response = rewriteResponseToSpec(state, workflow, refs)
  ensureEdge(state, start.id, list.id)
  ensureEdge(state, list.id, response.id)
}

function stampGetThread(
  state: WorkflowState,
  spec: AgentSpec,
  workflow: AgentSpecWorkflow,
  tableIds: StampTableIds
): void {
  const threads = findRecord(spec, 'thread')
  const turns = findRecord(spec, 'turn')
  const threadTableId = threads ? tableIds[threads.name] : undefined
  const turnTableId = turns ? tableIds[turns.name] : undefined
  if (!threadTableId || !turnTableId) return
  const start = startBlock(state)
  if (!start) return
  const threadRef = startThreadRef(workflow)
  const loadThread =
    findBlock(state, STAMP_BLOCK_NAMES.loadThread) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.loadThread,
        x: nextX(state),
        tableId: threadTableId,
        operation: 'query_rows',
        filter: threadQueryFilter(spec, threadRef),
      })
    )
  const loadTurns =
    findBlock(state, STAMP_BLOCK_NAMES.loadTurns) ??
    putBlock(
      state,
      makeTableBlock({
        spec,
        name: STAMP_BLOCK_NAMES.loadTurns,
        x: nextX(state),
        tableId: turnTableId,
        operation: 'query_rows',
        filter: threadQueryFilter(spec, threadRef),
      })
    )
  stampQueryBlock(loadThread, threadTableId, threadQueryFilter(spec, threadRef))
  stampQueryBlock(loadTurns, turnTableId, threadQueryFilter(spec, threadRef))
  const refs: Record<string, string> = {}
  for (const field of workflow.outputSchema) {
    if (field.type === 'array' || field.type === 'object') {
      refs[field.name] = `<${blockRef(STAMP_BLOCK_NAMES.loadTurns)}.rows>`
    } else if (compact(field.name) === 'threadid') {
      refs[field.name] = threadRef
    } else {
      refs[field.name] = `<${blockRef(STAMP_BLOCK_NAMES.loadThread)}.rows>`
    }
  }
  const response = rewriteResponseToSpec(state, workflow, refs)
  ensureEdge(state, start.id, loadThread.id)
  ensureEdge(state, loadThread.id, loadTurns.id)
  ensureEdge(state, loadTurns.id, response.id)
}

function stampGeneric(state: WorkflowState, workflow: AgentSpecWorkflow): void {
  const start = startBlock(state)
  if (!start) return
  if (workflow.outputKind === 'text') {
    dropResponseBlocks(state)
    const agent = ensureAgentBlock(state, workflow, startContentRef(workflow))
    const sources = new Set(state.edges.map((edge) => edge.source))
    if (!sources.has(start.id) || Object.keys(state.blocks).length <= 2) {
      ensureEdge(state, start.id, agent.id)
    }
    return
  }
  const refs: Record<string, string> = {}
  for (const field of workflow.outputSchema) refs[field.name] = ''
  const response = rewriteResponseToSpec(state, workflow, refs)
  if (Object.keys(state.blocks).length <= 2) ensureEdge(state, start.id, response.id)
}

function rebindSpecTables(state: WorkflowState, spec: AgentSpec, tableIds: StampTableIds): void {
  const ids = Object.values(tableIds)
  if (ids.length === 0) return
  for (const block of Object.values(state.blocks)) {
    if (block.type !== 'table' && block.type !== 'table_v2') continue
    const current =
      (typeof block.subBlocks.tableSelector?.value === 'string' &&
        block.subBlocks.tableSelector.value) ||
      (typeof block.subBlocks.manualTableId?.value === 'string' &&
        block.subBlocks.manualTableId.value) ||
      ''
    if (current && ids.includes(current)) {
      bindTable(block, current)
      continue
    }
    const name = compact(block.name)
    const record =
      spec.records.find((entry) => name.includes(compact(entry.name))) ??
      (name.includes('turn') ? findRecord(spec, 'turn') : findRecord(spec, 'thread')) ??
      spec.records[0]
    const tableId = record ? tableIds[record.name] : ids[0]
    if (tableId) bindTable(block, tableId)
  }
}

async function ensureSpecTables(params: {
  spec: AgentSpec
  workspaceId: string
  principal: SessionPrincipal
  agentId: string
}): Promise<StampTableIds> {
  const tableIds: StampTableIds = {}
  if (!specHasTableTools(params.spec.tools) || params.spec.records.length === 0) return tableIds
  const listed = await listTableDefinitionsUseCase.execute({
    principal: params.principal,
    input: { workspaceId: params.workspaceId },
  })
  const existing = listed.tables
  for (const record of params.spec.records) {
    const expected = ownedTableName(params.agentId, record.name)
    const match = existing.find(
      (table) => table.name === expected && tableHasSpecColumns(table, record)
    )
    if (match) {
      tableIds[record.name] = match.id
      continue
    }
    let name = expected
    let suffix = 2
    while (existing.some((table) => table.name === name)) {
      name = `${expected}_${suffix}`.slice(0, TABLE_LIMITS.MAX_TABLE_NAME_LENGTH)
      suffix += 1
      if (suffix > 20) break
    }
    const created = await createTableUseCase.execute({
      principal: params.principal,
      input: {
        workspaceId: params.workspaceId,
        name,
        description: `Agent Builder records for ${record.name}`,
        schema: recordSchema(record),
        initialRowCount: 0,
      },
    })
    tableIds[record.name] = created.table.id
    existing.push(created.table)
  }
  return tableIds
}

async function stampOneWorkflow(params: {
  spec: AgentSpec
  specWorkflow: AgentSpecWorkflow
  workflowId: string
  workspaceId: string
  userId: string
  tableIds: StampTableIds
}): Promise<void> {
  await syncStartInputFormatFromSpec(params.workflowId, params.specWorkflow.startInputs)
  const state = await loadWorkflowFromNormalizedTables(params.workflowId)
  if (!state) return
  const shell = await isBareWorkflowShell(params.workflowId)
  const chat = isChatSpec(params.spec)
  if (chat && params.specWorkflow.name === 'create_thread') {
    stampCreateThread(state, params.spec, params.specWorkflow, params.tableIds)
  } else if (chat && params.specWorkflow.name === 'send_message') {
    stampSendMessage(state, params.spec, params.specWorkflow, params.tableIds)
  } else if (chat && params.specWorkflow.name === 'list_threads') {
    stampListThreads(state, params.spec, params.specWorkflow, params.tableIds)
  } else if (chat && params.specWorkflow.name === 'get_thread') {
    stampGetThread(state, params.spec, params.specWorkflow, params.tableIds)
  } else if (shell) {
    stampGeneric(state, params.specWorkflow)
  } else if (params.specWorkflow.outputKind === 'text') {
    dropResponseBlocks(state)
    ensureAgentBlock(state, params.specWorkflow, startContentRef(params.specWorkflow))
  } else {
    const refs: Record<string, string> = {}
    for (const field of params.specWorkflow.outputSchema) refs[field.name] = ''
    rewriteResponseToSpec(state, params.specWorkflow, refs)
  }
  rebindSpecTables(state, params.spec, params.tableIds)
  if (params.specWorkflow.outputKind === 'structured') {
    const refs: Record<string, string> = {}
    for (const field of params.specWorkflow.outputSchema) refs[field.name] = ''
    rewriteResponseToSpec(state, params.specWorkflow, refs)
  }
  const saved = await saveWorkflowToNormalizedTables(params.workflowId, state, {
    workspaceId: params.workspaceId,
    subjectUserId: params.userId,
  })
  if (!saved.success) {
    throw new Error(saved.error ?? `Could not stamp workflow "${params.specWorkflow.name}".`)
  }
}

/** Creates this agent's tables and stamps Start, terminals, and persist/load skeletons. */
export async function stampAgentGraphs(params: {
  spec: AgentSpec
  workspaceId: string
  userId: string
  sessionId: string
  agentId: string
  primaryWorkflowId: string
  workflowIds: string[]
}): Promise<StampTableIds> {
  const principal: SessionPrincipal = {
    kind: 'session',
    userId: params.userId,
    sessionId: params.sessionId,
  }
  const tableIds = await ensureSpecTables({
    spec: params.spec,
    workspaceId: params.workspaceId,
    principal,
    agentId: params.agentId,
  })
  const owned = await loadActiveAgentWorkflows(params.workspaceId, [
    params.primaryWorkflowId,
    ...params.workflowIds,
  ])
  const assigned = assignOwnedWorkflowsToSpecApis(
    params.spec.workflows.map((workflow) => workflow.name),
    owned,
    params.primaryWorkflowId
  )
  for (const workflow of owned) {
    const specName = assigned.find((entry) => entry.workflowId === workflow.id)?.specName
    const specWorkflow = params.spec.workflows.find((entry) => entry.name === specName)
    if (!specWorkflow) continue
    await stampOneWorkflow({
      spec: params.spec,
      specWorkflow,
      workflowId: workflow.id,
      workspaceId: params.workspaceId,
      userId: params.userId,
      tableIds,
    })
  }
  return tableIds
}

export function stampedAgentHasThinking(
  blocks: Array<{ type: string; subBlocks: unknown }>
): boolean {
  return blocks.some((block) => {
    if (block.type !== 'agent' || !isRecord(block.subBlocks)) return false
    const thinking = block.subBlocks.thinkingLevel
    if (!isRecord(thinking)) return false
    return typeof thinking.value === 'string' && thinking.value !== 'none' && thinking.value !== ''
  })
}
