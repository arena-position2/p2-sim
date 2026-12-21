import { generateId } from '@sim/utils/id'
import {
  type BlockState,
  normalizeWorkflowBlockName,
  type WorkflowState,
} from '@sim/workflow-types/workflow'
import type { CompiledWorkflow } from '@/lib/agent-builder/compile/workflow'
import {
  type AgentSpec,
  type RecordsConfig,
  recordActionWorkflowId,
  recordListInputs,
  recordOperationWorkflowId,
} from '@/lib/agent-builder/spec'
import { prepareBlockState } from '@/stores/workflows/prepare-block-state'

type SpecInput = AgentSpec['inputs'][number]

const START_KEY = 'start'
const TABLE_KEY = 'table'
const AGENT_KEY = 'agent'
const UPDATE_KEY = 'update'
const RESPONSE_KEY = 'response'
const COLUMN_WIDTH = 320

export interface CompileRecordsWorkflowInput {
  spec: AgentSpec
  specWorkflowId: string
  tableId: string
  previousBlockIds?: Record<string, string>
}

interface GraphBuilder {
  blocks: Record<string, BlockState>
  order: string[]
  blockIds: Record<string, string>
  ownedValues: Record<string, Record<string, unknown>>
  usedNames: Set<string>
  previousBlockIds: Record<string, string>
}

interface PlacedBlock {
  id: string
  ref: string
}

function uniqueName(builder: GraphBuilder, requested: string): string {
  let name = requested
  let suffix = 2
  while (builder.usedNames.has(normalizeWorkflowBlockName(name))) {
    name = `${requested} ${suffix}`
    suffix += 1
  }
  builder.usedNames.add(normalizeWorkflowBlockName(name))
  return name
}

function addBlock(
  builder: GraphBuilder,
  key: string,
  type: string,
  requestedName: string,
  values: Record<string, unknown>
): PlacedBlock {
  const id = builder.previousBlockIds[key] ?? generateId()
  const name = uniqueName(builder, requestedName)
  const block = prepareBlockState({
    id,
    type,
    name,
    position: { x: builder.order.length * COLUMN_WIDTH, y: 0 },
  })
  for (const [subBlockId, value] of Object.entries(values)) {
    const existing = block.subBlocks[subBlockId]
    block.subBlocks[subBlockId] = {
      id: subBlockId,
      type: existing?.type ?? 'short-input',
      value: value as BlockState['subBlocks'][string]['value'],
    }
  }
  builder.blocks[id] = block
  builder.order.push(id)
  builder.blockIds[key] = id
  builder.ownedValues[id] = structuredClone(values)
  return { id, ref: normalizeWorkflowBlockName(name) }
}

function inputFormat(inputs: SpecInput[]) {
  return inputs.map((input) => ({
    id: generateId(),
    name: input.key,
    type: input.type === 'files' ? 'file[]' : input.type,
    value: '',
    collapsed: false,
    ...(input.description ? { description: input.description } : {}),
  }))
}

function buildLinearEdges(order: string[]) {
  return order.slice(0, -1).map((source, index) => ({
    id: `${source}-${order[index + 1]}`,
    source,
    target: order[index + 1],
    sourceHandle: 'source',
    targetHandle: 'target',
  }))
}

function buildDataMapping(records: RecordsConfig, startRef: string): string {
  const mapping: Record<string, string> = {}
  for (const field of records.fields) {
    if (!field.editable) continue
    mapping[field.key] = `<${startRef}.${field.key}>`
  }
  return JSON.stringify(mapping, null, 2)
}

function buildListFilter(records: RecordsConfig, startRef: string): string {
  const searchable = records.fields.filter((field) => field.searchable)
  const filterKeys = records.filters ?? []
  const clauses: Record<string, unknown>[] = []

  if (searchable.length > 0) {
    clauses.push({
      $or: searchable.map((field) => ({
        [field.key]: { $contains: `<${startRef}.search>` },
      })),
    })
  }
  for (const key of filterKeys) {
    clauses.push({ [key]: { $eq: `<${startRef}.${key}>` } })
  }

  if (clauses.length === 0) return ''
  if (clauses.length === 1) return JSON.stringify(clauses[0])
  return JSON.stringify({ $and: clauses })
}

/**
 * Compiles one derived workflow (`records_<op>` or `action_<id>`) for a `records` agent.
 * Table id, operation, and data/filter mappings are recorded in `ownedValues` so fill/verify
 * passes cannot rebind the table or change the CRUD contract.
 */
export function compileRecordsWorkflowSkeleton(
  input: CompileRecordsWorkflowInput
): CompiledWorkflow {
  const { spec, specWorkflowId, tableId, previousBlockIds = {} } = input
  if (spec.class !== 'records' || !spec.records) {
    throw new Error('compileRecordsWorkflowSkeleton requires a records agent spec')
  }
  const records = spec.records
  const entry = spec.workflows.find((w) => w.id === specWorkflowId)
  if (!entry) {
    throw new Error(`Spec workflow "${specWorkflowId}" not found`)
  }

  const builder: GraphBuilder = {
    blocks: {},
    order: [],
    blockIds: {},
    ownedValues: {},
    usedNames: new Set<string>(),
    previousBlockIds,
  }

  const startInputs = entry.role === 'main' ? recordListInputs(records) : (entry.inputs ?? [])
  const start = addBlock(builder, START_KEY, 'start_trigger', 'Start', {
    inputFormat: inputFormat(startInputs),
  })

  if (specWorkflowId === recordOperationWorkflowId('list')) {
    const filter = buildListFilter(records, start.ref)
    const order = records.defaultSort
      ? JSON.stringify({ [records.defaultSort.field]: records.defaultSort.direction })
      : ''
    const table = addBlock(builder, TABLE_KEY, 'table_v2', 'Query Records', {
      operation: 'query_rows',
      tableSelector: tableId,
      manualTableId: tableId,
      ...(filter ? { filter } : {}),
      ...(order ? { order } : {}),
      limit: `<${start.ref}.limit>`,
      cursor: `<${start.ref}.cursor>`,
    })
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify(
        { rows: `<${table.ref}.rows>`, nextCursor: `<${table.ref}.nextCursor>` },
        null,
        2
      ),
      status: '200',
    })
  } else if (specWorkflowId === recordOperationWorkflowId('create')) {
    const table = addBlock(builder, TABLE_KEY, 'table_v2', 'Insert Record', {
      operation: 'insert_row',
      tableSelector: tableId,
      manualTableId: tableId,
      data: buildDataMapping(records, start.ref),
    })
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify({ row: `<${table.ref}.row>` }, null, 2),
      status: '200',
    })
  } else if (specWorkflowId === recordOperationWorkflowId('read')) {
    const table = addBlock(builder, TABLE_KEY, 'table_v2', 'Get Record', {
      operation: 'get_row',
      tableSelector: tableId,
      manualTableId: tableId,
      rowId: `<${start.ref}.id>`,
    })
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify({ row: `<${table.ref}.row>` }, null, 2),
      status: '200',
    })
  } else if (specWorkflowId === recordOperationWorkflowId('update')) {
    const table = addBlock(builder, TABLE_KEY, 'table_v2', 'Update Record', {
      operation: 'update_row',
      tableSelector: tableId,
      manualTableId: tableId,
      rowId: `<${start.ref}.id>`,
      data: buildDataMapping(records, start.ref),
    })
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify({ row: `<${table.ref}.row>` }, null, 2),
      status: '200',
    })
  } else if (specWorkflowId === recordOperationWorkflowId('delete')) {
    addBlock(builder, TABLE_KEY, 'table_v2', 'Delete Record', {
      operation: 'delete_row',
      tableSelector: tableId,
      manualTableId: tableId,
      rowId: `<${start.ref}.id>`,
    })
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify({ deleted: true, id: `<${start.ref}.id>` }, null, 2),
      status: '200',
    })
  } else {
    const action = records.actions.find((a) => recordActionWorkflowId(a.id) === specWorkflowId)
    if (!action) {
      throw new Error(`Unknown records workflow "${specWorkflowId}"`)
    }
    const readBlock = addBlock(builder, TABLE_KEY, 'table_v2', 'Get Record', {
      operation: 'get_row',
      tableSelector: tableId,
      manualTableId: tableId,
      rowId: `<${start.ref}.id>`,
    })
    const stepById = new Map(spec.steps.map((step) => [step.id, step]))
    const stepLines = action.stepIds
      .map((stepId, index) => {
        const step = stepById.get(stepId)
        return step ? `${index + 1}. ${step.purpose}` : null
      })
      .filter((line): line is string => line !== null)
    const systemPrompt = [
      `Action: ${action.label} — ${action.purpose}`,
      ...(stepLines.length > 0 ? ['Steps:', ...stepLines] : []),
      ...(action.writes.length > 0
        ? [`Return a JSON object with keys: ${action.writes.join(', ')}.`]
        : []),
    ].join('\n')
    const agentBlock = addBlock(builder, AGENT_KEY, 'agent', action.label, {
      systemPrompt,
      userPrompt: `<${readBlock.ref}.row>`,
    })
    const writeMapping: Record<string, string> = {}
    for (const key of action.writes) {
      writeMapping[key] = `<${agentBlock.ref}.${key}>`
    }
    const updateBlock = addBlock(builder, UPDATE_KEY, 'table_v2', 'Update Record', {
      operation: 'update_row',
      tableSelector: tableId,
      manualTableId: tableId,
      rowId: `<${start.ref}.id>`,
      data: JSON.stringify(writeMapping, null, 2),
    })
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify({ row: `<${updateBlock.ref}.row>` }, null, 2),
      status: '200',
    })
  }

  const state: WorkflowState = {
    blocks: builder.blocks,
    edges: buildLinearEdges(builder.order),
    loops: {},
    parallels: {},
  }

  return {
    state,
    blockIds: builder.blockIds,
    ownedValues: builder.ownedValues,
    terminalBlockId: builder.order[builder.order.length - 1],
  }
}
