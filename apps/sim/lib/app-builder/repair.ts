/** One repair turn: a generated spec that fails validation is sent back to the model once. */
export const MAX_REPAIR_ATTEMPTS = 1
export const REPAIR_ISSUE_CAP = 10

export type RepairRequest = {
  issues: string[]
  previousSpec: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** Reads the repair field of a generate request. Returns null when there is nothing to repair. */
export function readRepairRequest(value: unknown): RepairRequest | null {
  if (!isRecord(value) || !isRecord(value.previousSpec)) return null
  const issues = Array.isArray(value.issues)
    ? value.issues
        .filter((issue): issue is string => typeof issue === 'string')
        .slice(0, REPAIR_ISSUE_CAP)
    : []
  return issues.length > 0 ? { issues, previousSpec: value.previousSpec } : null
}
