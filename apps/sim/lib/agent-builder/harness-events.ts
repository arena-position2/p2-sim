import type { LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

function summarizeUnknown(value: unknown): string {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value.slice(0, 240)
  try {
    const text = JSON.stringify(value)
    return text.length > 240 ? `${text.slice(0, 240)}...` : text
  } catch {
    return String(value).slice(0, 240)
  }
}

/** Short run_workflow result the Agent activity list can show. */
export function summarizeRunResult(output: unknown, error?: string): string {
  if (error?.trim()) return error.trim().slice(0, 240)
  return summarizeUnknown(output)
}

/** Client SSE payloads for Local Copilot events Agent Builder forwards live. */
export function copilotEventToClientPayload(
  event: LocalCopilotStreamEvent
): Record<string, unknown> | null {
  if (event.type === 'thinking_delta' && event.content) {
    return { type: 'thinking_delta', content: event.content }
  }
  if (event.type === 'text_delta' && event.content) {
    return { type: 'text_delta', content: event.content }
  }
  if (event.type === 'tool_call_start') {
    return {
      type: 'tool_call_start',
      toolCallId: event.toolCallId,
      toolName: event.toolName,
      args: event.args ?? {},
    }
  }
  if (event.type === 'tool_call_result') {
    return {
      type: 'tool_call_result',
      toolCallId: event.toolCallId,
      toolName: event.toolName,
      success: event.success,
      ...(event.error ? { error: event.error } : {}),
      result:
        event.toolName === 'run_workflow'
          ? summarizeRunResult(event.output, event.error)
          : summarizeUnknown(event.output),
    }
  }
  if (event.type === 'error') {
    return { type: 'error', message: event.message ?? 'Local Copilot failed' }
  }
  return null
}
