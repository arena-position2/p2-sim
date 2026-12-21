/**
 * @vitest-environment node
 */
import { describe, expect, it, vi } from 'vitest'

vi.unmock('@/blocks/registry')
vi.unmock('@/tools/registry')
vi.mock('@/lib/core/config/env-flags', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/core/config/env-flags')>()),
}))

import {
  executeLocalCopilotTool,
  type ToolExecutionContext,
} from '@/local-copilot/lib/tools/executor'
import type { LocalCopilotStructuredContext } from '@/local-copilot/lib/types'
import { runPostMutationVerification } from '@/local-copilot/lib/verification/run-verification'

function toolCtx(): ToolExecutionContext {
  const structuredContext: LocalCopilotStructuredContext = {
    workspace: { id: 'workspace-1', name: 'Workspace', environment: 'self_hosted' },
    connectedIntegrations: [],
    envVariables: [],
    hostedKeysAvailable: false,
    execution: { lastRunStatus: 'unknown', logs: [], failedBlockId: null, error: null },
    availableIntegrations: [],
    availableBlocks: [],
  }
  return {
    userId: 'user-1',
    workspaceId: 'workspace-1',
    userPermission: 'admin',
    structuredContext,
  }
}

function block(id: string, type: string, name: string, subBlocks: Record<string, unknown>) {
  return {
    id,
    type,
    name,
    position: { x: 0, y: 0 },
    enabled: true,
    outputs: {},
    subBlocks: Object.fromEntries(
      Object.entries(subBlocks).map(([key, value]) => [
        key,
        { id: key, type: 'short-input', value },
      ])
    ),
  }
}

const workflowJson = {
  blocks: {
    start: block('start', 'start_trigger', 'Start', {}),
    slack: block('slack', 'slack', 'Post to Slack', {
      operation: 'send',
      authMethod: 'oauth',
      destinationType: 'channel',
      credential: null,
      manualCredential: null,
      channel: null,
      manualChannel: null,
      text: 'hello',
    }),
  },
  edges: [{ id: 'e1', source: 'start', target: 'slack' }],
}

describe('validate_workflow required fields', () => {
  it('reports empty required fields so the model does not call the workflow runnable', async () => {
    const result = await executeLocalCopilotTool('validate_workflow', { workflowJson }, toolCtx())
    const payload = result.result as Record<string, unknown>

    expect(payload.readyToRun).toBe(false)
    expect(payload.missingRequiredFields).toEqual([
      expect.objectContaining({ blockId: 'slack', blockName: 'Post to Slack' }),
    ])
    expect(String(payload.missingRequiredFieldsHint)).toContain('Post to Slack')
  })

  it('does not turn post-edit verification into a failure for a field the user still has to supply', async () => {
    const record = await runPostMutationVerification({
      toolCallId: 'call-1',
      toolName: 'edit_workflow',
      mutationSuccess: true,
      mutationResult: { workflowId: 'wf-1' },
      executeVerifier: (name) => executeLocalCopilotTool(name, { workflowJson }, toolCtx()),
    })

    expect(record?.status).toBe('verified')
  })
})
