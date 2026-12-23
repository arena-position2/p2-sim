import { createLogger } from '@sim/logger'
import { getErrorMessage, toError } from '@sim/utils/errors'
import { isRecordLike, toArray, toRecord } from '@sim/utils/object'
import { observeContentDelivery } from '@/lib/core/application'
import { executeCopilotTableUseCase } from '@/lib/mothership/application/execute-table-use-case'
import {
  executeCopilotWorkflowUseCase,
  messageForCopilotWorkflowError,
} from '@/lib/mothership/application/execute-workflow-use-case'
import { messageForCopilotTableError } from '@/lib/mothership/auth/table-delegation'
import { createRegistryContentGate } from '@/lib/mothership/content-delivery'
import {
  addTableColumnUseCase,
  deleteTableColumnUseCase,
  updateTableColumnUseCase,
} from '@/lib/table/application/columns'
import { createTableGroupUseCase } from '@/lib/table/application/groups'
import {
  createTableRows,
  deleteTableRow,
  queryTableRows,
  readTableRow,
  updateTableRow,
} from '@/lib/table/application/rows'
import {
  createTableUseCase,
  deleteTableUseCase,
  listTablesUseCase,
  readTableUseCase,
  updateTableUseCase,
} from '@/lib/table/application/tables'
import { columnTypeForLeaf, deriveOutputColumnName } from '@/lib/table/column-naming'
import { isTableIdShaped } from '@/lib/table/ids'
import { TableConflictError } from '@/lib/table/service'
import type {
  ColumnDefinition,
  RowData,
  SortSpec,
  TablePredicate,
  TableSchema,
} from '@/lib/table/types'
import { resolveWorkflowOutputs } from '@/lib/workflows/application/resolve-workflow-outputs'
import { toCopilotServerToolContext } from '@/local-copilot/lib/tools/copilot-server-tool-context'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'
import {
  executeUserTableCreateFromFile,
  executeUserTableImportFile,
} from '@/local-copilot/lib/tools/user-table-import'
import { resolveLocalTableName } from '@/local-copilot/lib/tools/user-table-name'
import { LOCAL_USER_TABLE_OPERATIONS } from '@/local-copilot/lib/tools/user-table-operations'

const logger = createLogger('LocalCopilotUserTable')

/** Catalog `order` is the table use case's `sort`. Invalid entries are dropped. */
export function sortSpecFromQueryOrder(order: unknown): SortSpec | undefined {
  if (!Array.isArray(order)) return undefined
  const sort: SortSpec = []
  for (const item of order) {
    if (!isRecordLike(item) || typeof item.field !== 'string' || !item.field.trim()) continue
    if (item.direction !== 'asc' && item.direction !== 'desc') continue
    sort.push({ field: item.field, direction: item.direction })
  }
  return sort.length > 0 ? sort : undefined
}

/** Catalog id — Cloud implements this as a sim-route Go tool; Arena runs it locally. */
export const USER_TABLE_TOOL_NAME = 'user_table' as const

export { resolveLocalTableName }

const SUPPORTED_OPERATIONS = new Set<string>(LOCAL_USER_TABLE_OPERATIONS)

type UserTableSuccess = {
  success: true
  message: string
  data: unknown
}

type UserTableFailure = {
  success: false
  message: string
  data?: unknown
}

function ok(message: string, data: unknown): UserTableSuccess {
  return { success: true, message, data }
}

function fail(message: string, data?: unknown): UserTableFailure {
  return data === undefined ? { success: false, message } : { success: false, message, data }
}

function stringArg(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

const TABLE_REGISTRY_OPERATIONS = {
  table_insert_row: 'insert_row',
  table_batch_insert_rows: 'batch_insert_rows',
} as const

/**
 * Block-registry ids (`table_insert_row`) and flat row fields are rewritten onto
 * `user_table` before execution. Nested `args` win; `row` and `values` fill `data`.
 */
export function prepareUserTableCall(
  toolName: string,
  rawParams: Record<string, unknown>
): { toolName: string; args: Record<string, unknown> } {
  const aliasedOperation =
    TABLE_REGISTRY_OPERATIONS[toolName as keyof typeof TABLE_REGISTRY_OPERATIONS]
  const hasNestedArgs = isRecordLike(rawParams.args)
  const nested = hasNestedArgs ? { ...toRecord(rawParams.args) } : { ...toRecord(rawParams) }
  if (hasNestedArgs) {
    for (const key of ['tableId', 'data', 'rows', 'row', 'values'] as const) {
      if (nested[key] === undefined && rawParams[key] !== undefined) {
        nested[key] = rawParams[key]
      }
    }
  }
  if (!isRecordLike(nested.data)) {
    if (isRecordLike(nested.row)) nested.data = nested.row
    else if (isRecordLike(nested.values)) nested.data = nested.values
  }
  const operation =
    typeof rawParams.operation === 'string' && rawParams.operation.trim()
      ? rawParams.operation.trim()
      : aliasedOperation
  return {
    toolName: aliasedOperation ? USER_TABLE_TOOL_NAME : toolName,
    args: {
      ...rawParams,
      ...(operation ? { operation } : {}),
      args: nested,
    },
  }
}

function rowDataByColumnName(data: RowData, columns: ColumnDefinition[]): RowData {
  const names = new Set(columns.map((column) => column.name))
  const nameById = new Map(
    columns.flatMap((column) =>
      column.id && column.id !== column.name ? [[column.id, column.name] as const] : []
    )
  )
  const next: RowData = {}
  for (const [key, value] of Object.entries(data)) {
    if (names.has(key)) {
      next[key] = value
      continue
    }
    const name = nameById.get(key)
    next[name ?? key] = value
  }
  return next
}

async function loadTableColumns(
  toolContext: ReturnType<typeof toCopilotServerToolContext>,
  tableId: string,
  workspaceId: string
): Promise<ColumnDefinition[]> {
  const loaded = await executeCopilotTableUseCase(
    toolContext,
    readTableUseCase,
    { tableId, workspaceId },
    { tableId }
  )
  return loaded.table.schema.columns
}

/**
 * Canonical id for `args.tableId`, which the model often fills with the table's name. A name is
 * resolved by a workspace-scoped read first: scoping the delegation to the name itself never
 * matches the canonical id the table policy compares, and fails as a revoked delegation.
 */
async function requireTableId(
  args: Record<string, unknown>,
  toolContext: ReturnType<typeof toCopilotServerToolContext>,
  workspaceId: string
): Promise<string | UserTableFailure> {
  const reference = stringArg(args, 'tableId')
  if (!reference) return fail('args.tableId is required')
  if (isTableIdShaped(reference)) return reference
  const loaded = await executeCopilotTableUseCase(toolContext, readTableUseCase, {
    tableId: reference,
    workspaceId,
  })
  return loaded.table.id
}

const LIST_TABLES_DEFAULT_LIMIT = 50
const LIST_TABLES_MAX_LIMIT = 100

function unsupportedUserTableOperationMessage(operation: string): string {
  return `user_table operation "${operation}" is not available in Arena Local Copilot yet. Supported: ${LOCAL_USER_TABLE_OPERATIONS.join(', ')}.`
}

function parseSchema(raw: unknown): TableSchema | UserTableFailure {
  if (!isRecordLike(raw)) return fail('args.schema must be an object with a columns array')
  const columnsRaw = toArray(raw.columns)
  const columns: ColumnDefinition[] = []
  for (const entry of columnsRaw) {
    if (!isRecordLike(entry)) return fail('args.schema.columns entries must be objects')
    const name = typeof entry.name === 'string' ? entry.name.trim() : ''
    const type = typeof entry.type === 'string' ? entry.type.trim() : ''
    if (!name || !type) return fail('Each schema column needs name and type')
    columns.push({
      name,
      type: type as ColumnDefinition['type'],
      ...(typeof entry.id === 'string' && entry.id.trim() ? { id: entry.id.trim() } : {}),
      ...(typeof entry.unique === 'boolean' ? { unique: entry.unique } : {}),
      ...(typeof entry.required === 'boolean' ? { required: entry.required } : {}),
      ...(Array.isArray(entry.options)
        ? { options: entry.options as ColumnDefinition['options'] }
        : {}),
      ...(typeof entry.multiple === 'boolean' ? { multiple: entry.multiple } : {}),
    })
  }
  return { columns }
}

function projectTable(table: {
  id: string
  name: string
  description?: string | null
  schema: TableSchema
  workspaceId: string
}) {
  return {
    id: table.id,
    name: table.name,
    description: table.description ?? null,
    workspaceId: table.workspaceId,
    schema: table.schema,
    columns: table.schema.columns,
    workflowGroups: table.schema.workflowGroups ?? [],
  }
}

/**
 * Arena Local Copilot `user_table` — covers the scraper→table path and common
 * CRUD. Cloud still serves the full Go surface; unimplemented ops fail with a
 * clear message instead of "Tool not found".
 */
export async function executeUserTable(
  rawParams: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<ToolExecutionResult> {
  const prepared = prepareUserTableCall(USER_TABLE_TOOL_NAME, rawParams)
  const operation = String(prepared.args.operation ?? '')
    .trim()
    .toLowerCase()
  const args = isRecordLike(prepared.args.args) ? toRecord(prepared.args.args) : {}

  if (!operation) {
    return {
      toolName: USER_TABLE_TOOL_NAME,
      success: false,
      error: "Missing required 'operation' argument",
      result: fail("Missing required 'operation' argument"),
    }
  }

  if (!SUPPORTED_OPERATIONS.has(operation)) {
    const message = unsupportedUserTableOperationMessage(operation)
    return {
      toolName: USER_TABLE_TOOL_NAME,
      success: false,
      error: message,
      result: fail(message),
    }
  }

  if (!ctx.workspaceId) {
    return {
      toolName: USER_TABLE_TOOL_NAME,
      success: false,
      error: 'workspaceId is required',
      result: fail('workspaceId is required'),
    }
  }

  const toolContext = toCopilotServerToolContext(ctx)
  if (!toolContext.toolCallId) {
    const message = 'user_table requires an active tool call id'
    return {
      toolName: USER_TABLE_TOOL_NAME,
      success: false,
      error: message,
      result: fail(message),
    }
  }

  try {
    const envelope = await observeContentDelivery(
      createRegistryContentGate({
        registry: ctx.resolvedSecretTraceRegistry,
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
      }),
      () => dispatchUserTableOperation(operation, args, ctx, toolContext)
    )
    return {
      toolName: USER_TABLE_TOOL_NAME,
      success: envelope.success,
      result: envelope,
      ...(envelope.success ? {} : { error: envelope.message }),
    }
  } catch (error) {
    logger.error('local user_table failed', {
      error: toError(error).message,
      operation,
      workspaceId: ctx.workspaceId,
    })
    const message = messageForCopilotTableError(
      error,
      getErrorMessage(error, `user_table ${operation} failed`)
    )
    return {
      toolName: USER_TABLE_TOOL_NAME,
      success: false,
      error: message,
      result: fail(message),
    }
  }
}

async function dispatchUserTableOperation(
  operation: string,
  args: Record<string, unknown>,
  ctx: ToolExecutionContext,
  toolContext: ReturnType<typeof toCopilotServerToolContext>
): Promise<UserTableSuccess | UserTableFailure> {
  const workspaceId = ctx.workspaceId

  switch (operation) {
    case 'create_from_file':
      return executeUserTableCreateFromFile(args, ctx, toolContext)

    case 'import_file':
      return executeUserTableImportFile(args, ctx, toolContext)

    case 'create': {
      const rawName = stringArg(args, 'name')
      if (!rawName) return fail('args.name is required for create')
      const resolvedName = resolveLocalTableName(rawName)
      if ('error' in resolvedName) return fail(resolvedName.error)
      let schema: TableSchema = { columns: [] }
      if (args.schema !== undefined) {
        const parsed = parseSchema(args.schema)
        if ('success' in parsed) return parsed
        schema = parsed
      }
      try {
        const result = await executeCopilotTableUseCase(toolContext, createTableUseCase, {
          workspaceId,
          name: resolvedName.name,
          ...(typeof args.description === 'string' ? { description: args.description } : {}),
          schema,
          ...(typeof args.folderPath === 'string' ? { folderPath: args.folderPath } : {}),
        })
        return ok(`Created table "${result.table.name}"`, {
          table: projectTable(result.table),
          folderPath: result.folderPath,
          ...(resolvedName.sanitized
            ? { requestedName: resolvedName.requestedName, sanitizedName: resolvedName.name }
            : {}),
        })
      } catch (error) {
        if (!(error instanceof TableConflictError)) throw error
        const existing = await executeCopilotTableUseCase(toolContext, readTableUseCase, {
          tableId: resolvedName.name,
          workspaceId,
        })
        return fail(
          `A table named "${existing.table.name}" already exists (tableId ${existing.table.id}). Reuse that tableId instead of creating the table again.`,
          { table: projectTable(existing.table), alreadyExists: true }
        )
      }
    }

    case 'list': {
      const requested = typeof args.limit === 'number' ? Math.floor(args.limit) : undefined
      const limit = Math.min(
        Math.max(requested ?? LIST_TABLES_DEFAULT_LIMIT, 1),
        LIST_TABLES_MAX_LIMIT
      )
      const search = stringArg(args, 'search') ?? stringArg(args, 'name')
      const result = await executeCopilotTableUseCase(toolContext, listTablesUseCase, {
        workspaceId,
        ...(search ? { search } : {}),
        sortBy: 'name',
        sortOrder: 'asc',
        limit,
      })
      return ok(`Found ${result.tables.length} table(s)`, {
        tables: result.tables.map(({ table, folderPath }) => ({
          id: table.id,
          name: table.name,
          description: table.description ?? null,
          columnCount: table.schema.columns.length,
          folderPath,
        })),
        hasMore: result.nextKeys !== null,
      })
    }

    case 'get':
    case 'get_schema': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const result = await executeCopilotTableUseCase(
        toolContext,
        readTableUseCase,
        { tableId, workspaceId },
        { tableId }
      )
      return ok(
        operation === 'get_schema'
          ? `Schema for table "${result.table.name}"`
          : `Loaded table "${result.table.name}"`,
        {
          table: projectTable(result.table),
          folderPath: result.folderPath,
        }
      )
    }

    case 'rename': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const rawName = stringArg(args, 'name')
      if (!rawName) return fail('args.name is required for rename')
      const resolvedName = resolveLocalTableName(rawName)
      if ('error' in resolvedName) return fail(resolvedName.error)
      const result = await executeCopilotTableUseCase(
        toolContext,
        updateTableUseCase,
        { tableId, workspaceId, name: resolvedName.name },
        { tableId }
      )
      return ok(`Renamed table to "${resolvedName.name}"`, {
        table: result.table ? projectTable(result.table) : null,
        applied: result.applied,
        ...(resolvedName.sanitized
          ? { requestedName: resolvedName.requestedName, sanitizedName: resolvedName.name }
          : {}),
      })
    }

    case 'delete': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const result = await executeCopilotTableUseCase(
        toolContext,
        deleteTableUseCase,
        { tableId, workspaceId },
        { tableId }
      )
      return ok(`Deleted table "${result.tableName}"`, { tableId: result.id })
    }

    case 'add_column': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const column = isRecordLike(args.column) ? args.column : null
      const name = column ? stringArg(column, 'name') : stringArg(args, 'columnName')
      const type = column
        ? typeof column.type === 'string'
          ? column.type.trim()
          : ''
        : typeof args.type === 'string'
          ? args.type.trim()
          : ''
      if (!name || !type) return fail('args.column { name, type } is required for add_column')
      const result = await executeCopilotTableUseCase(
        toolContext,
        addTableColumnUseCase,
        {
          tableId,
          workspaceId,
          column: {
            name,
            type,
            ...(column && typeof column.unique === 'boolean' ? { unique: column.unique } : {}),
            ...(column && typeof column.position === 'number' ? { position: column.position } : {}),
            ...(column && Array.isArray(column.options)
              ? { options: column.options as ColumnDefinition['options'] }
              : {}),
            ...(column && typeof column.multiple === 'boolean'
              ? { multiple: column.multiple }
              : {}),
          },
        },
        { tableId }
      )
      return ok(`Added column "${name}"`, { table: projectTable(result.table) })
    }

    case 'rename_column':
    case 'update_column': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const columnName = stringArg(args, 'columnName')
      if (!columnName) return fail('args.columnName is required')
      const updates: {
        name?: string
        type?: ColumnDefinition['type']
        unique?: boolean
      } = {}
      const newName = stringArg(args, 'name') ?? stringArg(args, 'newName')
      if (newName) updates.name = newName
      if (typeof args.type === 'string' && args.type.trim()) {
        updates.type = args.type.trim() as ColumnDefinition['type']
      }
      if (typeof args.unique === 'boolean') updates.unique = args.unique
      if (Object.keys(updates).length === 0) {
        return fail('Provide name, type, and/or unique to update the column')
      }
      const result = await executeCopilotTableUseCase(
        toolContext,
        updateTableColumnUseCase,
        { tableId, workspaceId, columnName, updates },
        { tableId }
      )
      return ok(`Updated column "${columnName}"`, { table: projectTable(result.table) })
    }

    case 'delete_column': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const columnNames = toArray(args.columnNames)
        .filter((entry): entry is string => typeof entry === 'string')
        .map((entry) => entry.trim())
        .filter(Boolean)
      const single = stringArg(args, 'columnName')
      const names = columnNames.length > 0 ? columnNames : single ? [single] : []
      if (names.length === 0) return fail('args.columnName or args.columnNames is required')
      let table = null as ReturnType<typeof projectTable> | null
      for (const columnName of names) {
        const result = await executeCopilotTableUseCase(
          toolContext,
          deleteTableColumnUseCase,
          { tableId, workspaceId, columnName },
          { tableId }
        )
        table = projectTable(result.table)
      }
      return ok(`Deleted column(s): ${names.join(', ')}`, { table })
    }

    case 'insert_row': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      if (!isRecordLike(args.data)) return fail('args.data is required for insert_row')
      const columns = await loadTableColumns(toolContext, tableId, workspaceId)
      const result = await executeCopilotTableUseCase(
        toolContext,
        createTableRows,
        {
          tableId,
          assertedWorkspaceId: workspaceId,
          kind: 'single',
          strictWrite: true,
          dataKeying: 'names',
          data: rowDataByColumnName(args.data as RowData, columns),
          ...(typeof args.position === 'number' ? { position: args.position } : {}),
        },
        { tableId }
      )
      if (result.kind !== 'single') return fail('Unexpected insert_row result shape')
      return ok('Inserted row', { row: result.row, tableId })
    }

    case 'batch_insert_rows': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const rows = toArray(args.rows).filter(isRecordLike) as RowData[]
      if (rows.length === 0) return fail('args.rows must be a non-empty array')
      const columns = await loadTableColumns(toolContext, tableId, workspaceId)
      const result = await executeCopilotTableUseCase(
        toolContext,
        createTableRows,
        {
          tableId,
          assertedWorkspaceId: workspaceId,
          kind: 'batch',
          strictWrite: true,
          dataKeying: 'names',
          rows: rows.map((row) => rowDataByColumnName(row, columns)),
        },
        { tableId }
      )
      if (result.kind !== 'batch') return fail('Unexpected batch_insert_rows result shape')
      return ok(`Inserted ${result.rows.length} row(s)`, { rows: result.rows, tableId })
    }

    case 'get_row': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const rowId = stringArg(args, 'rowId')
      if (!rowId) return fail('args.rowId is required')
      const result = await executeCopilotTableUseCase(
        toolContext,
        readTableRow,
        { tableId, assertedWorkspaceId: workspaceId, rowId },
        { tableId }
      )
      return ok('Loaded row', { row: result.row })
    }

    case 'query_rows': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const sort = sortSpecFromQueryOrder(args.order)
      const result = await executeCopilotTableUseCase(
        toolContext,
        queryTableRows,
        {
          tableId,
          assertedWorkspaceId: workspaceId,
          ...(isRecordLike(args.filter) ? { predicate: args.filter as TablePredicate } : {}),
          ...(sort ? { sort } : {}),
          ...(typeof args.limit === 'number' ? { limit: args.limit } : {}),
          ...(typeof args.cursor === 'string' ? { cursor: args.cursor } : {}),
          includeTotal: true,
        },
        { tableId }
      )
      return ok(`Queried ${result.rows.length} row(s)`, {
        rows: result.rows,
        rowCount: result.rowCount,
        totalCount: result.totalCount,
        nextCursor: result.nextCursor,
        limit: result.limit,
        offset: result.offset,
      })
    }

    case 'update_row': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const rowId = stringArg(args, 'rowId')
      if (!rowId) return fail('args.rowId is required')
      if (!isRecordLike(args.data)) return fail('args.data is required for update_row')
      const result = await executeCopilotTableUseCase(
        toolContext,
        updateTableRow,
        {
          tableId,
          assertedWorkspaceId: workspaceId,
          rowId,
          strictWrite: true,
          dataKeying: 'names',
          data: args.data as RowData,
        },
        { tableId }
      )
      return ok(result.changed ? 'Updated row' : 'Row unchanged', {
        row: result.row,
        changed: result.changed,
      })
    }

    case 'delete_row': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const rowId = stringArg(args, 'rowId')
      if (!rowId) return fail('args.rowId is required')
      const result = await executeCopilotTableUseCase(
        toolContext,
        deleteTableRow,
        { tableId, assertedWorkspaceId: workspaceId, rowId },
        { tableId }
      )
      return ok('Deleted row', { deletedRowId: result.deletedRowId })
    }

    case 'list_workflow_outputs': {
      const workflowId = stringArg(args, 'workflowId')
      if (!workflowId) return fail('args.workflowId is required for list_workflow_outputs')
      try {
        const result = await executeCopilotWorkflowUseCase(toolContext, resolveWorkflowOutputs, {
          workflowId,
          assertedWorkspaceId: workspaceId,
        })
        return ok(`Listed outputs for workflow ${workflowId}`, {
          workflowId: result.workflowId,
          outputs: result.outputs ?? [],
          executionOrderByBlockId: result.executionOrderByBlockId,
        })
      } catch (error) {
        return fail(
          messageForCopilotWorkflowError(
            error,
            getErrorMessage(error, 'Failed to list workflow outputs')
          )
        )
      }
    }

    case 'add_workflow_group': {
      const tableId = await requireTableId(args, toolContext, workspaceId)
      if (typeof tableId !== 'string') return tableId
      const workflowId = stringArg(args, 'workflowId')
      if (!workflowId) return fail('args.workflowId is required for add_workflow_group')
      const outputsRaw = toArray(args.outputs)
      if (outputsRaw.length === 0) {
        return fail(
          'args.outputs must be a non-empty array of { blockId, path, columnName?, columnType? }'
        )
      }

      const taken = new Set<string>()
      const groupOutputs: Array<{
        blockId: string
        path: string
        columnName: string
      }> = []
      const outputColumns: Array<{ name: string; type: ColumnDefinition['type'] }> = []

      for (const entry of outputsRaw) {
        if (!isRecordLike(entry)) {
          return fail('Each outputs entry must be an object')
        }
        const blockId = stringArg(entry, 'blockId')
        const path = stringArg(entry, 'path')
        if (!blockId || !path) {
          return fail('Each outputs entry needs blockId and path')
        }
        const columnName = stringArg(entry, 'columnName') ?? deriveOutputColumnName(path, taken)
        taken.add(columnName)
        const columnType =
          typeof entry.columnType === 'string' && entry.columnType.trim()
            ? (entry.columnType.trim() as ColumnDefinition['type'])
            : columnTypeForLeaf(undefined)
        groupOutputs.push({ blockId, path, columnName })
        outputColumns.push({ name: columnName, type: columnType })
      }

      const dependencies = isRecordLike(args.dependencies)
        ? {
            columns: toArray(args.dependencies.columns).filter(
              (entry): entry is string => typeof entry === 'string' && entry.trim().length > 0
            ),
          }
        : undefined

      const result = await executeCopilotTableUseCase(
        toolContext,
        createTableGroupUseCase,
        {
          tableId,
          workspaceId,
          group: {
            workflowId,
            type: 'manual',
            outputs: groupOutputs,
            ...(dependencies ? { dependencies } : {}),
            deploymentMode: 'live',
            ...(typeof args.autoRun === 'boolean' ? { autoRun: args.autoRun } : {}),
          },
          outputColumns,
          autoRun: args.autoRun === true,
        },
        { tableId }
      )
      return ok('Added workflow group', {
        table: projectTable(result.table),
        group: result.group,
      })
    }

    default:
      return fail(`Unsupported operation: ${operation}`)
  }
}
