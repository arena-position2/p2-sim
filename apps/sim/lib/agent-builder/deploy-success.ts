import { checkRunOutput } from '@/lib/agent-builder/compile/output-check'
import type { AgentSpec } from '@/lib/agent-builder/spec'

/** Records skipExecute uses this status; it is still a successful deploy. */
export const DEPLOYED_NOT_RUN_STATUS = 204

export interface DeploySuccessFields {
  error?: string | null
  executeStatus?: number | null
  linkedWorkflows?: Array<{
    workflowName?: string | null
    error?: string | null
    curlCommand?: string | null
  }> | null
}

/** The first linked workflow that stored a deploy error or no curl, or null when every link succeeded. */
export function failedLinkedDeploy(
  result: DeploySuccessFields | null | undefined
): { workflowName: string; reason: string } | null {
  for (const linked of result?.linkedWorkflows ?? []) {
    const workflowName = linked.workflowName?.trim() || 'A linked workflow'
    if (linked.error?.trim()) {
      return { workflowName, reason: linked.error.trim() }
    }
    if (!linked.curlCommand?.trim()) {
      return { workflowName, reason: 'The deploy did not store a curl command.' }
    }
  }
  return null
}

/**
 * True when the sample run actually succeeded: no stored error, and HTTP 200-299.
 * A records deploy that skipped the run (204) stays success. HTTP 400 with an empty
 * error is a failure.
 */
export function isSuccessfulDeploy(result: DeploySuccessFields | null | undefined): boolean {
  if (!result || result.error) return false
  return (
    typeof result.executeStatus === 'number' &&
    result.executeStatus >= 200 &&
    result.executeStatus < 300
  )
}

function innerRunError(responseBody: string): string | null {
  const trimmed = responseBody.trim()
  if (!trimmed) return null
  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>
      if (record.success === false || (typeof record.error === 'string' && record.error.trim())) {
        return String(record.error ?? 'The sample run failed')
      }
      if (record.code === 'INVALID_INPUT') {
        return typeof record.message === 'string' && record.message.trim()
          ? record.message
          : 'INVALID_INPUT'
      }
    }
  } catch {
    // Event-stream bodies are not JSON; fall through to the INVALID_INPUT scan.
  }
  if (trimmed.includes('INVALID_INPUT')) {
    const match = trimmed.match(/Provide only one[^\n"]+/)
    return match?.[0] ?? 'INVALID_INPUT'
  }
  return null
}

/**
 * Why a deploy sample failed, or null when it succeeded. HTTP 2xx with an inner
 * workflow error such as INVALID_INPUT is still a failure.
 */
export function deploySampleError(params: {
  executeStatus: number
  responseBody: string
  skipExecute?: boolean
  output?: AgentSpec['output'] | null
}): string | null {
  if (params.skipExecute && params.executeStatus === DEPLOYED_NOT_RUN_STATUS) return null
  if (params.executeStatus < 200 || params.executeStatus >= 300) {
    return (
      innerRunError(params.responseBody) ?? `The sample run failed (HTTP ${params.executeStatus})`
    )
  }
  const inner = innerRunError(params.responseBody)
  if (inner) return inner
  if (params.output) {
    const issues = checkRunOutput(params.output, params.responseBody)
    if (issues.length > 0) return issues[0] ?? 'The sample run did not match the spec output'
  }
  return null
}
