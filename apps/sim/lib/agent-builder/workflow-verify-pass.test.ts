import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_LOCAL_COPILOT_CATALOG_ID } from '@/local-copilot/lib/model-catalog'
import {
  BUILD_DISABLED_TOOLS,
  MAX_VERIFY_FIX_EDITS,
  MAX_VERIFY_RUNS,
  runWorkflowVerifyPass,
  VERIFY_DISABLED_TOOLS,
} from './workflow-verify-pass'

const runLocalCopilotAgent = vi.hoisted(() => vi.fn())

vi.mock('@/local-copilot/lib/agent/orchestrator', () => ({
  runLocalCopilotAgent,
}))

describe('workflow-verify-pass caps', () => {
  it('exposes strict run/edit ceilings', () => {
    expect(MAX_VERIFY_FIX_EDITS).toBe(2)
    expect(MAX_VERIFY_RUNS).toBe(3)
  })

  it('allows run tools only on the verify tool list', () => {
    expect(BUILD_DISABLED_TOOLS).toContain('run_workflow')
    expect(VERIFY_DISABLED_TOOLS).not.toContain('run_workflow')
    expect(VERIFY_DISABLED_TOOLS).toContain('create_workflow')
  })
})

describe('runWorkflowVerifyPass headless runs', () => {
  beforeEach(() => {
    runLocalCopilotAgent.mockReset()
    runLocalCopilotAgent.mockImplementation(async function* () {
      yield { type: 'text_delta', content: 'ok' }
    })
  })

  it('forces server workflow runs so Agent Builder verify does not wait on a browser', async () => {
    await runWorkflowVerifyPass({
      agentName: 'Demo',
      workflowId: 'wf-1',
      goals: 'test',
      prdContent: null,
      prdToolsSection: null,
      connectedCredentialsSummary: '',
      userId: 'user-1',
      workspaceId: 'ws-1',
      userPermission: 'admin',
      catalogId: DEFAULT_LOCAL_COPILOT_CATALOG_ID,
    })

    expect(runLocalCopilotAgent).toHaveBeenCalledWith(
      expect.objectContaining({
        forceServerWorkflowRuns: true,
        workflowId: 'wf-1',
      })
    )
  })
})
