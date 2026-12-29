import { sleep } from '@sim/utils/helpers'
import { generateId } from '@sim/utils/id'
import {
  type AgentSpecStyle,
  type ExecuteEnvelope,
  executeEnvelopeForStyle,
} from '@/lib/agent-builder/agent-spec'
import { isExecuteFailureEnvelope } from '@/lib/agent-builder/suite-judge'
import { WORKFLOW_EXECUTION_ID_HEADER } from '@/lib/api/contracts/workflows'
import { consumeWorkflowStream, createSseLineParser } from '@/lib/app-builder/workflow-stream'
import { getInternalApiBaseUrl } from '@/lib/core/utils/urls'
import {
  AGENT_STREAM_PROTOCOL_HEADER_LABEL,
  AGENT_STREAM_PROTOCOL_V1,
} from '@/lib/workflows/streaming/agent-stream-protocol'
import type { LocalCopilotStreamEvent } from '@/local-copilot/lib/types'

export type HarnessRun = {
  workflowId: string
  input: Record<string, unknown>
  success: boolean
  output: unknown
  error?: string
  statusCode: number
  outputBody: string
  responseStyle: AgentSpecStyle
  runState: 'draft' | 'deployed'
  streamSections: string[]
  thinkingSeen: boolean
  toolCallsSeen: boolean
  executionId?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** True when the caller stopped the harness, or the fetch/stream aborted. */
export function isHarnessAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true
  return error instanceof Error && error.name === 'AbortError'
}

function curlForWorkflow(
  curlCommand: string | null | undefined,
  workflowId: string
): string | null {
  if (!curlCommand) return null
  const marker = `/api/workflows/${workflowId}/execute`
  const blocks = curlCommand.split(/\n{2,}/)
  return (
    blocks.find((block) => block.includes(marker)) ??
    (curlCommand.includes(marker) ? curlCommand : null)
  )
}

function readApiKeyFromCurl(curlCommand: string | null | undefined): string | null {
  if (!curlCommand) return null
  const match = /X-API-Key:\s*([^\s"\\]+)/i.exec(curlCommand)
  return match?.[1]?.trim() || null
}

function readEmailFromCurl(curlCommand: string | null | undefined): string | null {
  if (!curlCommand) return null
  const match = /X-Sim-Email:\s*([^\s"\\]+)/i.exec(curlCommand)
  return match?.[1]?.trim() || null
}

function executeInputBody(input: Record<string, unknown>): Record<string, unknown> {
  if ('input' in input) return input
  return { input }
}

/** Reads a JSON Render agent-events-v1 body, including `/run/steps` frames. */
export async function consumeExecuteStream(
  body: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): Promise<{
  finalData: unknown
  error: string | null
  sections: string[]
  thinkingSeen: boolean
  toolCallsSeen: boolean
}> {
  const state = await consumeWorkflowStream(body, signal ?? new AbortController().signal)
  const sections = state.steps.flatMap((step) => {
    if (step.status !== 'done' && step.status !== 'error') return []
    const names = [step.name, step.slug].filter((value) => value.trim().length > 0)
    return names
  })
  return {
    finalData: state.finalData,
    error: state.error || (state.status === 'error' ? 'Stream failed.' : null),
    sections,
    thinkingSeen: state.blocks.some((block) => block.thinking.trim().length > 0),
    toolCallsSeen: state.blocks.some((block) => Object.keys(block.tools).length > 0),
  }
}

/**
 * Draft execute uses canvas execution-events (`data: { type, data }`), not
 * public agent-events `event: final` frames.
 */
async function consumeDraftExecuteStream(
  body: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): Promise<{
  finalData: unknown
  error: string | null
  sections: string[]
  thinkingSeen: boolean
  toolCallsSeen: boolean
}> {
  const reader = body.getReader()
  const cancelReader = () => {
    void reader.cancel()
  }
  signal?.addEventListener('abort', cancelReader, { once: true })
  const decoder = new TextDecoder()
  const parser = createSseLineParser()
  let finalData: unknown
  let error: string | null = null
  const sections: string[] = []
  let thinkingSeen = false
  let toolCallsSeen = false

  const applyFrame = (frame: unknown) => {
    if (!isRecord(frame) || typeof frame.type !== 'string') return
    const data = isRecord(frame.data) ? frame.data : {}
    switch (frame.type) {
      case 'stream:thinking':
        if (typeof data.text === 'string' && data.text.trim()) thinkingSeen = true
        return
      case 'stream:tool':
        toolCallsSeen = true
        return
      case 'block:completed':
        if (typeof data.blockName === 'string' && data.blockName.trim()) {
          sections.push(data.blockName)
        }
        return
      case 'execution:completed':
        finalData = {
          success: data.success !== false,
          output: data.output,
        }
        if (data.success === false) {
          error = typeof data.error === 'string' ? data.error : 'Execution failed.'
        }
        return
      case 'execution:error':
        error = typeof data.error === 'string' ? data.error : 'Execution failed.'
        return
      case 'execution:cancelled':
        error = 'Execution cancelled.'
        return
      default:
        return
    }
  }

  const applyLines = (lines: ReturnType<ReturnType<typeof createSseLineParser>['push']>) => {
    for (const line of lines) {
      if (line.type === 'frame') applyFrame(line.value)
    }
  }

  try {
    while (true) {
      signal?.throwIfAborted()
      const { done, value } = await reader.read()
      if (done) break
      applyLines(parser.push(decoder.decode(value, { stream: true })))
    }
    applyLines(parser.push(decoder.decode()))
    applyLines(parser.flush())
  } catch (error) {
    if (isHarnessAbortError(error, signal)) {
      throw error instanceof Error ? error : new DOMException('Stopped.', 'AbortError')
    }
    throw error
  } finally {
    signal?.removeEventListener('abort', cancelReader)
    reader.releaseLock()
  }

  signal?.throwIfAborted()
  return { finalData, error, sections, thinkingSeen, toolCallsSeen }
}

/** True when Test could not read a terminal execute body from the stream. */
export function isHarnessStreamProtocolError(message: string): boolean {
  return (
    message.includes('Stream ended without a final frame') ||
    message.includes('Stream execute returned no body')
  )
}

/** Polls `/api/jobs/{jobId}` until the async execute finishes or times out. */
export async function pollWorkflowJob(params: {
  jobId: string
  headers: Record<string, string>
  signal?: AbortSignal
}): Promise<{ statusCode: number; body: unknown; error?: string }> {
  const origin = getInternalApiBaseUrl()
  for (let attempt = 0; attempt < 120; attempt++) {
    params.signal?.throwIfAborted()
    // boundary-raw-fetch: poll async workflow job status on the public jobs API
    const response = await fetch(`${origin}/api/jobs/${params.jobId}`, {
      method: 'GET',
      headers: params.headers,
      signal: params.signal,
    })
    const json: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      return {
        statusCode: response.status,
        body: json,
        error: `Job poll failed with HTTP ${response.status}.`,
      }
    }
    if (isRecord(json)) {
      const status = typeof json.status === 'string' ? json.status : ''
      if (status === 'completed') {
        const body = json.output ?? json
        const failed = isRecord(body) && body.success === false
        return {
          statusCode: failed ? 500 : 200,
          body,
          ...(failed
            ? {
                error:
                  typeof body.error === 'string'
                    ? body.error
                    : 'Async job completed unsuccessfully.',
              }
            : {}),
        }
      }
      if (status === 'failed' || status === 'cancelled') {
        return {
          statusCode: 500,
          body: json,
          error: typeof json.error === 'string' ? json.error : `Async job ${status}.`,
        }
      }
    }
    await sleep(1000)
    params.signal?.throwIfAborted()
  }
  return { statusCode: 504, body: { error: 'Async job timed out.' }, error: 'Async job timed out.' }
}

/**
 * Runs one harness case through the public execute API. Copilot run_workflow is
 * not the judge source.
 */
export async function runHarnessCase(params: {
  workflowId: string
  input: Record<string, unknown>
  deployed: boolean
  responseStyle: AgentSpecStyle
  envelope?: ExecuteEnvelope
  cookieHeader?: string
  curlCommand?: string | null
  userEmail?: string
  signal?: AbortSignal
  onEvent?: (event: LocalCopilotStreamEvent) => void
}): Promise<HarnessRun> {
  const toolCallId = generateId()
  const envelope = params.envelope ?? executeEnvelopeForStyle(params.responseStyle)
  const runState = params.deployed ? 'deployed' : 'draft'
  params.onEvent?.({
    type: 'tool_call_start',
    toolCallId,
    toolName: 'run_workflow',
    args: { workflowId: params.workflowId, responseStyle: params.responseStyle, runState },
  })

  const fail = (statusCode: number, error: string, output: unknown = { error }): HarnessRun => {
    const outputBody = JSON.stringify(output, null, 2)
    params.onEvent?.({
      type: 'tool_call_result',
      toolCallId,
      toolName: 'run_workflow',
      success: false,
      output,
      error,
    })
    return {
      workflowId: params.workflowId,
      input: params.input,
      success: false,
      output,
      error,
      statusCode,
      outputBody,
      responseStyle: params.responseStyle,
      runState,
      streamSections: [],
      thinkingSeen: false,
      toolCallsSeen: false,
    }
  }

  if (!params.deployed && params.responseStyle === 'async') {
    return fail(400, 'Async cases run only after deploy.')
  }

  const origin = getInternalApiBaseUrl()
  const workflowCurl = params.deployed
    ? curlForWorkflow(params.curlCommand, params.workflowId)
    : null
  const payerEmail = params.userEmail || readEmailFromCurl(workflowCurl) || undefined
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(payerEmail ? { 'X-Sim-Email': payerEmail } : {}),
  }
  if (params.deployed) {
    const apiKey = readApiKeyFromCurl(workflowCurl)
    if (!apiKey) return fail(401, 'Deployed suite is missing the API key curl for this workflow.')
    headers['X-API-Key'] = apiKey
  } else if (params.cookieHeader) {
    headers.cookie = params.cookieHeader
  } else {
    return fail(401, 'Draft suite is missing the session cookie.')
  }

  if (envelope.stream) {
    headers[AGENT_STREAM_PROTOCOL_HEADER_LABEL] = AGENT_STREAM_PROTOCOL_V1
  }

  const payload: Record<string, unknown> = {
    ...executeInputBody(params.input),
    ...(params.deployed ? {} : { useDraftState: true }),
    ...(envelope.stream ? { stream: true } : {}),
    ...(envelope.includeSteps ? { includeSteps: true } : {}),
    ...(envelope.includeThinking ? { includeThinking: true } : {}),
    ...(envelope.includeToolCalls ? { includeToolCalls: true } : {}),
  }

  try {
    params.signal?.throwIfAborted()
    // boundary-raw-fetch: harness judges the public workflow execute envelope
    const response = await fetch(`${origin}/api/workflows/${params.workflowId}/execute`, {
      method: 'POST',
      headers: {
        ...headers,
        ...(envelope.async ? { 'X-Execution-Mode': 'async' } : {}),
      },
      body: JSON.stringify(payload),
      signal: params.signal,
    })
    const headerExecutionId =
      response.headers.get(WORKFLOW_EXECUTION_ID_HEADER)?.trim() || undefined

    if (envelope.async) {
      const json: unknown = await response.json().catch(() => null)
      if (
        response.status !== 202 ||
        !isRecord(json) ||
        typeof json.jobId !== 'string' ||
        typeof json.executionId !== 'string'
      ) {
        return fail(
          response.status,
          'Async execute did not return 202 with a jobId and executionId.',
          json ?? { error: 'Async execute failed.' }
        )
      }
      const polled = await pollWorkflowJob({ jobId: json.jobId, headers, signal: params.signal })
      const outputBody = JSON.stringify(polled.body, null, 2)
      const success = polled.statusCode >= 200 && polled.statusCode < 300 && !polled.error
      params.onEvent?.({
        type: 'tool_call_result',
        toolCallId,
        toolName: 'run_workflow',
        success,
        output: polled.body,
        ...(polled.error ? { error: polled.error } : {}),
      })
      return {
        workflowId: params.workflowId,
        input: params.input,
        success,
        output: polled.body,
        ...(polled.error ? { error: polled.error } : {}),
        statusCode: polled.statusCode,
        outputBody,
        responseStyle: params.responseStyle,
        runState,
        streamSections: [],
        thinkingSeen: false,
        toolCallsSeen: false,
        ...(typeof json.executionId === 'string' ? { executionId: json.executionId } : {}),
      }
    }

    if (envelope.stream) {
      if (!response.ok) {
        const text = await response.text()
        let parsed: unknown = text
        try {
          parsed = JSON.parse(text) as unknown
        } catch {
          parsed = { error: text || `HTTP ${response.status}` }
        }
        return fail(response.status, `HTTP ${response.status}`, parsed)
      }
      if (!response.body) return fail(500, 'Stream execute returned no body.')
      const consumed = params.deployed
        ? await consumeExecuteStream(response.body, params.signal)
        : await consumeDraftExecuteStream(response.body, params.signal)
      if (consumed.finalData === undefined || consumed.finalData === null) {
        return fail(500, consumed.error ?? 'Stream ended without a final frame.')
      }
      const completed = consumed.finalData
      const output =
        isRecord(completed) && completed.output !== undefined ? completed.output : completed
      const outputBody = JSON.stringify({ output }, null, 2)
      const completedFailed = isRecord(completed) && completed.success === false
      const success = response.ok && !consumed.error && !completedFailed
      const streamError = !success
        ? (consumed.error ?? (completedFailed ? 'Execution failed.' : `HTTP ${response.status}`))
        : undefined
      params.onEvent?.({
        type: 'tool_call_result',
        toolCallId,
        toolName: 'run_workflow',
        success,
        output,
        ...(streamError ? { error: streamError } : {}),
      })
      return {
        workflowId: params.workflowId,
        input: params.input,
        success,
        output,
        ...(streamError ? { error: streamError } : {}),
        statusCode: success ? response.status : response.status >= 400 ? response.status : 500,
        outputBody,
        responseStyle: params.responseStyle,
        runState,
        streamSections: consumed.sections,
        thinkingSeen: consumed.thinkingSeen,
        toolCallsSeen: consumed.toolCallsSeen,
        ...(headerExecutionId ? { executionId: headerExecutionId } : {}),
      }
    }

    const text = await response.text()
    let parsed: unknown = text
    try {
      parsed = JSON.parse(text) as unknown
    } catch {
      parsed = { error: text || `HTTP ${response.status}` }
    }
    const outputBody = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2)
    const envelopeFailed = isExecuteFailureEnvelope(parsed)
    const success = response.ok && !envelopeFailed
    const statusCode = success ? response.status : response.status >= 400 ? response.status : 500
    const error = !success
      ? envelopeFailed && isRecord(parsed) && typeof parsed.error === 'string'
        ? parsed.error
        : `HTTP ${statusCode}`
      : undefined
    params.onEvent?.({
      type: 'tool_call_result',
      toolCallId,
      toolName: 'run_workflow',
      success,
      output: parsed,
      ...(error ? { error } : {}),
    })
    return {
      workflowId: params.workflowId,
      input: params.input,
      success,
      output: parsed,
      ...(error ? { error } : {}),
      statusCode,
      outputBody,
      responseStyle: params.responseStyle,
      runState,
      streamSections: [],
      thinkingSeen: false,
      toolCallsSeen: false,
      ...(headerExecutionId ? { executionId: headerExecutionId } : {}),
    }
  } catch (error) {
    if (isHarnessAbortError(error, params.signal)) throw error
    return fail(500, error instanceof Error ? error.message : 'Execute request failed.')
  }
}
