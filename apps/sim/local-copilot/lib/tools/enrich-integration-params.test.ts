/**
 * @vitest-environment node
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LocalCopilotConnectedIntegration } from '@/local-copilot/lib/types'

vi.mock('@/tools/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/tools/utils')>()
  return {
    ...actual,
    getTool: vi.fn(),
    resolveToolId: (id: string) => id,
    stripVersionSuffix: actual.stripVersionSuffix,
  }
})

import { enrichLocalIntegrationToolParams } from '@/local-copilot/lib/tools/enrich-integration-params'
import { getTool } from '@/tools/utils'

function integration(
  partial: Pick<LocalCopilotConnectedIntegration, 'credentialId' | 'providerId'> &
    Partial<LocalCopilotConnectedIntegration>
): LocalCopilotConnectedIntegration {
  return {
    isOwn: true,
    ...partial,
  }
}

describe('enrichLocalIntegrationToolParams', () => {
  beforeEach(() => {
    vi.mocked(getTool).mockReturnValue({
      id: 'google_slides_create',
      oauth: { required: true, provider: 'google-drive' },
    } as ReturnType<typeof getTool>)
  })

  it('injects a Drive-family credential when credentialId is missing for Slides', () => {
    const connected = [
      integration({ credentialId: 'docs-1', providerId: 'google-docs', isOwn: true }),
    ]
    const next = enrichLocalIntegrationToolParams(
      'google_slides_create',
      { title: 'Deck' },
      connected
    )
    expect(next.credentialId).toBe('docs-1')
  })

  it('remaps a Gmail credential id off a Slides tool onto a Drive-family credential', () => {
    const connected = [
      integration({ credentialId: 'gmail-1', providerId: 'google-email', isOwn: true }),
      integration({ credentialId: 'drive-1', providerId: 'google-drive', isOwn: true }),
    ]
    const next = enrichLocalIntegrationToolParams(
      'google_slides_create',
      { title: 'Deck', credentialId: 'gmail-1' },
      connected
    )
    expect(next.credentialId).toBe('drive-1')
  })

  it('keeps a Docs credential on a Slides tool once Drive-family providers are interchangeable', () => {
    vi.mocked(getTool).mockReturnValue({
      id: 'google_slides_read',
      oauth: { required: true, provider: 'google-drive' },
    } as ReturnType<typeof getTool>)
    const connected = [
      integration({ credentialId: 'docs-1', providerId: 'google-docs', isOwn: true }),
    ]
    const next = enrichLocalIntegrationToolParams(
      'google_slides_read',
      { presentationId: 'abc', credentialId: 'docs-1' },
      connected
    )
    expect(next.credentialId).toBe('docs-1')
  })
})
