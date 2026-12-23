import type {
  AgentSpec,
  OutputSchemaNode,
  RecordField,
  RecordFieldType,
  RecordOperation,
  RecordsConfig,
} from '@/lib/agent-builder/spec/schema'

type SpecInput = AgentSpec['inputs'][number]
type SpecWorkflow = AgentSpec['workflows'][number]

const TABLE_NAME_MAX = 128

/**
 * Table names only allow letters, digits, and underscores. Agent names are free text, so the
 * agent's table gets a slug of its name.
 */
export function agentTableName(agentName: string): string {
  const slug = agentName
    .trim()
    .replace(/[^A-Za-z0-9_]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/^[^A-Za-z_]+/, '')
  return (slug || 'agent_records').slice(0, TABLE_NAME_MAX)
}

/**
 * Filter value meaning "no filter". A select cannot offer an empty value, so the screen's "All"
 * option sends this and the list workflow skips it.
 */
export const RECORDS_ANY_FILTER_VALUE = '*'

/** Workflow id for a records CRUD operation. */
export function recordOperationWorkflowId(operation: RecordOperation): string {
  return `records_${operation}`
}

/** Workflow id for a per-record AI action. */
export function recordActionWorkflowId(actionId: string): string {
  return `action_${actionId}`
}

/** Workflow id for deleting several selected rows. */
export function recordDeleteManyWorkflowId(): string {
  return 'records_delete_many'
}

/** Workflow id for importing rows from CSV. */
export function recordImportWorkflowId(): string {
  return 'records_import'
}

function fieldToInputType(type: RecordFieldType): SpecInput['type'] {
  switch (type) {
    case 'number':
    case 'currency':
      return 'number'
    case 'boolean':
      return 'boolean'
    case 'json':
      return 'object'
    case 'date':
      return 'date'
    case 'select':
      return 'select'
    default:
      return 'string'
  }
}

function fieldToOutputNode(field: RecordField): OutputSchemaNode {
  switch (field.type) {
    case 'number':
    case 'currency':
      return { type: 'number', description: field.label }
    case 'boolean':
      return { type: 'boolean', description: field.label }
    case 'json':
      return { type: 'object', description: field.label }
    case 'select':
      return {
        type: 'string',
        description: field.label,
        ...(field.options ? { enum: field.options } : {}),
      }
    default:
      return { type: 'string', description: field.label }
  }
}

/** Structured JSON schema for a single record row, including system `id`. */
export function recordRowOutputSchema(fields: RecordField[]): OutputSchemaNode {
  const properties: Record<string, OutputSchemaNode> = {
    id: { type: 'string', description: 'Record ID' },
  }
  const required = ['id']
  for (const field of fields) {
    properties[field.key] = fieldToOutputNode(field)
    if (field.required) required.push(field.key)
  }
  return { type: 'object', properties, required }
}

/** Structured output for the `records_list` workflow (`{ rows, nextCursor }`). */
export function recordListOutput(records: RecordsConfig): AgentSpec['output'] {
  return {
    kind: 'structured',
    listPath: 'rows',
    schema: {
      type: 'object',
      properties: {
        rows: { type: 'array', items: recordRowOutputSchema(records.fields) },
        nextCursor: { type: 'string', description: 'Cursor for the next page of results' },
      },
      required: ['rows'],
    },
  }
}

/** Inputs for the `records_list` workflow. */
export function recordListInputs(records: RecordsConfig): SpecInput[] {
  const inputs: SpecInput[] = []
  if (records.fields.some((field) => field.searchable)) {
    inputs.push({
      key: 'search',
      label: 'Search',
      type: 'string',
      required: false,
      description: `Search ${records.entity.plural.toLowerCase()}`,
    })
  }
  const fieldByKey = new Map(records.fields.map((field) => [field.key, field]))
  for (const key of records.filters ?? []) {
    const field = fieldByKey.get(key)
    if (!field) continue
    inputs.push({
      key: field.key,
      label: field.label,
      type: fieldToInputType(field.type),
      required: false,
      ...(field.type === 'select' && field.options ? { options: field.options } : {}),
    })
  }
  inputs.push(
    { key: 'sort', label: 'Sort', type: 'string', required: false },
    ...(records.userSort
      ? [{ key: 'direction', label: 'Direction', type: 'string' as const, required: false }]
      : []),
    { key: 'limit', label: 'Limit', type: 'number', required: false },
    {
      key: 'cursor',
      label: 'Cursor',
      type: 'string',
      required: false,
      description: 'Cursor for the next page of results',
    }
  )
  return inputs
}

function editableFieldInputs(fields: RecordField[], enforceRequired: boolean): SpecInput[] {
  return fields
    .filter((field) => field.editable)
    .map((field) => ({
      key: field.key,
      label: field.label,
      type: fieldToInputType(field.type),
      required: enforceRequired ? field.required : false,
      ...(field.type === 'select' && field.options ? { options: field.options } : {}),
    }))
}

function singleRowOutput(fields: RecordField[]): AgentSpec['output'] {
  return {
    kind: 'structured',
    schema: {
      type: 'object',
      properties: { row: recordRowOutputSchema(fields) },
      required: ['row'],
    },
  }
}

/**
 * Derives `spec.workflows` for a `records` agent: `records_list` as `main`, one `sub` workflow
 * per other enabled CRUD operation, and one `sub` workflow per AI action.
 */
export function deriveRecordsWorkflows(records: RecordsConfig): SpecWorkflow[] {
  const { singular, plural } = records.entity
  const workflows: SpecWorkflow[] = []

  for (const op of records.operations) {
    const id = recordOperationWorkflowId(op)
    if (op === 'list') {
      workflows.push({
        id,
        role: 'main',
        name: `List ${plural}`,
        purpose: `Query and filter ${plural.toLowerCase()}`,
        stepIds: [],
      })
    } else if (op === 'create') {
      workflows.push({
        id,
        role: 'sub',
        name: `Create ${singular}`,
        purpose: `Insert a new ${singular.toLowerCase()}`,
        stepIds: [],
        inputs: editableFieldInputs(records.fields, true),
        output: singleRowOutput(records.fields),
      })
    } else if (op === 'read') {
      workflows.push({
        id,
        role: 'sub',
        name: `Get ${singular}`,
        purpose: `Fetch one ${singular.toLowerCase()} by ID`,
        stepIds: [],
        inputs: [{ key: 'id', label: 'ID', type: 'string', required: true }],
        output: singleRowOutput(records.fields),
      })
    } else if (op === 'update') {
      workflows.push({
        id,
        role: 'sub',
        name: `Update ${singular}`,
        purpose: `Update an existing ${singular.toLowerCase()} by ID`,
        stepIds: [],
        inputs: [
          { key: 'id', label: 'ID', type: 'string', required: true },
          ...editableFieldInputs(records.fields, false),
        ],
        output: singleRowOutput(records.fields),
      })
    } else if (op === 'delete') {
      workflows.push({
        id,
        role: 'sub',
        name: `Delete ${singular}`,
        purpose: `Delete a ${singular.toLowerCase()} by ID`,
        stepIds: [],
        inputs: [{ key: 'id', label: 'ID', type: 'string', required: true }],
        output: {
          kind: 'structured',
          schema: {
            type: 'object',
            properties: {
              deleted: { type: 'boolean' },
              id: { type: 'string' },
            },
            required: ['deleted', 'id'],
          },
        },
      })
    }
  }

  for (const action of records.actions) {
    workflows.push({
      id: recordActionWorkflowId(action.id),
      role: 'sub',
      name: action.label,
      purpose: action.purpose,
      stepIds: action.stepIds,
      inputs: [{ key: 'id', label: 'ID', type: 'string', required: true }],
      output: singleRowOutput(records.fields),
    })
  }

  if (records.bulk) {
    workflows.push({
      id: recordDeleteManyWorkflowId(),
      role: 'sub',
      name: `Delete ${plural}`,
      purpose: `Delete the selected ${plural.toLowerCase()}`,
      stepIds: [],
      inputs: [{ key: 'ids', label: 'IDs', type: 'array', required: true }],
      output: {
        kind: 'structured',
        schema: {
          type: 'object',
          properties: {
            deleted: { type: 'boolean' },
            count: { type: 'number' },
          },
          required: ['deleted', 'count'],
        },
      },
    })
  }

  if (records.import) {
    workflows.push({
      id: recordImportWorkflowId(),
      role: 'sub',
      name: `Import ${plural}`,
      purpose: `Insert ${plural.toLowerCase()} from CSV`,
      stepIds: [],
      inputs: [
        {
          key: 'csv',
          label: 'CSV',
          type: 'string',
          required: true,
          format: 'verbatim',
          description: `CSV with a header row of ${singular.toLowerCase()} field keys or labels`,
        },
      ],
      output: {
        kind: 'structured',
        schema: {
          type: 'object',
          properties: {
            imported: { type: 'number' },
          },
          required: ['imported'],
        },
      },
    })
  }

  return workflows
}
