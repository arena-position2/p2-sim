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

  describe('google_slides_read', () => {
    const textShape = (objectId: string, text: string) => ({
      objectId,
      size: {
        width: { magnitude: 3000000, unit: 'EMU' },
        height: { magnitude: 400000, unit: 'EMU' },
      },
      transform: { scaleX: 1, scaleY: 1, translateX: 311700, translateY: 445025, unit: 'EMU' },
      shape: {
        shapeType: 'TEXT_BOX',
        text: {
          textElements: [
            {
              textRun: {
                content: text,
                style: { fontFamily: 'Arial', fontSize: { magnitude: 18, unit: 'PT' } },
              },
            },
          ],
        },
        shapeProperties: { shapeBackgroundFill: { propertyState: 'NOT_RENDERED' } },
      },
    })
    const chartImage = (objectId: string) => ({
      objectId,
      image: {
        contentUrl: 'https://lh7-us.googleusercontent.com/very-long-content-url',
        sourceUrl: `https://quickchart.io/chart?c=${'x'.repeat(400)}`,
      },
    })

    function deck() {
      const slides = Array.from({ length: 10 }, (_, index) => ({
        objectId: `slide_${index + 1}`,
        pageElements: [
          textShape(`title_${index + 1}`, `Slide ${index + 1} title`),
          ...Array.from({ length: 12 }, (_, line) =>
            textShape(`body_${index + 1}_${line}`, `Bullet ${line} on slide ${index + 1}`)
          ),
        ],
      }))
      slides[8].pageElements.push(chartImage('chart_use_of_funds') as never)
      slides[9].pageElements.push({
        objectId: 'group_1',
        elementGroup: { children: [chartImage('chart_revenue_build')] },
      } as never)
      slides[9].pageElements.push({
        objectId: 'sheets_chart_1',
        sheetsChart: { spreadsheetId: 'sheet', chartId: 7 },
      } as never)
      return slides
    }

    function slideContents(slides: ReturnType<typeof deck>, from = 0, to = slides.length) {
      return slides.slice(from, to).map((slide, offset) => ({
        objectId: slide.objectId,
        index: from + offset,
        text: `Slide ${from + offset + 1} title\nBullets for slide ${from + offset + 1}`,
        speakerNotes: '',
        isSkipped: false,
      }))
    }

    function readResult(output: Record<string, unknown>) {
      return formatToolResultForLlm('invoke_integration_tool', {
        success: true,
        toolId: 'google_slides_read',
        output,
      })
    }

    it('keeps every slide and its charts within the inline result limit', () => {
      const slides = deck()
      const formatted = readResult({
        slides,
        slideContents: slideContents(slides),
        metadata: { presentationId: 'abc', slideCount: 10 },
      })

      expect(formatted.length).toBeLessThanOrEqual(8_000)
      expect(formatted).toContain('Bullets for slide 10')
      expect(formatted).toContain('chart_use_of_funds')
      expect(formatted).toContain('chart_revenue_build')
      expect(formatted).not.toContain('pageElements')
    })

    it('lists images, grouped images and Sheets charts on the slide that holds them', () => {
      const slides = deck()
      const parsed = JSON.parse(
        readResult({
          slides,
          slideContents: slideContents(slides, 8, 10),
          metadata: { presentationId: 'abc' },
        })
      ) as { output: { slideContents: Array<Record<string, unknown>> } }

      const [slide9, slide10] = parsed.output.slideContents
      expect(slide9.visualElements).toEqual([
        { type: 'image', objectId: 'chart_use_of_funds', source: 'quickchart.io' },
      ])
      expect(slide10.visualElements).toEqual([
        { type: 'image', objectId: 'chart_revenue_build', source: 'quickchart.io' },
        { type: 'sheetsChart', objectId: 'sheets_chart_1' },
      ])
    })

    it('compacts a read nested one level deeper', () => {
      const slides = deck()
      const formatted = readResult({
        output: { slides, slideContents: slideContents(slides), metadata: {} },
      })

      expect(formatted).toContain('chart_revenue_build')
      expect(formatted).not.toContain('pageElements')
    })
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
