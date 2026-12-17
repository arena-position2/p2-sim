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

  it('hints batch populate after create and keeps the presentation link', () => {
    const formatted = formatToolResultForLlm('invoke_integration_tool', {
      success: true,
      toolId: 'google_slides_create',
      output: {
        metadata: {
          presentationId: 'abc',
          url: 'https://docs.google.com/presentation/d/abc/edit',
        },
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpSlidesPopulate).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/batch_update/)
    expect(String(parsed.followUpHint)).toMatch(/createSlide/)
    expect(String(parsed.followUpHint)).toMatch(/parallel google_slides_add_slide/)
    expect(String(parsed.followUpHint)).toMatch(/mode=replace/)
    expect(String(parsed.followUpHint)).toMatch(/do NOT/)
    expect(String(parsed.followUpHint)).toMatch(/function_execute/)
    expect(String(parsed.followUpHint)).toMatch(/docs\.google\.com\/presentation/)
    expect(String(parsed.followUpHint)).toMatch(/Continue/)
  })

  it('hints batch remaining shells after add_slide', () => {
    const formatted = formatToolResultForLlm('invoke_integration_tool', {
      success: true,
      toolId: 'google_slides_add_slide',
      output: { metadata: { presentationId: 'abc' } },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(parsed.needsFollowUpSlidesPopulate).toBe(true)
    expect(String(parsed.followUpHint)).toMatch(/batch_update/)
    expect(String(parsed.followUpHint)).toMatch(/mode=replace/)
    expect(String(parsed.followUpHint)).toMatch(/empty shells/)
  })

  it('hints mountable workspacePath after drive export promote', () => {
    const formatted = formatToolResultForLlm('invoke_integration_tool', {
      success: true,
      toolId: 'google_drive_export',
      output: {
        file: { key: 'copilot/u1/Plan.pdf', name: 'Plan.pdf' },
        workspacePath: 'files/Drive Exports/Plan.pdf',
        workspaceFileId: 'wf_1',
      },
    })
    const parsed = JSON.parse(formatted) as Record<string, unknown>
    expect(String(parsed.followUpHint)).toMatch(/files\/Drive Exports\/Plan\.pdf/)
    expect(String(parsed.followUpHint)).toMatch(/function_execute/)
    expect(String(parsed.followUpHint)).toMatch(/source-text\.txt/)
    expect(String(parsed.followUpHint)).toMatch(/deck-outline\.md/)
    expect(String(parsed.followUpHint)).toMatch(/Do NOT download_to_workspace_file/)
  })
})
