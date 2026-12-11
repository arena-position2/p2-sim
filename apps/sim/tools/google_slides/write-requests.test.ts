/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import type { SlidesPage } from '@/tools/google_slides/utils'
import {
  buildGoogleSlidesWriteRequests,
  collectTextShapeObjectIds,
  normalizeGoogleSlidesWriteMode,
} from '@/tools/google_slides/write-requests'

describe('normalizeGoogleSlidesWriteMode', () => {
  it('defaults unknown values to append', () => {
    expect(normalizeGoogleSlidesWriteMode(undefined)).toBe('append')
    expect(normalizeGoogleSlidesWriteMode('')).toBe('append')
    expect(normalizeGoogleSlidesWriteMode('APPEND')).toBe('append')
    expect(normalizeGoogleSlidesWriteMode('overwrite')).toBe('append')
  })

  it('accepts replace case-insensitively', () => {
    expect(normalizeGoogleSlidesWriteMode('replace')).toBe('replace')
    expect(normalizeGoogleSlidesWriteMode(' Replace ')).toBe('replace')
  })
})

describe('collectTextShapeObjectIds', () => {
  it('collects shapes with visible text and walks groups', () => {
    const slide = {
      pageElements: [
        {
          objectId: 'title_1',
          shape: {
            text: { textElements: [{ textRun: { content: 'Old title\n' } }] },
          },
        },
        {
          objectId: 'empty_shape',
          shape: { text: { textElements: [{ textRun: { content: '  \n' } }] } },
        },
        {
          objectId: 'group_1',
          elementGroup: {
            children: [
              {
                objectId: 'bullet_1',
                shape: {
                  text: { textElements: [{ textRun: { content: 'Keep me' } }] },
                },
              },
            ],
          },
        },
        {
          objectId: 'table_1',
          table: {
            tableRows: [
              {
                tableCells: [{ text: { textElements: [{ textRun: { content: 'cell' } }] } }],
              },
            ],
          },
        },
      ],
    } as SlidesPage

    expect(collectTextShapeObjectIds(slide)).toEqual(['title_1', 'bullet_1'])
  })

  it('returns empty when slide has no text shapes', () => {
    expect(collectTextShapeObjectIds(undefined)).toEqual([])
    expect(collectTextShapeObjectIds({ pageElements: [] })).toEqual([])
  })
})

describe('buildGoogleSlidesWriteRequests', () => {
  it('append mode only creates a text box and inserts content', () => {
    const requests = buildGoogleSlidesWriteRequests({
      slideObjectId: 'slide_abc',
      content: 'New bullets',
      mode: 'append',
      textShapeObjectIds: ['old_1', 'old_2'],
      textBoxId: 'textbox_test',
    })

    expect(requests).toHaveLength(2)
    expect(requests[0]).toEqual(
      expect.objectContaining({
        createShape: expect.objectContaining({
          objectId: 'textbox_test',
          shapeType: 'TEXT_BOX',
          elementProperties: expect.objectContaining({ pageObjectId: 'slide_abc' }),
        }),
      })
    )
    expect(requests[1]).toEqual({
      insertText: {
        objectId: 'textbox_test',
        text: 'New bullets',
        insertionIndex: 0,
      },
    })
  })

  it('replace mode clears existing text shapes before creating the text box', () => {
    const requests = buildGoogleSlidesWriteRequests({
      slideObjectId: 'slide_abc',
      content: 'Only this',
      mode: 'replace',
      textShapeObjectIds: ['shape_a', 'shape_b'],
      textBoxId: 'textbox_replace',
    })

    expect(requests).toHaveLength(4)
    expect(requests[0]).toEqual({
      deleteText: { objectId: 'shape_a', textRange: { type: 'ALL' } },
    })
    expect(requests[1]).toEqual({
      deleteText: { objectId: 'shape_b', textRange: { type: 'ALL' } },
    })
    expect(requests[2]).toEqual(
      expect.objectContaining({
        createShape: expect.objectContaining({ objectId: 'textbox_replace' }),
      })
    )
    expect(requests[3]).toEqual({
      insertText: {
        objectId: 'textbox_replace',
        text: 'Only this',
        insertionIndex: 0,
      },
    })
  })
})
