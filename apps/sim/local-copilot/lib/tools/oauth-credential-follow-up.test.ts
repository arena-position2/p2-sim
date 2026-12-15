/**
 * Protects P1: run_workflow / invoke credential-miss → oauth follow-up, and
 * oauth_get_auth_link failure → Integrations fallback (no fake authorize URL).
 */
import { describe, expect, it } from 'vitest'
import {
  detectMandatoryFollowUp,
  formatToolResultForLlm,
  resolveMandatoryFollowUps,
} from '@/local-copilot/lib/tools/format-tool-result'
import {
  buildWorkspaceIntegrationsUrl,
  enrichFailedOAuthGetAuthLinkResult,
  inferOAuthProviderFromCredentialError,
  isOAuthConnectFollowUp,
  looksLikeMissingOAuthCredential,
  oauthConnectFollowUpId,
} from '@/local-copilot/lib/tools/oauth-credential-follow-up'

describe('inferOAuthProviderFromCredentialError', () => {
  it('maps No connected Google Drive credential to google-drive', () => {
    expect(
      inferOAuthProviderFromCredentialError(
        'Credential 1: No connected Google Drive credential found for the current user'
      )
    ).toBe('google-drive')
  })

  it('reads quoted provider from must-pass-credentialId errors', () => {
    expect(
      inferOAuthProviderFromCredentialError(
        'Copilot must pass credentialId for Create Google Slides Presentation. Run `credentials list` and pass the exact credentialId for provider "google-drive".'
      )
    ).toBe('google-drive')
  })

  it('maps Gmail-shaped credential misses', () => {
    expect(
      inferOAuthProviderFromCredentialError(
        'No connected Gmail credential found for the current user'
      )
    ).toBe('google-email')
  })

  it('ignores unrelated workflow errors (timeout / Agent 3)', () => {
    expect(inferOAuthProviderFromCredentialError('Workflow timed out after 120s')).toBeNull()
    expect(
      inferOAuthProviderFromCredentialError('Anthropic API error: Your credit balance is too low')
    ).toBeNull()
    expect(looksLikeMissingOAuthCredential('Block Agent 3 failed')).toBe(false)
  })
})

describe('run_workflow → oauth mandatory follow-up', () => {
  it('emits oauth:connect follow-up for missing Drive credential', () => {
    const formatted = formatToolResultForLlm('run_workflow', {
      success: false,
      error: 'Credential 1: No connected Google Drive credential found for the current user',
    })
    const followUp = detectMandatoryFollowUp('run_workflow', formatted)
    expect(followUp).toMatchObject({
      id: oauthConnectFollowUpId('google-drive'),
      resolveWith: ['oauth_get_auth_link'],
    })
    expect(followUp?.hint).toMatch(/oauth_get_auth_link/)
    expect(followUp?.hint).toMatch(/google-drive/)
  })

  it('does not emit oauth follow-up for unrelated run failures', () => {
    const formatted = formatToolResultForLlm('run_workflow', {
      success: false,
      error: 'Workflow timed out after 120s',
    })
    expect(detectMandatoryFollowUp('run_workflow', formatted)).toBeNull()
  })

  it('emits query_logs follow-up when run_workflow is still in the background', () => {
    const formatted = formatToolResultForLlm('run_workflow', {
      success: false,
      error: 'Workflow execution is continuing in the background.',
      executionId: 'exec-bg-1',
      status: 'running',
    })
    const followUp = detectMandatoryFollowUp('run_workflow', formatted)
    expect(followUp).toMatchObject({
      id: 'run_workflow:query-logs',
      resolveWith: ['query_logs'],
    })
    expect(followUp?.hint).toMatch(/query_logs/)
    expect(followUp?.hint).toMatch(/exec-bg-1/)
  })

  it('emits template run_workflow follow-up after get_workflow_run_options on template jobs', () => {
    const formatted = formatToolResultForLlm(
      'get_workflow_run_options',
      { success: true, triggers: [] },
      { templateDeckJob: true }
    )
    const followUp = detectMandatoryFollowUp('get_workflow_run_options', formatted)
    expect(followUp).toMatchObject({
      id: 'template:run_workflow',
      resolveWith: ['get_workflow_run_options', 'run_workflow'],
    })
    expect(followUp?.hint).toMatch(/run_workflow NOW/)
  })

  it('clears oauth follow-up after successful oauth_get_auth_link', () => {
    const pending = [
      {
        id: oauthConnectFollowUpId('google-drive'),
        hint: 'connect',
        resolveWith: ['oauth_get_auth_link'],
      },
    ]
    const next = resolveMandatoryFollowUps(pending, 'oauth_get_auth_link', true, {
      success: true,
      oauth_url: 'https://example.com/authorize',
    })
    expect(next).toEqual([])
    expect(isOAuthConnectFollowUp(pending[0])).toBe(true)
  })
})

describe('invoke_integration_tool credential miss', () => {
  it('flags needsOAuthConnect for must-pass-credentialId errors', () => {
    const formatted = formatToolResultForLlm('invoke_integration_tool', {
      success: false,
      toolId: 'google_slides_create',
      error:
        'Copilot must pass credentialId for Create Google Slides Presentation. Pass the exact credentialId for provider "google-drive".',
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsOAuthConnect).toBe(true)
    expect(parsed.oauthProviderName).toBe('google-drive')
    expect(detectMandatoryFollowUp('invoke_integration_tool', formatted)?.id).toBe(
      oauthConnectFollowUpId('google-drive')
    )
  })
})

describe('oauth_get_auth_link failure fallback', () => {
  it('adds Integrations fallback without inventing oauth_url', () => {
    const formatted = formatToolResultForLlm(
      'oauth_get_auth_link',
      {
        success: false,
        error: 'The operation failed due to a system error. Please retry.',
        message: 'Could not generate a direct OAuth link for google-drive.',
        workspaceIntegrationsUrl: 'https://app.test/workspace/ws-1/integrations',
        providerName: 'google-drive',
      },
      { workspaceId: 'ws-1' }
    )
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.oauth_url).toBeUndefined()
    expect(parsed.doNotRetryOAuthLink).toBe(true)
    expect(parsed.oauthLinkFailed).toBe(true)
    expect(String(parsed.workspaceIntegrationsUrl)).toContain('/workspace/ws-1/integrations')
    expect(String(parsed.followUpHint)).toMatch(/Do NOT call oauth_get_auth_link again/i)
    expect(String(parsed.userHint)).toMatch(/Integrations/i)
  })

  it('builds relative integrations path when only workspaceId is known', () => {
    expect(buildWorkspaceIntegrationsUrl('ws-9')).toBe('/workspace/ws-9/integrations')
    const enriched = enrichFailedOAuthGetAuthLinkResult(
      { success: false, error: 'system error' },
      { workspaceId: 'ws-9', providerName: 'slack' }
    )
    expect(enriched.workspaceIntegrationsUrl).toBe('/workspace/ws-9/integrations')
    expect(enriched.oauth_url).toBeUndefined()
  })
})
