/**
 * Arena Local Copilot `user_table` operations. Keep in sync with
 * `SUPPORTED_OPERATIONS` in `user-table.ts` and the Local tool schema patch.
 */
export const LOCAL_USER_TABLE_OPERATIONS = [
  'list',
  'create',
  'create_from_file',
  'import_file',
  'get',
  'get_schema',
  'rename',
  'insert_row',
  'batch_insert_rows',
  'get_row',
  'query_rows',
  'update_row',
  'delete_row',
  'add_column',
  'rename_column',
  'delete_column',
  'update_column',
  'add_workflow_group',
  'list_workflow_outputs',
  'delete',
] as const

export type LocalUserTableOperation = (typeof LOCAL_USER_TABLE_OPERATIONS)[number]
