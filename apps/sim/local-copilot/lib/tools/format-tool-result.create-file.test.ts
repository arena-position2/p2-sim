/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { formatToolResultForLlm } from '@/local-copilot/lib/tools/format-tool-result'

describe('create_file result formatting', () => {
  it('does not call a replayed flat receipt with a size an empty file', () => {
    const formatted = formatToolResultForLlm('create_file', {
      vfsPath: 'files/Apps/page.html',
      size: 3930,
      name: 'page.html',
      success: true,
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>

    expect(parsed.needsFollowUpWrite).toBeUndefined()
    expect(parsed.followUpHint).toBeUndefined()
    expect(parsed.size).toBe(3930)
  })

  it('still flags a live text file created with no content as empty', () => {
    const formatted = formatToolResultForLlm('create_file', {
      success: true,
      data: { vfsPath: 'files/notes.md', size: 0 },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>

    expect(parsed.needsFollowUpWrite).toBe(true)
  })

  it('still treats an empty office shell as the expected first step', () => {
    const formatted = formatToolResultForLlm('create_file', {
      vfsPath: 'files/deck.pptx',
      size: 0,
      success: true,
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>

    expect(parsed.expectedEmptyShell).toBe(true)
  })
})
