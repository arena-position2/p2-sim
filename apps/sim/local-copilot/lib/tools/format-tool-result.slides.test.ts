/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { formatToolResultForLlm } from '@/local-copilot/lib/tools/format-tool-result'

describe('invoke_integration_tool google slides follow-up hints', () => {
  it('documents append-by-default and requires verify via slideTextAfter', () => {
    const formatted = formatToolResultForLlm('invoke_integration_tool', {
      success: true,
      toolId: 'google_slides_write',
      output: {
        updatedContent: true,
        mode: 'append',
        slideIndex: 3,
        slideTextAfter: 'Old bullets\nNew bullets',
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpSlidesVerify).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/mode=append/)
    expect(String(parsed.followUpHint)).toMatch(/slideTextAfter/)
    expect(String(parsed.followUpHint)).toMatch(/Old bullets/)
    expect(String(parsed.followUpHint)).toMatch(/mode=replace/)
    expect(String(parsed.followUpHint)).toMatch(/append leaves old bullets/)
  })

  it('surfaces replace mode and nested slideTextAfter', () => {
    const formatted = formatToolResultForLlm('invoke_integration_tool', {
      success: true,
      toolId: 'google_slides_write',
      output: {
        output: {
          updatedContent: true,
          mode: 'replace',
          slideTextAfter: 'Only keep this',
        },
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(String(parsed.followUpHint)).toMatch(/mode=replace/)
    expect(String(parsed.followUpHint)).toMatch(/Only keep this/)
  })

  it('hints write after create / add_slide', () => {
    for (const toolId of ['google_slides_create', 'google_slides_add_slide'] as const) {
      const formatted = formatToolResultForLlm('invoke_integration_tool', {
        success: true,
        toolId,
        output: { metadata: { presentationId: 'abc' } },
      })
      const parsed = JSON.parse(formatted) as Record<string, unknown>
      expect(String(parsed.followUpHint)).toMatch(/google_slides_write/)
      expect(String(parsed.followUpHint)).toMatch(/mode=replace/)
      expect(String(parsed.followUpHint)).toMatch(/slideTextAfter/)
    }
  })
})
