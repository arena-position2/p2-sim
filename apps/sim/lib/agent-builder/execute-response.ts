import type { Principal } from '@sim/auth/principal'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { readLogDetailUseCase } from '@/lib/logs/application/read-log-detail'

const logger = createLogger('AgentBuilderExecuteResponse')

/** Model and tool frames hang off a block span. They are not workflow blocks. */
const NESTED_SPAN_TYPES = new Set(['tool', 'model'])

interface SpanNode {
  name?: string
  type?: string
  blockId?: string
  output?: unknown
  iterationIndex?: number
  errorMessage?: string
  contentWithheld?: true
  children?: SpanNode[]
}

function isSpanNode(value: unknown): value is SpanNode {
  return value !== null && typeof value === 'object'
}

function blockLabel(span: SpanNode): string {
  const name = span.name?.trim() || span.blockId || 'Block'
  if (span.iterationIndex === undefined) return name
  if (/\biteration\b/i.test(name)) return name
  return `${name} (iteration ${span.iterationIndex})`
}

function spanOutput(span: SpanNode): unknown {
  if (span.output !== undefined) return span.output
  if (typeof span.errorMessage === 'string' && span.errorMessage.length > 0) {
    return { error: span.errorMessage }
  }
  if (span.contentWithheld) return { contentWithheld: true }
  return undefined
}

/**
 * Every workflow block that ran, in trace order, keyed by block name.
 * A block that runs more than once keeps each result. Nested tool and model
 * frames are omitted; their data stays on the block that called them.
 */
function blockOutputsFromTraceSpans(spans: unknown): Record<string, unknown> | null {
  const collected: Array<{ label: string; output: unknown }> = []

  const visit = (nodes: unknown) => {
    if (!Array.isArray(nodes)) return
    for (const node of nodes) {
      if (!isSpanNode(node)) continue
      const isBlock = typeof node.blockId === 'string' && node.blockId.length > 0
      const isNestedCall = node.type !== undefined && NESTED_SPAN_TYPES.has(node.type)
      if (isBlock && !isNestedCall) {
        const output = spanOutput(node)
        if (output !== undefined) collected.push({ label: blockLabel(node), output })
      }
      visit(node.children)
    }
  }

  visit(spans)
  if (collected.length === 0) return null

  const seen = new Map<string, number>()
  const blockOutputs: Record<string, unknown> = {}
  for (const item of collected) {
    const count = seen.get(item.label) ?? 0
    seen.set(item.label, count + 1)
    const key = count === 0 ? item.label : `${item.label} (${count + 1})`
    blockOutputs[key] = item.output
  }
  return blockOutputs
}

function withBlockOutputs(responseText: string, blockOutputs: Record<string, unknown>): string {
  try {
    const parsed: unknown = JSON.parse(responseText)
    if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const rest: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (key === 'blockOutputs') continue
        rest[key] = value
      }
      return JSON.stringify({ blockOutputs, ...rest }, null, 2)
    }
    return JSON.stringify({ blockOutputs, output: parsed }, null, 2)
  } catch {
    return JSON.stringify({ blockOutputs, output: responseText }, null, 2)
  }
}

/**
 * Adds every block's output to a deployed-workflow response.
 * The execute API's `output` is only the terminal block. Agent Builder shows
 * the whole run: `blockOutputs` is keyed by block name, in execution order.
 * The original response is returned unchanged when the run trace is unavailable.
 */
export async function enrichExecuteResponseWithBlockOutputs(params: {
  workspaceId: string
  principal: Principal
  executionId: string
  responseText: string
}): Promise<string> {
  const { workspaceId, principal, executionId, responseText } = params
  if (!responseText.trim() || !executionId) return responseText

  try {
    let spans: unknown
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const result = await readLogDetailUseCase.execute({
          principal,
          input: {
            workspaceId,
            lookupColumn: 'executionId',
            lookupValue: executionId,
          },
        })
        spans = result.detail.executionData.traceSpans
      } catch (error) {
        if (!(error instanceof OrchestrationError) || error.code !== 'not_found') throw error
      }
      if (Array.isArray(spans) && spans.length > 0) break
      if (attempt < 3) await sleep(200)
    }

    const blockOutputs = blockOutputsFromTraceSpans(spans)
    if (!blockOutputs) return responseText
    return withBlockOutputs(responseText, blockOutputs)
  } catch (error) {
    logger.warn('Could not attach block outputs to the workflow response', {
      executionId,
      error: getErrorMessage(error),
    })
    return responseText
  }
}
