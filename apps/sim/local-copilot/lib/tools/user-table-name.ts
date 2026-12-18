import { NAME_PATTERN, TABLE_LIMITS } from '@/lib/table/constants'
import { sanitizeName } from '@/lib/table/import'

/**
 * Normalizes a Copilot-supplied table name to NAME_PATTERN. Display titles with
 * spaces become snake_case; already-valid names are unchanged.
 */
export function resolveLocalTableName(
  raw: string
): { name: string; requestedName: string; sanitized: boolean } | { error: string } {
  const requestedName = raw.trim()
  if (!requestedName) {
    return {
      error:
        'args.name is required. Use a snake_case identifier like input_file_name (put the human title in description).',
    }
  }

  let name = NAME_PATTERN.test(requestedName) ? requestedName : sanitizeName(requestedName, 'table')

  if (name.length > TABLE_LIMITS.MAX_TABLE_NAME_LENGTH) {
    name = name.slice(0, TABLE_LIMITS.MAX_TABLE_NAME_LENGTH).replace(/_+$/g, '')
  }

  if (!NAME_PATTERN.test(name)) {
    return {
      error:
        `Invalid table name: "${requestedName}". Use a snake_case identifier like ` +
        'input_file_name (letters, digits, underscore; put the human title in description).',
    }
  }

  return {
    name,
    requestedName,
    sanitized: name !== requestedName,
  }
}
