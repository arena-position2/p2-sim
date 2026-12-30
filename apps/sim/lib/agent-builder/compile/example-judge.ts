import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import { checkRunOutput, readExecuteOutput } from '@/lib/agent-builder/compile/output-check'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import type { AgentSpec } from '@/lib/agent-builder/spec'

const logger = createLogger('AgentBuilderExampleJudge')

const MAX_JUDGED_OUTPUT_CHARS = 12_000

export interface ExampleVerdict {
  verdict: 'pass' | 'fail' | 'not-judged'
  reason: string
  failureKind?: 'http' | 'schema' | 'expectation'
}

interface JudgeExampleParams {
  spec: AgentSpec
  example: AgentSpec['examples'][number]
  statusCode: number
  responseBody: string
}

async function askJudge(params: JudgeExampleParams, output: unknown): Promise<ExampleVerdict> {
  const { config, provider } = getAgentBuilderProvider()
  let raw = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    temperature: 0,
    maxTokens: 600,
    messages: [
      {
        role: 'system',
        content: [
          'You grade one run of an AI agent against the expectation its author wrote.',
          'Pass only when the output meets the expectation. Ignore wording and formatting that the expectation does not ask for.',
          'Respond ONLY with JSON: {"verdict": "pass" | "fail", "reason": "<one sentence>"}',
        ].join('\n'),
      },
      {
        role: 'user',
        content: [
          `Agent: ${params.spec.name}`,
          `Goal: ${params.spec.goal}`,
          `\nInput:\n${JSON.stringify(params.example.input, null, 2)}`,
          `\nExpectation:\n${params.example.expectation}`,
          `\nOutput:\n${JSON.stringify(output, null, 2).slice(0, MAX_JUDGED_OUTPUT_CHARS)}`,
        ].join('\n'),
      },
    ],
  })) {
    if (chunk.type === 'text' && chunk.content) raw += chunk.content
  }

  const match = /\{[\s\S]*\}/.exec(raw)
  const parsed: unknown = match ? JSON.parse(match[0]) : null
  if (
    !isRecordLike(parsed) ||
    (parsed.verdict !== 'pass' && parsed.verdict !== 'fail') ||
    typeof parsed.reason !== 'string'
  ) {
    throw new Error('The judge returned no verdict')
  }
  return { verdict: parsed.verdict, reason: parsed.reason.trim() || 'No reason given' }
}

/**
 * Grades one spec example run. The run fails on a non-2xx status or an output that breaks the
 * spec's declared output, before the LLM judge reads it against the example's expectation.
 */
export async function judgeExampleRun(params: JudgeExampleParams): Promise<ExampleVerdict> {
  if (params.statusCode < 200 || params.statusCode >= 300) {
    return {
      verdict: 'fail',
      reason: `The run returned HTTP ${params.statusCode}`,
      failureKind: 'http',
    }
  }
  const issues = checkRunOutput(params.spec.output, params.responseBody)
  if (issues.length > 0)
    return { verdict: 'fail', reason: issues.join('; '), failureKind: 'schema' }

  const read = readExecuteOutput(params.responseBody)
  try {
    const judged = await askJudge(params, read.ok ? read.output : params.responseBody)
    return judged.verdict === 'fail' ? { ...judged, failureKind: 'expectation' } : judged
  } catch (error) {
    logger.warn('Could not judge an agent example run', {
      agentName: params.spec.name,
      error: getErrorMessage(error),
    })
    return { verdict: 'not-judged', reason: 'not judged' }
  }
}

/** Grades a later stage against its output schema. Stages have no authored expectation. */
export function judgeStageRun(params: {
  output: AgentSpec['output']
  statusCode: number
  responseBody: string
}): ExampleVerdict {
  if (params.statusCode < 200 || params.statusCode >= 300) {
    return {
      verdict: 'fail',
      reason: `The run returned HTTP ${params.statusCode}`,
      failureKind: 'http',
    }
  }
  const issues = checkRunOutput(params.output, params.responseBody)
  if (issues.length > 0)
    return { verdict: 'fail', reason: issues.join('; '), failureKind: 'schema' }
  return { verdict: 'pass', reason: 'The stage output matched its schema' }
}
