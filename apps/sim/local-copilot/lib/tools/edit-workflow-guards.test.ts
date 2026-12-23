/**
 * @vitest-environment node
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { mockSanitizeForCopilot } = vi.hoisted(() => ({
  mockSanitizeForCopilot: vi.fn((value: unknown) => value),
}))

vi.mock('@/lib/workflows/sanitization/json-sanitizer', () => ({
  sanitizeForCopilot: mockSanitizeForCopilot,
}))

vi.mock('@/lib/mothership/chat/document-format-guidance', () => ({
  documentLayoutFollowUpHint: (_fileName: string, hint: string) => hint,
}))

vi.mock('@/lib/core/security/redaction', () => ({
  REDACTED_MARKER: '[REDACTED]',
}))

vi.mock('@/triggers/webhook-url', () => ({
  blockAdvertisesWebhookUrl: () => false,
  resolveBlockTriggerId: () => undefined,
}))

vi.mock('@/triggers/constants', () => ({
  TRIGGER_ROUTING_FIELD: 'triggerRouting',
  TRIGGER_WEBHOOK_URL_FIELD: 'webhookUrl',
}))

import { getBlock } from '@/blocks/registry'
import { fingerprintToolCall } from '@/local-copilot/lib/agent/tool-stagnation'
import {
  canEnterToolRound,
  canForceMandatoryFollowUp,
  classifyEditWorkflowPrecondition,
  coalesceToolExecutionPayloadForLlm,
  detectFunctionMissingGlobal,
  detectMandatoryFollowUp,
  editWorkflowNeedsFollowUp,
  formatToolResultForLlm,
  functionCapabilityFollowUpHint,
  isAlreadyCopilotSanitizedWorkflowState,
  type MandatoryFollowUp,
  PATCH_REPAIR_USER_HINT,
  resolveMandatoryFollowUps,
} from '@/local-copilot/lib/tools/format-tool-result'

beforeEach(() => {
  mockSanitizeForCopilot.mockClear()
  mockSanitizeForCopilot.mockImplementation((value: unknown) => value)
})

describe('editWorkflowNeedsFollowUp precondition gates', () => {
  it('does not treat get_blocks_metadata gate as a bare edit repair', () => {
    const output = {
      success: false,
      error: 'Call get_blocks_metadata for [agent] before edit_workflow.',
    }
    expect(editWorkflowNeedsFollowUp(output)).toBe(false)
    expect(classifyEditWorkflowPrecondition(output)).toBe('metadata')
  })

  it('still flags partial apply as needs follow-up', () => {
    expect(editWorkflowNeedsFollowUp({ success: true, partialApply: true })).toBe(true)
  })

  it('routes metadata precondition to get_blocks_metadata then edit', () => {
    const formatted = formatToolResultForLlm('edit_workflow', {
      success: false,
      error: 'Call get_blocks_metadata for [agent] before edit_workflow.',
    })
    const followUp = detectMandatoryFollowUp('edit_workflow', formatted)
    expect(followUp?.resolveWith).toEqual(['get_blocks_metadata', 'edit_workflow'])
  })

  it('routes stale revision to get_workflow_context then edit', () => {
    const formatted = formatToolResultForLlm('edit_workflow', {
      success: false,
      error: 'stale revision: workflow changed since this turn loaded',
    })
    const followUp = detectMandatoryFollowUp('edit_workflow', formatted)
    expect(followUp?.resolveWith).toEqual(['get_workflow_context', 'edit_workflow'])
  })
})

describe('edit_workflow already-sanitized workflowState', () => {
  const copilotShapedState = {
    blocks: {
      '48ddd46d-7f95-46ac-be50-faacb8bae6f5': {
        type: 'schedule',
        name: 'Schedule',
        enabled: true,
        inputs: { scheduleType: 'custom' },
        connections: { source: 'd3647959-e47b-4c3f-b87f-9ecc9bb230e9' },
      },
    },
  }

  it('detects Copilot-shaped workflowState', () => {
    expect(isAlreadyCopilotSanitizedWorkflowState(copilotShapedState)).toBe(true)
    expect(
      isAlreadyCopilotSanitizedWorkflowState({
        blocks: {
          'block-1': {
            type: 'function',
            name: 'Fetch',
            subBlocks: { code: { id: 'code', type: 'code', value: '1' } },
          },
        },
        edges: [],
      })
    ).toBe(false)
  })

  it('passes through Copilot-shaped workflowState without re-sanitizing', () => {
    mockSanitizeForCopilot.mockImplementation(() => {
      throw new TypeError('Object.entries requires that input parameter not be null or undefined')
    })

    const formatted = formatToolResultForLlm('edit_workflow', {
      success: true,
      partialApply: true,
      workflowState: copilotShapedState,
      skippedItems: [
        {
          type: 'block_not_found',
          operationType: 'delete',
          blockId: 'schedule-trigger-1',
          reason: 'Block "schedule-trigger-1" does not exist',
          details: {
            suggestions: [
              {
                blockId: '48ddd46d-7f95-46ac-be50-faacb8bae6f5',
                blockName: 'Schedule',
                blockType: 'schedule',
              },
            ],
          },
        },
      ],
    })

    expect(mockSanitizeForCopilot).not.toHaveBeenCalled()
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.copilotSanitizedWorkflowState).toEqual(copilotShapedState)
    expect(parsed.needsFollowUpEdit).toBe(true)
    expect(String(parsed.followUpHint)).toContain('48ddd46d-7f95-46ac-be50-faacb8bae6f5')
    expect(String(parsed.followUpHint)).toMatch(/Do not invent ids/i)
  })
})

describe('office empty-shell create_file results', () => {
  it('marks PDF size=0 shells as expected success and requires workspace_file', () => {
    const formatted = formatToolResultForLlm('create_file', {
      success: true,
      message: 'Empty file shell "files/Report.pdf" created.',
      data: { vfsPath: 'files/Report.pdf', name: 'Report.pdf', size: 0 },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.expectedEmptyShell).toBe(true)
    expect(parsed.needsFollowUpWorkspaceFile).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/SUCCESS/i)
    expect(String(parsed.followUpHint)).not.toMatch(/tools returned empty/i)

    const followUp = detectMandatoryFollowUp('create_file', formatted)
    expect(followUp?.resolveWith).toEqual(['workspace_file'])
  })

  it('clarifies empty folder lists are not failures', () => {
    const formatted = formatToolResultForLlm('list_file_folders', {
      success: true,
      data: { folders: [] },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(String(parsed.followUpHint)).toMatch(/not a tool failure/i)
  })

  it('redirects create_file failures away from sandbox fallback', () => {
    const formatted = formatToolResultForLlm('create_file', {
      success: false,
      message: 'Failed to create file',
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(String(parsed.followUpHint)).toMatch(/Do NOT switch to manage_sandbox/i)
    expect(String(parsed.followUpHint)).toMatch(/create_file again/i)
  })
})

describe('recoverable workspace_file patch failures', () => {
  it('marks search_not_found as mandatory patch-repair follow-up', () => {
    const formatted = formatToolResultForLlm('workspace_file', {
      success: false,
      errorType: 'search_not_found',
      recoverable: true,
      message: 'Patch failed: search string not found in file "dashboard.html".',
      data: {
        id: 'file-1',
        name: 'dashboard.html',
        vfsPath: 'files/dashboard.html',
        operation: 'patch',
        suggestedNextTools: ['read', 'grep', 'workspace_file'],
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpPatchRepair).toBe(true)
    expect(parsed.recoverable).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/read or grep/i)
    expect(String(parsed.followUpHint)).toMatch(/Do not tell the user the file is missing/i)

    const followUp = detectMandatoryFollowUp('workspace_file', formatted)
    expect(followUp?.id).toBe('workspace_file:patch-repair')
    expect(followUp?.resolveWith).toEqual(['read', 'grep'])
    expect(followUp?.userHint).toBe(PATCH_REPAIR_USER_HINT)
  })

  it('marks truncated search failures as patch-repair follow-up', () => {
    const formatted = formatToolResultForLlm('workspace_file', {
      success: false,
      errorType: 'search_looks_truncated',
      message: 'Patch failed: search string looks copied from a truncated read',
      data: { operation: 'patch', name: 'page.html' },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpPatchRepair).toBe(true)

    const followUp = detectMandatoryFollowUp('workspace_file', formatted)
    expect(followUp?.resolveWith).toContain('read')
    expect(followUp?.resolveWith).not.toContain('workspace_file')
  })

  it('marks search_too_long as mandatory patch-repair follow-up', () => {
    const formatted = formatToolResultForLlm('workspace_file', {
      success: false,
      errorType: 'search_too_long',
      recoverable: true,
      message: 'Patch failed: search string is too long (800 chars, max 600)',
      data: {
        operation: 'patch',
        name: 'page.html',
        suggestedNextTools: ['read', 'grep'],
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpPatchRepair).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/short unique substring from the live excerpt/i)

    const followUp = detectMandatoryFollowUp('workspace_file', formatted)
    expect(followUp?.id).toBe('workspace_file:patch-repair')
    expect(followUp?.resolveWith).toEqual(['read', 'grep'])
  })

  it('steers html_full_update_too_large toward patch, not another update', () => {
    const formatted = formatToolResultForLlm('workspace_file', {
      success: false,
      errorType: 'html_full_update_too_large',
      recoverable: true,
      message: 'Full update blocked for "dashboard.html"',
      data: {
        operation: 'update',
        name: 'dashboard.html',
        suggestedNextTools: ['grep', 'read', 'workspace_file'],
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpPatchRepair).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/operation=patch/i)
    expect(String(parsed.followUpHint)).toMatch(/Do not retry operation=update/i)
  })

  it('steers html_create_too_large toward a lean shell or patch', () => {
    const formatted = formatToolResultForLlm('create_file', {
      success: false,
      errorType: 'html_create_too_large',
      message: 'create_file HTML body is too large',
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(String(parsed.followUpHint)).toMatch(/lean shell/i)
    expect(String(parsed.followUpHint)).toMatch(/operation=patch/i)
  })
})

describe('workspace_file patch-repair resolution', () => {
  const pending: MandatoryFollowUp[] = [
    {
      id: 'workspace_file:patch-repair',
      hint: 'Call read or grep, then patch with a new search.',
      userHint: PATCH_REPAIR_USER_HINT,
      resolveWith: ['read', 'grep'],
    },
  ]

  it('clears patch-repair after a successful read or grep', () => {
    expect(resolveMandatoryFollowUps(pending, 'read', true, { success: true })).toEqual([])
    expect(resolveMandatoryFollowUps(pending, 'grep', true, { success: true })).toEqual([])
  })

  it('keeps patch-repair when the patch fails and clears it when a later patch succeeds', () => {
    expect(
      resolveMandatoryFollowUps(pending, 'workspace_file', false, {
        success: false,
        errorType: 'search_not_found',
      })
    ).toEqual(pending)
    expect(resolveMandatoryFollowUps(pending, 'workspace_file', true, { success: true })).toEqual(
      []
    )
  })
})

describe('OAuth-only edit lint when providers are already connected', () => {
  const oauthOnlyEdit = {
    success: true,
    workflowLintMessage:
      'Blocks missing required fields: Post to Slack (Slack Account); Send Gmail (Gmail Account)',
    workflowLint: {
      fieldIssues: [
        { blockType: 'slack', missingRequiredFields: ['Slack Account'] },
        { blockType: 'gmail', missingRequiredFields: ['Gmail Account'] },
      ],
    },
  }
  const slackConnection = { providerId: 'slack', credentialId: 'cred-slack' }
  const gmailConnection = { providerId: 'google-email', credentialId: 'cred-gmail' }
  const accountSubBlocks: Record<string, { title: string; serviceId: string }> = {
    slack: { title: 'Slack Account', serviceId: 'slack' },
    gmail: { title: 'Gmail Account', serviceId: 'gmail' },
  }

  const defaultGetBlock = vi.mocked(getBlock).getMockImplementation() ?? (() => undefined)

  beforeEach(() => {
    vi.mocked(getBlock).mockImplementation((type: string) => {
      const account = accountSubBlocks[type]
      if (!account) return undefined
      return {
        type,
        name: type,
        subBlocks: [
          {
            id: 'credential',
            title: account.title,
            type: 'oauth-input',
            canonicalParamId: 'oauthCredential',
            serviceId: account.serviceId,
          },
        ],
      } as ReturnType<typeof getBlock>
    })
  })

  afterEach(() => {
    vi.mocked(getBlock).mockImplementation(defaultGetBlock)
  })

  it('asks for a credential-binding edit instead of a connect link', () => {
    const formatted = formatToolResultForLlm('edit_workflow', oauthOnlyEdit, {
      connectedIntegrations: [slackConnection, gmailConnection],
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsAccountBinding).toBe(true)
    expect(parsed.needsOAuthConnect).toBeUndefined()
    expect(parsed.followUpHint).toContain('slack: cred-slack')
    expect(parsed.followUpHint).toContain('google-email: cred-gmail')
    expect(parsed.followUpHint).not.toContain('oauth_get_auth_link')
    expect(detectMandatoryFollowUp('edit_workflow', formatted)?.resolveWith).toEqual([
      'edit_workflow',
    ])
  })

  it('still asks for a connect link when any missing provider is not connected', () => {
    for (const connectedIntegrations of [undefined, [], [slackConnection]]) {
      const formatted = formatToolResultForLlm('edit_workflow', oauthOnlyEdit, {
        connectedIntegrations,
      })
      const parsed = JSON.parse(formatted) as Record<string, unknown>
      expect(parsed.needsOAuthConnect).toBe(true)
      expect(parsed.needsAccountBinding).toBeUndefined()
      expect(detectMandatoryFollowUp('edit_workflow', formatted)?.id).toBe('edit_workflow:oauth')
    }
  })

  it('keeps the binding follow-up open while the OAuth-only lint remains', () => {
    const bindFollowUp = detectMandatoryFollowUp(
      'edit_workflow',
      formatToolResultForLlm('edit_workflow', oauthOnlyEdit, {
        connectedIntegrations: [slackConnection, gmailConnection],
      })
    )
    expect(bindFollowUp).not.toBeNull()
    const pending = bindFollowUp ? [bindFollowUp] : []
    expect(resolveMandatoryFollowUps(pending, 'edit_workflow', true, oauthOnlyEdit)).toEqual(
      pending
    )
    expect(resolveMandatoryFollowUps(pending, 'edit_workflow', true, { success: true })).toEqual([])
  })
})

describe('stale OAuth connect follow-ups', () => {
  const editOauth: MandatoryFollowUp = {
    id: 'edit_workflow:oauth',
    hint: 'Connect OAuth',
    resolveWith: ['oauth_get_auth_link'],
  }
  const runOauth: MandatoryFollowUp = {
    id: 'oauth:connect:slack',
    hint: 'Connect slack',
    resolveWith: ['oauth_get_auth_link'],
  }

  it('clears the edit OAuth follow-up once an edit leaves no credential lint', () => {
    expect(
      resolveMandatoryFollowUps([editOauth], 'edit_workflow', true, { success: true })
    ).toEqual([])
  })

  it('keeps the edit OAuth follow-up when the edit still has only credential lint', () => {
    const stillMissing = {
      success: true,
      workflowLintMessage: 'Blocks missing required fields: Post to Slack (Slack Account)',
      workflowLint: {
        fieldIssues: [{ blockType: 'slack', missingRequiredFields: ['Slack Account'] }],
      },
    }
    expect(resolveMandatoryFollowUps([editOauth], 'edit_workflow', true, stillMissing)).toEqual([
      editOauth,
    ])
  })

  it('clears OAuth follow-ups after a successful workflow run', () => {
    expect(
      resolveMandatoryFollowUps([editOauth, runOauth], 'run_workflow', true, { success: true })
    ).toEqual([])
  })

  it('keeps OAuth follow-ups when the workflow run failed', () => {
    const pending = [editOauth, runOauth]
    expect(
      resolveMandatoryFollowUps(pending, 'run_workflow', false, {
        success: false,
        error: 'Post to Slack is missing required fields: Slack Account',
      })
    ).toEqual(pending)
    expect(
      resolveMandatoryFollowUps(pending, 'run_workflow', true, {
        success: true,
        output: { error: 'Post to Slack is missing required fields: Slack Account' },
      })
    ).toEqual(pending)
  })
})

describe('coalesceToolExecutionPayloadForLlm', () => {
  it('surfaces top-level error when result is empty', () => {
    const payload = coalesceToolExecutionPayloadForLlm({
      success: false,
      result: {},
      error: 'name is required',
      toolName: 'create_file_folder',
    })
    expect(payload).toEqual({ success: false, error: 'name is required' })
  })

  it('avoids bare {} on successful empty result', () => {
    const payload = coalesceToolExecutionPayloadForLlm({
      success: true,
      result: {},
      toolName: 'create_file_folder',
    }) as Record<string, unknown>
    expect(payload.success).toBe(true)
    expect(String(payload.message)).toContain('create_file_folder')
  })

  it('guards empty create_file_folder success through formatToolResultForLlm', () => {
    const formatted = formatToolResultForLlm(
      'create_file_folder',
      coalesceToolExecutionPayloadForLlm({
        success: true,
        result: {},
        toolName: 'create_file_folder',
      })
    )
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed).not.toEqual({})
    expect(String(parsed.message ?? '')).toMatch(/create_file_folder|completed/i)
  })
})

describe('Function local capability errors in run results', () => {
  it('detects setTimeout ReferenceError buried in block output', () => {
    const result = {
      success: true,
      logs: [
        {
          blockName: 'Probe and Evaluate',
          output: {
            alerts: [
              {
                client: 'Healthy Client',
                error: 'ReferenceError: setTimeout is not defined',
                state: 'DOWN',
              },
            ],
          },
        },
      ],
    }
    expect(detectFunctionMissingGlobal(result)).toBe('setTimeout')
    expect(functionCapabilityFollowUpHint(result)).toMatch(/bare fetch/i)
  })

  it('adds followUpHint on run_workflow when AbortSignal is missing', () => {
    const formatted = JSON.parse(
      formatToolResultForLlm('run_workflow', {
        success: true,
        output: {
          results: [{ error: 'ReferenceError: AbortSignal is not defined' }],
        },
      })
    ) as Record<string, unknown>
    expect(formatted.functionCapabilityError).toBe(true)
    expect(String(formatted.followUpHint)).toMatch(/AbortSignal/i)
    expect(String(formatted.followUpHint)).toMatch(/Do not swap AbortSignal for setTimeout/i)
  })

  it('ignores ordinary domain probe failures', () => {
    expect(
      detectFunctionMissingGlobal({
        success: true,
        output: { alerts: [{ state: 'DOWN', error: 'HTTP 503' }] },
      })
    ).toBeNull()
  })
})

describe('edit_workflow stagnation fingerprints', () => {
  it('changes when prompt values change on an incomplete edit', () => {
    const result = { success: true, partialApply: true, skippedItems: [{ reason: 'x' }] }
    const a = fingerprintToolCall(
      'edit_workflow',
      JSON.stringify({
        operations: [
          {
            block_id: 'agent-1',
            operation_type: 'edit',
            params: { systemPrompt: 'v1' },
          },
        ],
      }),
      true,
      result
    )
    const b = fingerprintToolCall(
      'edit_workflow',
      JSON.stringify({
        operations: [
          {
            block_id: 'agent-1',
            operation_type: 'edit',
            params: { systemPrompt: 'v2-different' },
          },
        ],
      }),
      true,
      result
    )
    expect(a).not.toBe(b)
  })

  it('distinguishes successful Function code edits that share a long prefix', () => {
    const sites =
      "const sites = [{client:'Healthy Client',url:'https://example.com'}," +
      "{client:'Broken Server Client',url:'https://httpbin.org/status/503'}," +
      "{client:'Missing Page Client',url:'https://httpbin.org/status/404'}," +
      "{client:'Unreachable Client',url:'https://this-domain-does-not-exist-12345.invalid'}," +
      "{client:'Slow Client',url:'https://httpbin.org/delay/7'}];\n"
    const result = { success: true }
    const fingerprint = (suffix: string) =>
      fingerprintToolCall(
        'edit_workflow',
        JSON.stringify({
          workflowId: 'wf-1',
          operations: [
            {
              block_id: 'fn-1',
              operation_type: 'edit',
              params: { inputs: { code: sites + suffix } },
            },
          ],
        }),
        true,
        result
      )
    const abortSignal = fingerprint(
      'const r = await fetch(s.url, { signal: AbortSignal.timeout(15000) });'
    )
    const setTimeoutRace = fingerprint(
      'const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("t")), ms))]);'
    )
    const bareFetch = fingerprint(
      'const r = await fetch(s.url, { headers: { "User-Agent": "x" } });'
    )
    expect(abortSignal).not.toBe(setTimeoutRace)
    expect(setTimeoutRace).not.toBe(bareFetch)
    expect(abortSignal).not.toBe(bareFetch)
  })

  it('still groups identical successful Function code edits', () => {
    const code =
      `${'const sites = [{client:"A",url:"https://example.com"}];'.repeat(8)}` +
      'return { ok: true };'
    const args = JSON.stringify({
      workflowId: 'wf-1',
      operations: [
        {
          block_id: 'fn-1',
          operation_type: 'edit',
          params: { inputs: { code } },
        },
      ],
    })
    const result = { success: true }
    expect(fingerprintToolCall('edit_workflow', args, true, result)).toBe(
      fingerprintToolCall('edit_workflow', args, true, result)
    )
  })
})

describe('write-critical follow-up round budget', () => {
  const editContentFollowUp: MandatoryFollowUp = {
    id: 'workspace_file:edit-content',
    hint: 'Call edit_content next',
    resolveWith: ['edit_content'],
  }
  const oauthFollowUp: MandatoryFollowUp = {
    id: 'edit_workflow:oauth',
    hint: 'Connect OAuth',
    resolveWith: ['oauth_get_auth_link'],
  }

  it('allows overflow rounds only when edit_content follow-up is pending', () => {
    expect(
      canEnterToolRound({
        round: 20,
        maxToolRounds: 20,
        maxForcedFollowUpRounds: 6,
        pendingFollowUps: [editContentFollowUp],
      })
    ).toBe(true)
    expect(
      canEnterToolRound({
        round: 20,
        maxToolRounds: 20,
        maxForcedFollowUpRounds: 6,
        pendingFollowUps: [oauthFollowUp],
      })
    ).toBe(false)
    expect(
      canEnterToolRound({
        round: 26,
        maxToolRounds: 20,
        maxForcedFollowUpRounds: 6,
        pendingFollowUps: [editContentFollowUp],
      })
    ).toBe(false)
  })

  it('forces edit_content follow-up on the last normal round', () => {
    expect(
      canForceMandatoryFollowUp({
        round: 19,
        maxToolRounds: 20,
        maxForcedFollowUpRounds: 6,
        forcedFollowUpRounds: 0,
        pendingFollowUps: [editContentFollowUp],
        postBuildAllows: true,
      })
    ).toBe(true)
    expect(
      canForceMandatoryFollowUp({
        round: 19,
        maxToolRounds: 20,
        maxForcedFollowUpRounds: 6,
        forcedFollowUpRounds: 0,
        pendingFollowUps: [oauthFollowUp],
        postBuildAllows: true,
      })
    ).toBe(false)
  })
})
