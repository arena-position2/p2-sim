import { isPlainRecord } from '@sim/utils/object'

/**
 * Size-only facts about a code-execution result for its `tool_call` audit row,
 * so a run that printed nothing can be told apart from output lost on the way
 * to the model. Never carries stdout or return-value content.
 */
export function summarizeToolOutputForAudit(
  toolName: string,
  result: unknown
): Record<string, unknown> | undefined {
  if (toolName !== 'function_execute' || !isPlainRecord(result)) return undefined
  return {
    stdoutChars: typeof result.stdout === 'string' ? result.stdout.length : 0,
    hasResult: result.result !== undefined && result.result !== null,
    filesCount: Array.isArray(result.files) ? result.files.length : 0,
    ...(typeof result.sandboxSession === 'string' ? { sandboxSession: result.sandboxSession } : {}),
  }
}
