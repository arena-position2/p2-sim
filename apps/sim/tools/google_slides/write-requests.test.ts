/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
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
  it('collects shape ids with visible text, including nested groups', () => {
    expect(
      collectTextShapeObjectIds({
        pageElements: [
          {
            objectId: 'empty',
            shape: { text: { textElements: [] } },
          },
          {
            objectId: 'title',
            shape: {
              text: { textElements: [{ textRun: { content: 'Hello\n' } }] },
            },
          },
          {
            objectId: 'group',
            elementGroup: {
              children: [
                {
                  objectId: 'nested',
                  shape: {
                    text: { textElements: [{ textRun: { content: 'Nested' } }] },
                  },
                },
              ],
            },
          },
        ],
      })
    ).toEqual(['title', 'nested'])
  })

  it('returns empty for missing slides', () => {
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

  it('replace on TITLE_AND_BODY fills placeholders instead of createShape', () => {
    const requests = buildGoogleSlidesWriteRequests({
      slideObjectId: 'slide_abc',
      content: 'Only this title\nOnly this body',
      mode: 'replace',
      textShapeObjectIds: [],
      textBoxId: 'textbox_replace',
      slide: {
        pageElements: [
          { objectId: 'ph_title', shape: { placeholder: { type: 'TITLE' } } },
          { objectId: 'ph_body', shape: { placeholder: { type: 'BODY' } } },
        ],
      },
    })

    expect(requests.some((request) => 'createShape' in request)).toBe(false)
    expect(requests).toEqual(
      expect.arrayContaining([
        {
          insertText: {
            objectId: 'ph_title',
            text: 'Only this title',
            insertionIndex: 0,
          },
        },
        {
          insertText: {
            objectId: 'ph_body',
            text: 'Only this body',
            insertionIndex: 0,
          },
        },
      ])
    )
  })

  it('replace without placeholders clears text shapes then creates a text box', () => {
    const requests = buildGoogleSlidesWriteRequests({
      slideObjectId: 'slide_abc',
      content: 'Only this',
      mode: 'replace',
      textShapeObjectIds: ['shape_a', 'shape_b'],
      textBoxId: 'textbox_replace',
      slide: { pageElements: [] },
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
