import { isPlainRecord } from '@sim/utils/object'

const GENERIC_WORKFLOW_RUN_FAILURE = 'Workflow execution failed.'

function stringError(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

/**
 * The browser run reports `success: false` with the block error on the result.
 * The generic completion sentence hides that error from the model.
 */
export function workflowRunFailureMessage(result: unknown): string {
  if (!isPlainRecord(result)) return GENERIC_WORKFLOW_RUN_FAILURE
  const direct = stringError(result.error)
  if (direct) return direct
  if (isPlainRecord(result.execution)) {
    const nested = stringError(result.execution.error)
    if (nested) return nested
  }
  return GENERIC_WORKFLOW_RUN_FAILURE
}
