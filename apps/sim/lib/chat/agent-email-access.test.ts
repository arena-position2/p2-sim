/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { hasAgentEmailAccess } from '@/lib/chat/agent-email-access'
import { withLoggedInEmailOnVideoAgentUrl } from '@/lib/chat/video-agent-redirect'

describe('Arena chat access seams', () => {
  it('grants chat access by exact email or company domain, not a public mailbox domain', () => {
    const allowed = ['owner@position2.com', '@position2.com', '@gmail.com']

    expect(hasAgentEmailAccess(allowed, 'owner@position2.com')).toBe(true)
    expect(hasAgentEmailAccess(allowed, 'teammate@position2.com')).toBe(true)
    expect(hasAgentEmailAccess(allowed, 'stranger@gmail.com')).toBe(false)
  })

  it('adds the viewer email only on the video builder redirect', () => {
    expect(
      withLoggedInEmailOnVideoAgentUrl(
        'https://video-builder-agent.vercel.app/start',
        'owner@position2.com'
      )
    ).toBe('https://video-builder-agent.vercel.app/start?emailId=owner%40position2.com')

    expect(
      withLoggedInEmailOnVideoAgentUrl('https://other-app.vercel.app/start', 'owner@position2.com')
    ).toBe('https://other-app.vercel.app/start')
  })
})
