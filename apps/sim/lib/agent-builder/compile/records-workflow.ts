import { generateId } from '@sim/utils/id'
import {
  type BlockState,
  normalizeWorkflowBlockName,
  type WorkflowState,
} from '@sim/workflow-types/workflow'
import { type CompiledWorkflow, responseFormat } from '@/lib/agent-builder/compile/workflow'
import {
  type AgentSpec,
  type OutputSchemaNode,
  RECORDS_ANY_FILTER_VALUE,
  type RecordAction,
  type RecordField,
  type RecordsConfig,
  recordActionWorkflowId,
  recordListInputs,
  recordOperationWorkflowId,
  recordRowOutputSchema,
} from '@/lib/agent-builder/spec'
import { CodeLanguage } from '@/lib/execution/languages'
import { prepareBlockState } from '@/stores/workflows/prepare-block-state'

type SpecInput = AgentSpec['inputs'][number]

const START_KEY = 'start'
const BUILD_KEY = 'build'
const TABLE_KEY = 'table'
const AGENT_KEY = 'agent'
const UPDATE_KEY = 'update'
const FLATTEN_KEY = 'flatten'
const RESPONSE_KEY = 'response'
const COLUMN_WIDTH = 320
const DEFAULT_PAGE_SIZE = 50

/** The table block reads its table id, filter, and sort from the advanced member of each pair. */
const TABLE_CANONICAL_MODES = {
  tableId: 'advanced',
  filterInput: 'advanced',
  sortInput: 'advanced',
} as const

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
  values: Record<string, unknown>,
  canonicalModes?: Record<string, 'basic' | 'advanced'>
): PlacedBlock {
  const id = builder.previousBlockIds[key] ?? generateId()
  const name = uniqueName(builder, requestedName)
  const block = prepareBlockState({
    id,
    type,
    name,
    position: { x: builder.order.length * COLUMN_WIDTH, y: 0 },
  })
  if (canonicalModes) {
    block.data = {
      ...block.data,
      canonicalModes: { ...block.data?.canonicalModes, ...canonicalModes },
    }
  }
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

function tableValues(tableId: string, values: Record<string, unknown>): Record<string, unknown> {
  return { manualTableId: tableId, ...values }
}

function functionValues(code: string): Record<string, unknown> {
  return { language: CodeLanguage.JavaScript, code }
}

/**
 * Function body that builds the list query at run time, so a search or filter the caller left
 * empty is skipped instead of matching only empty values.
 */
function listQueryCode(records: RecordsConfig, startRef: string): string {
  const searchable = records.fields.filter((field) => field.searchable).map((field) => field.key)
  const fieldByKey = new Map(records.fields.map((field) => [field.key, field]))
  const lines = [
    'const clauses = []',
    `const present = (value) => value !== undefined && value !== null && value !== "" && value !== ${JSON.stringify(RECORDS_ANY_FILTER_VALUE)}`,
  ]
  if (searchable.length > 0) {
    lines.push(
      `const search = <${startRef}.search>`,
      `if (present(search)) clauses.push({ any: ${JSON.stringify(searchable)}.map((field) => ({ field, op: "ilike", value: "*" + String(search) + "*" })) })`
    )
  }
  for (const [index, key] of (records.filters ?? []).entries()) {
    const field = fieldByKey.get(key)
    if (!field) continue
    const variable = `filter${index}`
    lines.push(`const ${variable} = <${startRef}.${key}>`)
    lines.push(
      field.type === 'boolean'
        ? `if (present(${variable})) clauses.push({ field: ${JSON.stringify(key)}, op: "eq", value: ${variable} === true || ${variable} === "true" })`
        : `if (present(${variable})) clauses.push({ field: ${JSON.stringify(key)}, op: "eq", value: ${variable} })`
    )
  }
  lines.push(
    `const limit = Number(<${startRef}.limit>) || ${DEFAULT_PAGE_SIZE}`,
    'const filter = clauses.length === 0 ? null : clauses.length === 1 ? clauses[0] : { all: clauses }',
    'return { filter, limit }'
  )
  return lines.join('\n')
}

/** Converts a form value (often a string) to the column type, or skips it when it is blank. */
function fieldAssignment(field: RecordField, variable: string): string {
  const key = JSON.stringify(field.key)
  const filled = `${variable} !== undefined && ${variable} !== null && ${variable} !== ""`
  switch (field.type) {
    case 'number':
    case 'currency':
      return `if (${filled} && Number.isFinite(Number(${variable}))) data[${key}] = Number(${variable})`
    case 'boolean':
      return `if (${filled}) data[${key}] = ${variable} === true || ${variable} === "true"`
    case 'json':
      return `if (${filled}) { try { data[${key}] = typeof ${variable} === "string" ? JSON.parse(${variable}) : ${variable} } catch { data[${key}] = ${variable} } }`
    case 'date':
      return `if (${filled}) data[${key}] = ${variable}`
    default:
      // An omitted start field arrives as "", so a blank string is not a write.
      return `if (${filled}) data[${key}] = ${variable}`
  }
}

/** Function body that keeps only the fields the caller sent, so an update never blanks the rest. */
function rowDataCode(fields: RecordField[], startRef: string): string {
  const lines = ['const data = {}']
  for (const [index, field] of fields.entries()) {
    const variable = `field${index}`
    lines.push(`const ${variable} = <${startRef}.${field.key}>`)
    lines.push(fieldAssignment(field, variable))
  }
  lines.push('return data')
  return lines.join('\n')
}

function actionWritesSchema(records: RecordsConfig, action: RecordAction): OutputSchemaNode {
  const rowSchema = recordRowOutputSchema(records.fields)
  const properties = Object.fromEntries(
    action.writes.flatMap((key) => {
      const node = rowSchema.properties?.[key]
      return node ? [[key, node]] : []
    })
  )
  return { type: 'object', properties, required: action.writes }
}

function actionSystemPrompt(spec: AgentSpec, action: RecordAction): string {
  const stepById = new Map(spec.steps.map((step) => [step.id, step]))
  const stepLines = action.stepIds.flatMap((stepId, index) => {
    const step = stepById.get(stepId)
    return step ? [`${index + 1}. ${step.purpose}`] : []
  })
  return [
    `You are ${spec.name}. ${spec.goal}`,
    `Action: ${action.label}. ${action.purpose}`,
    ...(stepLines.length > 0 ? ['Steps:', ...stepLines] : []),
    ...spec.guardrails.mustAlways.map((rule) => `- Always: ${rule}`),
    ...spec.guardrails.mustNever.map((rule) => `- Never: ${rule}`),
    ...(action.writes.length > 0
      ? [`Return exactly these fields for the record: ${action.writes.join(', ')}.`]
      : []),
  ].join('\n')
}

/** Table tools return `{ id, data, createdAt, updatedAt }`; the spec's record is that row flattened. */
const FLATTEN_ROW_JS =
  'const flatten = (row) => row && typeof row === "object" ? { id: row.id, ...(row.data ?? {}), createdAt: row.createdAt, updatedAt: row.updatedAt } : row'

function rowResponse(builder: GraphBuilder, rowRef: string): void {
  const flat = addBlock(
    builder,
    FLATTEN_KEY,
    'function',
    'Flatten Record',
    functionValues([FLATTEN_ROW_JS, `return flatten(<${rowRef}.row>)`].join('\n'))
  )
  addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
    dataMode: 'json',
    data: JSON.stringify({ row: `<${flat.ref}.result>` }, null, 2),
    status: '200',
  })
}

/**
 * Compiles one derived workflow (`records_<op>` or `action_<id>`) for a `records` agent.
 * Table id, operation, query building, and data mappings are owned values, so fill and verify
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
  const entry = spec.workflows.find((workflow) => workflow.id === specWorkflowId)
  if (!entry) throw new Error(`Spec workflow "${specWorkflowId}" not found`)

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
  const editableFields = records.fields.filter((field) => field.editable)

  if (specWorkflowId === recordOperationWorkflowId('list')) {
    const query = addBlock(
      builder,
      BUILD_KEY,
      'function',
      'Build Query',
      functionValues(listQueryCode(records, start.ref))
    )
    const table = addBlock(
      builder,
      TABLE_KEY,
      'table_v2',
      'Query Records',
      tableValues(tableId, {
        operation: 'query_rows',
        filter: `<${query.ref}.result.filter>`,
        ...(records.defaultSort
          ? {
              order: JSON.stringify([
                { field: records.defaultSort.field, direction: records.defaultSort.direction },
              ]),
            }
          : {}),
        // No cursor: the deploy sample fills every start field, and a made-up cursor is rejected.
        limit: `<${query.ref}.result.limit>`,
      }),
      TABLE_CANONICAL_MODES
    )
    const flat = addBlock(
      builder,
      FLATTEN_KEY,
      'function',
      'Flatten Records',
      functionValues([FLATTEN_ROW_JS, `return (<${table.ref}.rows> ?? []).map(flatten)`].join('\n'))
    )
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify(
        { rows: `<${flat.ref}.result>`, nextCursor: `<${table.ref}.nextCursor>` },
        null,
        2
      ),
      status: '200',
    })
  } else if (
    specWorkflowId === recordOperationWorkflowId('create') ||
    specWorkflowId === recordOperationWorkflowId('update')
  ) {
    const isCreate = specWorkflowId === recordOperationWorkflowId('create')
    const data = addBlock(
      builder,
      BUILD_KEY,
      'function',
      'Build Record',
      functionValues(rowDataCode(editableFields, start.ref))
    )
    const table = addBlock(
      builder,
      TABLE_KEY,
      'table_v2',
      isCreate ? 'Insert Record' : 'Update Record',
      tableValues(tableId, {
        operation: isCreate ? 'insert_row' : 'update_row',
        ...(isCreate ? {} : { rowId: `<${start.ref}.id>` }),
        data: `<${data.ref}.result>`,
      }),
      TABLE_CANONICAL_MODES
    )
    rowResponse(builder, table.ref)
  } else if (specWorkflowId === recordOperationWorkflowId('read')) {
    const table = addBlock(
      builder,
      TABLE_KEY,
      'table_v2',
      'Get Record',
      tableValues(tableId, { operation: 'get_row', rowId: `<${start.ref}.id>` }),
      TABLE_CANONICAL_MODES
    )
    rowResponse(builder, table.ref)
  } else if (specWorkflowId === recordOperationWorkflowId('delete')) {
    addBlock(
      builder,
      TABLE_KEY,
      'table_v2',
      'Delete Record',
      tableValues(tableId, { operation: 'delete_row', rowId: `<${start.ref}.id>` }),
      TABLE_CANONICAL_MODES
    )
    addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: JSON.stringify({ deleted: true, id: `<${start.ref}.id>` }, null, 2),
      status: '200',
    })
  } else {
    const action = records.actions.find(
      (candidate) => recordActionWorkflowId(candidate.id) === specWorkflowId
    )
    if (!action) throw new Error(`Unknown records workflow "${specWorkflowId}"`)
    const read = addBlock(
      builder,
      TABLE_KEY,
      'table_v2',
      'Get Record',
      tableValues(tableId, { operation: 'get_row', rowId: `<${start.ref}.id>` }),
      TABLE_CANONICAL_MODES
    )
    const writesSchema = actionWritesSchema(records, action)
    const agent = addBlock(builder, AGENT_KEY, 'agent', action.label, {
      messages: [
        { role: 'system', content: actionSystemPrompt(spec, action) },
        { role: 'user', content: `Record:\n<${read.ref}.row>` },
      ],
      tools: [],
      ...(action.writes.length > 0
        ? { responseFormat: responseFormat(action.id, writesSchema) }
        : {}),
    })
    if (action.writes.length === 0) {
      rowResponse(builder, read.ref)
    } else {
      const writeMapping = Object.fromEntries(
        action.writes.map((key) => [key, `<${agent.ref}.${key}>`])
      )
      const update = addBlock(
        builder,
        UPDATE_KEY,
        'table_v2',
        'Update Record',
        tableValues(tableId, {
          operation: 'update_row',
          rowId: `<${start.ref}.id>`,
          data: JSON.stringify(writeMapping, null, 2),
        }),
        TABLE_CANONICAL_MODES
      )
      rowResponse(builder, update.ref)
    }
  }

  const state: WorkflowState = {
    blocks: builder.blocks,
    edges: buildLinearEdges(builder.order),
    loops: {},
    parallels: {},
  }
  const terminalBlockId = builder.order[builder.order.length - 1]
  if (!terminalBlockId) throw new Error(`Records workflow "${specWorkflowId}" compiled no blocks`)

  return {
    state,
    blockIds: builder.blockIds,
    ownedValues: builder.ownedValues,
    terminalBlockId,
  }
}
