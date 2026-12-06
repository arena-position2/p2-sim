import { Readable } from 'node:stream'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike, toArray } from '@sim/utils/object'
import {
  executeCopilotFileUseCase,
  resolveCopilotWorkspaceFileReference,
} from '@/lib/mothership/application/execute-file-use-case'
import { executeCopilotTableUseCase } from '@/lib/mothership/application/execute-table-use-case'
import { messageForCopilotTableError } from '@/lib/mothership/auth/table-delegation'
import type { ToolExecutionContext as CopilotToolExecutionContext } from '@/lib/mothership/tool-executor/types'
import { readTableUseCase, updateTableUseCase } from '@/lib/table/application/tables'
import { CSV_SYNC_MAX_FILE_SIZE_BYTES, type CsvHeaderMapping } from '@/lib/table/import'
import { performCreateTableFromCsv, performTableCsvImport } from '@/lib/table/orchestration'
import { getUserSettings } from '@/lib/users/queries'
import { fileOperations } from '@/lib/workspace-files/application/operations'
import { readWorkspaceFileContent } from '@/lib/workspace-files/application/read-workspace-file-content'
import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'
import { resolveLocalTableName } from '@/local-copilot/lib/tools/user-table-name'

const logger = createLogger('LocalCopilotUserTableImport')

type ImportSuccess = { success: true; message: string; data: unknown }
type ImportFailure = { success: false; message: string; data?: unknown }

function ok(message: string, data: unknown): ImportSuccess {
  return { success: true, message, data }
}

function fail(message: string, data?: unknown): ImportFailure {
  return data === undefined ? { success: false, message } : { success: false, message, data }
}

function isImportFailure(value: unknown): value is ImportFailure {
  return isRecordLike(value) && value.success === false && typeof value.message === 'string'
}

function stringArg(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function parseImportMode(raw: unknown): 'append' | 'replace' | ImportFailure {
  if (raw === undefined || raw === null || raw === '') return 'append'
  if (raw === 'append' || raw === 'replace') return raw
  return fail('args.mode must be "append" or "replace"')
}

function parseMapping(raw: unknown): CsvHeaderMapping | undefined | ImportFailure {
  if (raw === undefined || raw === null) return undefined
  if (!isRecordLike(raw))
    return fail('args.mapping must be an object of csvHeader → columnName|null')
  const mapping: CsvHeaderMapping = {}
  for (const [header, target] of Object.entries(raw)) {
    if (target === null) {
      mapping[header] = null
      continue
    }
    if (typeof target !== 'string' || !target.trim()) {
      return fail(`args.mapping["${header}"] must be a column name string or null`)
    }
    mapping[header] = target.trim()
  }
  return mapping
}

function parseCreateColumns(raw: unknown): string[] | undefined | ImportFailure {
  if (raw === undefined || raw === null) return undefined
  const list = toArray(raw)
  const columns: string[] = []
  for (const entry of list) {
    if (typeof entry !== 'string' || !entry.trim()) {
      return fail('args.createColumns must be an array of CSV header strings')
    }
    columns.push(entry.trim())
  }
  return columns
}

function fallbackDelimiterForFileName(fileName: string): ',' | '\t' {
  return fileName.toLowerCase().endsWith('.tsv') ? '\t' : ','
}

async function resolveTimezone(userId: string): Promise<string> {
  try {
    return (await getUserSettings(userId)).timezone ?? 'UTC'
  } catch (error) {
    logger.warn('Failed to load user timezone for table import; using UTC', {
      userId,
      error: getErrorMessage(error),
    })
    return 'UTC'
  }
}

async function loadCsvFileBuffer(
  ctx: ToolExecutionContext,
  toolContext: CopilotToolExecutionContext,
  filePath: string
): Promise<{ content: Buffer; fileName: string } | ImportFailure> {
  const reference = filePath.trim().replace(/\/+$/, '')
  if (!reference.startsWith('files/') && !reference.startsWith('uploads/')) {
    return fail(
      `args.filePath must be a files/ or uploads/ VFS path (got "${filePath}"). Materialize chat uploads first.`
    )
  }
  if (!/\.(csv|tsv)$/i.test(reference)) {
    return fail('args.filePath must point to a .csv or .tsv file')
  }

  try {
    const file = await resolveCopilotWorkspaceFileReference(
      toolContext,
      fileOperations.readContent,
      { workspaceId: ctx.workspaceId, reference }
    )
    const { content } = await executeCopilotFileUseCase(toolContext, readWorkspaceFileContent, {
      fileId: file.id,
      assertedWorkspaceId: ctx.workspaceId,
      maxBytes: CSV_SYNC_MAX_FILE_SIZE_BYTES,
    })
    if (content.byteLength === 0) return fail(`File "${reference}" is empty`)
    if (content.byteLength > CSV_SYNC_MAX_FILE_SIZE_BYTES) {
      return fail(
        `File exceeds maximum allowed size of ${CSV_SYNC_MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB`
      )
    }
    const fileName =
      (typeof file.name === 'string' && file.name.trim()) ||
      reference.split('/').pop() ||
      'import.csv'
    return { content, fileName }
  } catch (error) {
    const message = messageForCopilotTableError(
      error,
      getErrorMessage(error, `Failed to read "${reference}"`)
    )
    return fail(message)
  }
}

/**
 * Imports CSV rows into an existing table (`append` or `replace`).
 */
export async function executeUserTableImportFile(
  args: Record<string, unknown>,
  ctx: ToolExecutionContext,
  toolContext: CopilotToolExecutionContext
): Promise<ImportSuccess | ImportFailure> {
  const tableId = stringArg(args, 'tableId')
  if (!tableId) return fail('args.tableId is required for import_file')
  const filePath = stringArg(args, 'filePath')
  if (!filePath) return fail('args.filePath is required for import_file')

  const mode = parseImportMode(args.mode)
  if (isImportFailure(mode)) return mode
  const mapping = parseMapping(args.mapping)
  if (isImportFailure(mapping)) return mapping
  const createColumns = parseCreateColumns(args.createColumns)
  if (isImportFailure(createColumns)) return createColumns

  const loaded = await loadCsvFileBuffer(ctx, toolContext, filePath)
  if (isImportFailure(loaded)) return loaded

  const tableResult = await executeCopilotTableUseCase(
    toolContext,
    readTableUseCase,
    { tableId, workspaceId: ctx.workspaceId },
    { tableId }
  )
  const timezone = await resolveTimezone(ctx.userId)
  const outcome = await performTableCsvImport({
    table: tableResult.table,
    workspaceId: ctx.workspaceId,
    userId: ctx.userId,
    fileStream: Readable.from(loaded.content),
    fileName: loaded.fileName,
    fallbackDelimiter: fallbackDelimiterForFileName(loaded.fileName),
    mode,
    ...(mapping ? { mapping } : {}),
    ...(createColumns ? { createColumns } : {}),
    timezone,
    capabilityGovernedUserId: ctx.userId,
  })

  if (!outcome.success || !outcome.data) {
    return fail(outcome.error || 'CSV import failed', outcome.details)
  }

  return ok(
    `Imported ${outcome.data.insertedCount} row(s) into table (${outcome.data.mode})`,
    outcome.data
  )
}

/**
 * Creates a new table from a CSV/TSV workspace file and loads its rows.
 */
export async function executeUserTableCreateFromFile(
  args: Record<string, unknown>,
  ctx: ToolExecutionContext,
  toolContext: CopilotToolExecutionContext
): Promise<ImportSuccess | ImportFailure> {
  const filePath = stringArg(args, 'filePath')
  if (!filePath) return fail('args.filePath is required for create_from_file')

  const loaded = await loadCsvFileBuffer(ctx, toolContext, filePath)
  if (isImportFailure(loaded)) return loaded

  const timezone = await resolveTimezone(ctx.userId)
  const outcome = await performCreateTableFromCsv({
    workspaceId: ctx.workspaceId,
    userId: ctx.userId,
    fileStream: Readable.from(loaded.content),
    fileName: loaded.fileName,
    fallbackDelimiter: fallbackDelimiterForFileName(loaded.fileName),
    folderId: null,
    timezone,
    capabilityGovernedUserId: ctx.userId,
  })

  if (!outcome.success || !outcome.data) {
    return fail(outcome.error || 'Failed to create table from file')
  }

  let table = outcome.data.table
  const requestedName = stringArg(args, 'name')
  if (requestedName) {
    const resolved = resolveLocalTableName(requestedName)
    if ('error' in resolved) return fail(resolved.error)
    if (resolved.name !== table.name) {
      const renamed = await executeCopilotTableUseCase(
        toolContext,
        updateTableUseCase,
        {
          tableId: table.id,
          workspaceId: ctx.workspaceId,
          name: resolved.name,
          ...(typeof args.description === 'string' ? { description: args.description } : {}),
        },
        { tableId: table.id }
      )
      if (renamed.table) {
        table = {
          id: renamed.table.id,
          name: renamed.table.name,
          description: renamed.table.description ?? null,
          schema: renamed.table.schema,
          rowCount: table.rowCount,
        }
      }
    }
  } else if (typeof args.description === 'string' && args.description.trim()) {
    await executeCopilotTableUseCase(
      toolContext,
      updateTableUseCase,
      {
        tableId: table.id,
        workspaceId: ctx.workspaceId,
        description: args.description.trim(),
      },
      { tableId: table.id }
    )
  }

  return ok(`Created table "${table.name}" from ${loaded.fileName}`, {
    table,
    sourceFile: loaded.fileName,
    filePath,
    ...(outcome.data.rejections ? { rejections: outcome.data.rejections } : {}),
  })
}
