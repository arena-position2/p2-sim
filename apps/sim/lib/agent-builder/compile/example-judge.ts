import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import { checkRunOutput, readExecuteOutput } from '@/lib/agent-builder/compile/output-check'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import type { AgentSpec } from '@/lib/agent-builder/spec'

const logger = createLogger('AgentBuilderExampleJudge')

const MAX_JUDGED_OUTPUT_CHARS = 12_000

export interface ExampleVerdict {
  verdict: 'pass' | 'fail'
  reason: string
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
    return { verdict: 'fail', reason: `The run returned HTTP ${params.statusCode}` }
  }
  const issues = checkRunOutput(params.spec.output, params.responseBody)
  if (issues.length > 0) return { verdict: 'fail', reason: issues.join('; ') }

  const read = readExecuteOutput(params.responseBody)
  try {
    return await askJudge(params, read.ok ? read.output : params.responseBody)
  } catch (error) {
    logger.warn('Could not judge an agent example run', {
      agentName: params.spec.name,
      error: getErrorMessage(error),
    })
    return { verdict: 'fail', reason: 'The output matches the schema but could not be judged' }
  }
}
