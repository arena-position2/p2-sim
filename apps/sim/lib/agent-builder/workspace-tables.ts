import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { listTables } from '@/lib/table/service'

const logger = createLogger('AgentBuilderWorkspaceTables')

const MAX_TABLES = 20

/**
 * Lists the workspace's tables with their column names and types so the
 * workflow build prompt can wire `table_v2` blocks without guessing a schema.
 * Returns an empty string when the workspace has no tables or the read fails.
 */
export async function summarizeWorkspaceTables(workspaceId: string): Promise<string> {
  try {
    const tables = await listTables(workspaceId)
    return tables
      .slice(0, MAX_TABLES)
      .map((table) => {
        const columns = table.schema.columns
          .map((column) => `${column.name}:${column.type}${column.required ? '!' : ''}`)
          .join(', ')
        return `- "${table.name}" (tableId: ${table.id}) columns: ${columns || '(none)'}`
      })
      .join('\n')
  } catch (error) {
    logger.warn('Could not list workspace tables for workflow prompt', {
      workspaceId,
      error: getErrorMessage(error),
    })
    return ''
  }
}
