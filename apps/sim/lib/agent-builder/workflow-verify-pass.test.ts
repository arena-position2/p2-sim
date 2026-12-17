import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_LOCAL_COPILOT_CATALOG_ID } from '@/local-copilot/lib/model-catalog'
import {
  BUILD_DISABLED_TOOLS,
  MAX_VERIFY_FIX_EDITS,
  MAX_VERIFY_RUNS,
  runSucceeded,
  runWorkflowVerifyPass,
  VERIFY_DISABLED_TOOLS,
} from './workflow-verify-pass'

const runLocalCopilotAgent = vi.hoisted(() => vi.fn())
const applyHeldInlineToolSecrets = vi.hoisted(() => vi.fn())

vi.mock('@/local-copilot/lib/agent/orchestrator', () => ({
  runLocalCopilotAgent,
}))

vi.mock('@/lib/agent-builder/fill-inline-tool-secrets', () => ({
  applyHeldInlineToolSecrets,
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

describe('runSucceeded', () => {
  it('accepts an empty primary and secondary payload when the run succeeded', () => {
    expect(
      runSucceeded({
        success: true,
        output: { primary: [], secondary: [] },
      })
    ).toBe(true)
  })

  it('accepts a keyword row when only keyword and volume are filled', () => {
    expect(
      runSucceeded({
        success: true,
        output: {
          primary: [
            {
              keyword: 'seo tools',
              volume: 1000,
              difficulty: null,
              cpc: '',
              alignment: '',
              reason: null,
            },
          ],
        },
      })
    ).toBe(true)
  })

  it('rejects an explicit error', () => {
    expect(runSucceeded({ success: false, error: 'Semrush request failed' })).toBe(false)
    expect(runSucceeded({ success: true, status: 'failed', error: '' })).toBe(false)
  })
})

describe('runWorkflowVerifyPass headless runs', () => {
  beforeEach(() => {
    runLocalCopilotAgent.mockReset()
    applyHeldInlineToolSecrets.mockReset()
    applyHeldInlineToolSecrets.mockResolvedValue(undefined)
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
      agentId: 'agent-1',
    })

    expect(runLocalCopilotAgent).toHaveBeenCalledWith(
      expect.objectContaining({
        forceServerWorkflowRuns: true,
        workflowId: 'wf-1',
      })
    )
    expect(applyHeldInlineToolSecrets).not.toHaveBeenCalled()
  })

  it('writes held API keys back after a verify edit and keeps the hold for the next run', async () => {
    runLocalCopilotAgent.mockImplementation(async function* () {
      yield {
        type: 'tool_call_result',
        toolCallId: 'edit-1',
        toolName: 'edit_workflow',
        success: true,
        output: { success: true },
      }
      yield {
        type: 'tool_call_result',
        toolCallId: 'edit-2',
        toolName: 'edit_workflow',
        success: false,
        output: { success: false },
      }
    })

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
      agentId: 'agent-1',
    })

    expect(applyHeldInlineToolSecrets).toHaveBeenCalledTimes(1)
    expect(applyHeldInlineToolSecrets).toHaveBeenCalledWith({
      agentId: 'agent-1',
      workflowIds: ['wf-1'],
      retainHold: true,
    })
  })
})
