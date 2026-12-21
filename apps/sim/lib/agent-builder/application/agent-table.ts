import type { Principal } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { generateShortId } from '@sim/utils/id'
import { and, eq, isNull } from 'drizzle-orm'
import { agentTableName, type RecordField, type RecordsConfig } from '@/lib/agent-builder/spec'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { addTableColumnUseCase, updateTableColumnUseCase } from '@/lib/table/application/columns'
import {
  createTableUseCase,
  readTableUseCase,
  updateTableUseCase,
} from '@/lib/table/application/tables'
import type { ColumnDefinition, SelectOption, TableDefinition } from '@/lib/table/types'

const logger = createLogger('AgentBuilderTable')

export interface EnsureAgentTableInput {
  principal: Principal
  workspaceId: string
  agentId: string
  agentName: string
  records: RecordsConfig
}

export interface EnsureAgentTableResult {
  tableId: string
  columnIds: Record<string, string>
  created: boolean
  orphanedFields: string[]
}

function buildSelectOptions(
  names: string[] | undefined,
  existing: SelectOption[] | undefined
): SelectOption[] | undefined {
  if (!names) return undefined
  const idByName = new Map((existing ?? []).map((opt) => [opt.name, opt.id]))
  return names.map((name) => ({
    id: idByName.get(name) ?? `opt_${generateShortId()}`,
    name,
  }))
}

function sameSelectOptionNames(
  a: SelectOption[] | undefined,
  b: SelectOption[] | undefined
): boolean {
  const left = (a ?? []).map((opt) => opt.name)
  const right = (b ?? []).map((opt) => opt.name)
  return left.length === right.length && left.every((name, index) => name === right[index])
}

function toColumnDefinition(field: RecordField): ColumnDefinition {
  return {
    name: field.key,
    type: field.type,
    required: field.required,
    ...(field.type === 'select' ? { options: buildSelectOptions(field.options, undefined) } : {}),
  }
}

async function readActiveTable(
  principal: Principal,
  workspaceId: string,
  tableId: string | null
): Promise<TableDefinition | null> {
  if (!tableId) return null
  try {
    const { table } = await readTableUseCase.execute({
      principal,
      input: { workspaceId, tableId },
    })
    return table
  } catch (error) {
    if (error instanceof OrchestrationError && error.code === 'not_found') {
      return null
    }
    throw error
  }
}

/**
 * Ensures the `records` agent owns an active Sim Table whose columns match `records.fields`.
 * Creates the table when missing or deleted, adds new columns, updates changed metadata,
 * refuses type changes when rows exist, and leaves removed fields' columns intact as orphaned.
 */
export async function ensureAgentTable(
  params: EnsureAgentTableInput
): Promise<EnsureAgentTableResult> {
  const [agent] = await db
    .select({
      specTableId: agentBuilder.specTableId,
      specTableColumnIds: agentBuilder.specTableColumnIds,
    })
    .from(agentBuilder)
    .where(
      and(
        eq(agentBuilder.id, params.agentId),
        eq(agentBuilder.workspaceId, params.workspaceId),
        isNull(agentBuilder.deletedAt)
      )
    )
    .limit(1)
  if (!agent) throw new OrchestrationError('not_found', 'Agent not found')

  const existing = await readActiveTable(params.principal, params.workspaceId, agent.specTableId)
  if (!existing) {
    const { table } = await createTableUseCase.execute({
      principal: params.principal,
      input: {
        workspaceId: params.workspaceId,
        name: agentTableName(params.agentName),
        description: `Records table for ${params.agentName} (${params.records.entity.plural})`,
        schema: { columns: params.records.fields.map(toColumnDefinition) },
      },
    })
    const columnIds: Record<string, string> = {}
    for (const col of table.schema.columns) {
      if (col.id) columnIds[col.name] = col.id
    }
    await db
      .update(agentBuilder)
      .set({ specTableId: table.id, specTableColumnIds: columnIds })
      .where(
        and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
      )
    return { tableId: table.id, columnIds, created: true, orphanedFields: [] }
  }

  const prevColumnIds = agent.specTableColumnIds ?? {}
  let currentTable = existing
  const nextColumnIds: Record<string, string> = {}

  for (const field of params.records.fields) {
    const mappedId = prevColumnIds[field.key]
    const currentCol =
      (mappedId ? currentTable.schema.columns.find((col) => col.id === mappedId) : undefined) ??
      currentTable.schema.columns.find((col) => col.name === field.key)

    if (!currentCol) {
      const { table } = await addTableColumnUseCase.execute({
        principal: params.principal,
        input: {
          workspaceId: params.workspaceId,
          tableId: currentTable.id,
          column: toColumnDefinition(field),
        },
      })
      currentTable = table
      const added = currentTable.schema.columns.find((col) => col.name === field.key)
      if (added?.id) nextColumnIds[field.key] = added.id
      continue
    }

    if (currentCol.type !== field.type && currentTable.rowCount > 0) {
      throw new OrchestrationError(
        'conflict',
        `Cannot change type of field "${field.key}" from "${currentCol.type}" to "${field.type}" while the table has rows`
      )
    }

    const nextOptions =
      field.type === 'select' ? buildSelectOptions(field.options, currentCol.options) : undefined
    const needsUpdate =
      currentCol.name !== field.key ||
      currentCol.type !== field.type ||
      Boolean(currentCol.required) !== field.required ||
      (field.type === 'select' && !sameSelectOptionNames(currentCol.options, nextOptions))

    if (needsUpdate) {
      const { table } = await updateTableColumnUseCase.execute({
        principal: params.principal,
        input: {
          workspaceId: params.workspaceId,
          tableId: currentTable.id,
          columnName: currentCol.name,
          updates: {
            ...(currentCol.name !== field.key ? { name: field.key } : {}),
            ...(currentCol.type !== field.type ? { type: field.type } : {}),
            required: field.required,
            ...(field.type === 'select' ? { options: nextOptions } : {}),
          },
        },
      })
      currentTable = table
    }

    if (currentCol.id) nextColumnIds[field.key] = currentCol.id
  }

  const nextFieldKeys = new Set(params.records.fields.map((field) => field.key))
  const orphanedFields = Object.keys(prevColumnIds).filter((key) => !nextFieldKeys.has(key))

  await db
    .update(agentBuilder)
    .set({ specTableColumnIds: nextColumnIds })
    .where(
      and(eq(agentBuilder.id, params.agentId), eq(agentBuilder.workspaceId, params.workspaceId))
    )

  return {
    tableId: currentTable.id,
    columnIds: nextColumnIds,
    created: false,
    orphanedFields,
  }
}

/**
 * Renames the agent's owned Sim Table when the agent is renamed. Best-effort: logs and continues
 * if the table was deleted or the new name clashes with another table.
 */
export async function renameAgentTable(params: {
  principal: Principal
  workspaceId: string
  agentId: string
  nextName: string
}): Promise<void> {
  const [agent] = await db
    .select({ specTableId: agentBuilder.specTableId })
    .from(agentBuilder)
    .where(
      and(
        eq(agentBuilder.id, params.agentId),
        eq(agentBuilder.workspaceId, params.workspaceId),
        isNull(agentBuilder.deletedAt)
      )
    )
    .limit(1)
  if (!agent?.specTableId) return

  try {
    const result = await updateTableUseCase.execute({
      principal: params.principal,
      input: {
        workspaceId: params.workspaceId,
        tableId: agent.specTableId,
        name: agentTableName(params.nextName),
      },
    })
    if (result.failure) {
      logger.warn('Failed to rename agent table', {
        agentId: params.agentId,
        tableId: agent.specTableId,
      })
    }
  } catch (error) {
    logger.warn('Failed to rename agent table', {
      agentId: params.agentId,
      tableId: agent.specTableId,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}
