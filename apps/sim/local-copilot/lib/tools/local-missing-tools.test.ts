import { describe, expect, it } from 'vitest'
import { workflowRunFailureMessage } from '@/lib/mothership/tools/workflow-run-failure'
import { workspaceDownloadPath } from '@/local-copilot/lib/tools/download-to-workspace-file'
import { integrationToolMatches } from '@/local-copilot/lib/tools/list-integration-tools'
import { localSandboxLanguage } from '@/local-copilot/lib/tools/manage-sandbox'
import { unavailableLocalCopilotToolMessage } from '@/local-copilot/lib/tools/remaining-delegated-stubs'
import { sortSpecFromQueryOrder } from '@/local-copilot/lib/tools/user-table'

describe('local copilot missing-tool repairs', () => {
  it('keeps query_rows order as a sort spec', () => {
    expect(
      sortSpecFromQueryOrder([
        { field: 'impact', direction: 'desc' },
        { field: 'name', direction: 'asc' },
        { field: 'dropped', direction: 'sideways' },
      ])
    ).toEqual([
      { field: 'impact', direction: 'desc' },
      { field: 'name', direction: 'asc' },
    ])
  })

  it('filters integration tools to the requested service', () => {
    const slack = { service: 'slack', blockType: 'slack', toolId: 'slack_send_message' }
    const gmail = { service: 'gmail', blockType: 'gmail_v2', toolId: 'gmail_send_v2' }
    expect(integrationToolMatches(slack, 'slack')).toBe(true)
    expect(integrationToolMatches(gmail, 'slack')).toBe(false)
    expect(integrationToolMatches(gmail, 'Gmail')).toBe(true)
  })

  it('refuses an unregistered delegated tool without Tool not found', () => {
    const message = unavailableLocalCopilotToolMessage('search_integration_tools')
    expect(message).toContain('search_integration_tools')
    expect(message).not.toContain('Tool not found')
  })

  it('keeps custom sandboxes on python and places a download under files/', () => {
    expect(localSandboxLanguage(undefined)).toBe('python')
    expect(localSandboxLanguage('javascript')).toMatchObject({ success: false })
    expect(workspaceDownloadPath(undefined, 'report.csv')).toBe('files/report.csv')
    expect(workspaceDownloadPath('files/Reports/', '../secret.csv')).toBe(
      'files/Reports/secret.csv'
    )
  })

  it('reports the block error from a failed workflow run', () => {
    expect(
      workflowRunFailureMessage({
        success: false,
        error: 'Stripe block rejected the API key',
      })
    ).toBe('Stripe block rejected the API key')
    expect(workflowRunFailureMessage({ success: false })).toBe('Workflow execution failed.')
  })
})
