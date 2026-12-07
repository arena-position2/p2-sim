/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { getMaxExecutionTimeout } from '@/lib/core/execution-limits'
import { resolveWorkflowSyncTimeoutMs } from '@/lib/development/execution-timeout'

describe('resolveWorkflowSyncTimeoutMs', () => {
  it('keeps the sync timeout when no Development block is enabled', () => {
    const limits = { sync: 300_000, async: 3_600_000 }
    expect(resolveWorkflowSyncTimeoutMs({ executionTimeout: limits, blocks: undefined })).toBe(
      300_000
    )
    expect(
      resolveWorkflowSyncTimeoutMs({
        executionTimeout: limits,
        blocks: { dev: { type: 'development', enabled: false }, other: { type: 'agent' } },
      })
    ).toBe(300_000)
  })

  it('raises the sync timeout to the async ceiling and never past the max', () => {
    const cap = getMaxExecutionTimeout()
    expect(
      resolveWorkflowSyncTimeoutMs({
        executionTimeout: { sync: 300_000, async: 3_600_000 },
        blocks: { dev: { type: 'development' } },
      })
    ).toBe(3_600_000)
    expect(
      resolveWorkflowSyncTimeoutMs({
        executionTimeout: { sync: 300_000, async: cap + 60_000 },
        blocks: { dev: { type: 'development', enabled: true } },
      })
    ).toBe(cap)
    expect(
      resolveWorkflowSyncTimeoutMs({
        executionTimeout: { sync: 3_600_000, async: 60_000 },
        blocks: { dev: { type: 'development', enabled: true } },
      })
    ).toBe(3_600_000)
  })
})
