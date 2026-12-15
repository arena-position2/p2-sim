/**
 * Agent Builder verify forces headless run_workflow. Prove we skip the browser
 * waiter and hit executeTool (registered executeRunWorkflow), instead of only
 * asserting the flag is threaded through.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'

const waitForLocalClientWorkflowTool = vi.hoisted(() => vi.fn())
const executeTool = vi.hoisted(() => vi.fn())
const hasHandler = vi.hoisted(() => vi.fn())
const ensureHandlersRegistered = vi.hoisted(() => vi.fn())
const getRegisteredServerToolNames = vi.hoisted(() => vi.fn(() => [] as string[]))
const getTool = vi.hoisted(() => vi.fn())

vi.mock('@/local-copilot/lib/tools/client-workflow-run', () => ({
  waitForLocalClientWorkflowTool,
}))

vi.mock('@/lib/mothership/tool-executor/register-handlers', () => ({
  ensureHandlersRegistered,
}))

vi.mock('@/lib/mothership/tools/server/router', () => ({
  getRegisteredServerToolNames,
}))

vi.mock('@/lib/mothership/tool-executor/executor', () => ({
  executeTool,
  hasHandler,
  registerHandler: vi.fn(),
}))

vi.mock('@/tools/utils', () => ({
  getTool,
}))

import { executeMothershipDelegatedTool } from '@/local-copilot/lib/tools/mothership-delegated-tools'

const WORKFLOW_ID = '11111111-1111-4111-8111-111111111111'

function toolCtx(overrides: Partial<ToolExecutionContext> = {}): ToolExecutionContext {
  return {
    userId: 'user-1',
    workspaceId: 'ws-1',
    workflowId: WORKFLOW_ID,
    userPermission: 'admin',
    activeToolCallId: 'tc-1',
    structuredContext: {} as ToolExecutionContext['structuredContext'],
    ...overrides,
  }
}

describe('executeMothershipDelegatedTool run_workflow routing', () => {
  beforeEach(() => {
    waitForLocalClientWorkflowTool.mockReset()
    executeTool.mockReset()
    hasHandler.mockReset().mockReturnValue(true)
    getTool.mockReset().mockReturnValue(undefined)
    getRegisteredServerToolNames.mockReturnValue([])
    executeTool.mockResolvedValue({
      success: true,
      output: { success: true, executionId: 'exec-1' },
    })
  })

  it('waits on the browser by default', async () => {
    waitForLocalClientWorkflowTool.mockResolvedValue({
      toolName: 'run_workflow',
      success: false,
      error: 'missing browser',
      result: { success: false },
    })

    const result = await executeMothershipDelegatedTool(
      'run_workflow',
      { workflowId: WORKFLOW_ID, workflow_input: { name: 'Acme' } },
      toolCtx()
    )

    expect(waitForLocalClientWorkflowTool).toHaveBeenCalledOnce()
    expect(executeTool).not.toHaveBeenCalled()
    expect(result.success).toBe(false)
  })

  it('runs through executeTool when forceServerWorkflowRuns is set', async () => {
    const result = await executeMothershipDelegatedTool(
      'run_workflow',
      { workflowId: WORKFLOW_ID, workflow_input: { name: 'Acme' } },
      toolCtx({ forceServerWorkflowRuns: true })
    )

    expect(waitForLocalClientWorkflowTool).not.toHaveBeenCalled()
    expect(executeTool).toHaveBeenCalledWith(
      'run_workflow',
      expect.objectContaining({ workflowId: WORKFLOW_ID }),
      expect.objectContaining({
        userId: 'user-1',
        workspaceId: 'ws-1',
        workflowId: WORKFLOW_ID,
        toolCallId: 'tc-1',
        copilotToolExecution: true,
        userPermission: 'admin',
      })
    )
    expect(result.success).toBe(true)
    expect(result.result).toMatchObject({ executionId: 'exec-1' })
  })
})
