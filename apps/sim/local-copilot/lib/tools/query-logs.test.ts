/**
 * @vitest-environment node
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LogTraceSpan, WorkflowLogDetail } from '@/lib/api/contracts/logs'

const { readLogDetail } = vi.hoisted(() => ({ readLogDetail: vi.fn() }))

vi.mock('@/lib/logs/fetch-log-detail', () => ({ readLogDetail }))
vi.mock('@/lib/logs/list-logs', () => ({ readLogs: vi.fn() }))

import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'
import { executeQueryLogs } from '@/local-copilot/lib/tools/query-logs'

const ctx = { userId: 'user-1', workspaceId: 'ws-1' } as ToolExecutionContext

const SLACK_ID = 'block-slack'
const LOG_ID = 'block-log'
const SLIDES_ID = 'block-slides'

function span(overrides: Partial<LogTraceSpan>): LogTraceSpan {
  return {
    id: `span-${overrides.blockId}`,
    name: 'Block',
    type: 'block',
    status: 'success',
    ...overrides,
  }
}

function detail(traceSpans: LogTraceSpan[]): WorkflowLogDetail {
  return {
    id: 'log-1',
    executionId: 'exec-1',
    workflowId: 'wf-1',
    status: 'success',
    level: 'info',
    trigger: 'manual',
    duration: '3s',
    executionData: { traceSpans, finalOutput: { draft: true } },
  } as WorkflowLogDetail
}

const RUN = detail([
  span({
    name: 'Workflow Execution',
    type: 'workflow',
    blockId: undefined,
    children: [
      span({
        blockId: LOG_ID,
        name: 'Log Signals',
        type: 'table',
        input: { rows: [{ company: 'Microsoft' }] },
        output: { insertedCount: 4, rows: [{ id: 'r1' }] },
      }),
      span({
        blockId: SLACK_ID,
        name: 'Post to Slack',
        type: 'slack_v2',
        input: { channel: 'C0123ABCD' },
        output: { ts: '1734.55', channel: 'C0123ABCD' },
      }),
      span({
        blockId: SLIDES_ID,
        name: 'Make Deck',
        type: 'google_slides',
        output: {
          url: 'https://docs.google.com/presentation/d/abc/edit',
          body: 'x'.repeat(50_000),
        },
      }),
    ],
  }),
])

async function query(args: Record<string, unknown>) {
  const result = await executeQueryLogs({ executionId: 'exec-1', ...args }, ctx)
  expect(result.success).toBe(true)
  return result.result as Record<string, unknown>
}

describe('executeQueryLogs detail views', () => {
  beforeEach(() => {
    readLogDetail.mockReset()
    readLogDetail.mockResolvedValue(RUN)
  })

  it('full view returns the output of a requested block that succeeded', async () => {
    const result = await query({ view: 'full', blockIds: [SLACK_ID, LOG_ID] })
    const blocks = result.blocks as Array<Record<string, unknown>>

    expect(blocks.map((block) => block.blockId)).toEqual([LOG_ID, SLACK_ID])
    expect(blocks[1]).toMatchObject({
      name: 'Post to Slack',
      status: 'success',
      output: { ts: '1734.55', channel: 'C0123ABCD' },
    })
  })

  it('full view honors whole-key and dotted fields', async () => {
    const result = await query({
      view: 'full',
      blockIds: [LOG_ID],
      fields: ['error', 'output.insertedCount'],
    })
    const [block] = result.blocks as Array<Record<string, unknown>>

    expect(block.selected).toEqual({ 'output.insertedCount': 4 })
    expect(block).not.toHaveProperty('input')
    expect(block).not.toHaveProperty('output')
  })

  it('full view caps an oversized block payload instead of dropping it', async () => {
    const result = await query({ view: 'full', blockIds: [SLIDES_ID] })
    const [block] = result.blocks as Array<Record<string, unknown>>

    expect(JSON.stringify(block).length).toBeLessThan(10_000)
    expect(block.outputTruncated).toBe(true)
  })

  it('trace view lists every block with status and surfaces output URLs', async () => {
    const result = await query({ view: 'trace' })
    const blocks = result.blocks as Array<Record<string, unknown>>

    expect(blocks.map((block) => [block.name, block.status])).toEqual([
      ['Log Signals', 'success'],
      ['Post to Slack', 'success'],
      ['Make Deck', 'success'],
    ])
    expect(blocks[2].urls).toEqual(['https://docs.google.com/presentation/d/abc/edit'])
    expect(blocks[0]).not.toHaveProperty('output')
  })

  it('still reports failed blocks with their error', async () => {
    readLogDetail.mockResolvedValue(
      detail([
        span({
          blockId: SLACK_ID,
          name: 'Post to Slack',
          status: 'error',
          errorMessage: 'channel_not_found',
        }),
      ])
    )

    const result = await query({ view: 'trace' })

    expect(result.failedBlocks).toEqual([
      {
        blockId: SLACK_ID,
        name: 'Post to Slack',
        status: 'error',
        errorMessage: 'channel_not_found',
      },
    ])
  })
})
