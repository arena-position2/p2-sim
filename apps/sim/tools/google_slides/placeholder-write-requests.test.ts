/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  buildArenaGoogleSlidesWriteRequests,
  buildPlaceholderFillWriteRequests,
  resolveSlidePlaceholderTargets,
  splitSlideTitleAndBody,
} from '@/tools/google_slides/placeholder-write-requests'

describe('splitSlideTitleAndBody', () => {
  it('splits first line as title and the rest as body', () => {
    expect(splitSlideTitleAndBody('Position2 Arena Platform\n• Agents\n• MCP')).toEqual({
      title: 'Position2 Arena Platform',
      body: '• Agents\n• MCP',
    })
  })

  it('treats a single line as title only', () => {
    expect(splitSlideTitleAndBody('Title only')).toEqual({ title: 'Title only', body: '' })
  })
})

describe('resolveSlidePlaceholderTargets', () => {
  it('finds empty TITLE and BODY placeholders and floating text boxes', () => {
    const targets = resolveSlidePlaceholderTargets({
      pageElements: [
        {
          objectId: 'title_1',
          shape: { placeholder: { type: 'TITLE' }, text: { textElements: [] } },
        },
        {
          objectId: 'body_1',
          shape: { placeholder: { type: 'BODY' } },
        },
        {
          objectId: 'float_1',
          shape: {
            text: { textElements: [{ textRun: { content: 'Overlay\n' } }] },
          },
        },
      ],
    })

    expect(targets.titleObjectId).toBe('title_1')
    expect(targets.bodyObjectId).toBe('body_1')
    expect(targets.floatingTextBoxObjectIds).toEqual(['float_1'])
    expect(targets.textShapeObjectIdsWithContent).toEqual(['float_1'])
  })
})

describe('buildPlaceholderFillWriteRequests', () => {
  it('fills empty placeholders without deleteText and without createShape', () => {
    const requests = buildPlaceholderFillWriteRequests({
      content: 'Position2 Arena Platform\nDecision made in March\n800+ agents',
      targets: {
        titleObjectId: 'title_1',
        bodyObjectId: 'body_1',
        floatingTextBoxObjectIds: [],
        textShapeObjectIdsWithContent: [],
      },
    })

    expect(requests.some((request) => 'createShape' in request)).toBe(false)
    expect(requests.some((request) => 'deleteText' in request)).toBe(false)
    expect(requests).toEqual(
      expect.arrayContaining([
        {
          insertText: {
            objectId: 'title_1',
            text: 'Position2 Arena Platform',
            insertionIndex: 0,
          },
        },
        {
          insertText: {
            objectId: 'body_1',
            text: 'Decision made in March\n800+ agents',
            insertionIndex: 0,
          },
        },
        expect.objectContaining({
          createParagraphBullets: expect.objectContaining({ objectId: 'body_1' }),
        }),
      ])
    )
  })

  it('deletes floating overlays left by prior append/replace writes', () => {
    const requests = buildPlaceholderFillWriteRequests({
      content: 'Title\nBody',
      targets: {
        titleObjectId: 'title_1',
        bodyObjectId: 'body_1',
        floatingTextBoxObjectIds: ['old_box'],
        textShapeObjectIdsWithContent: ['old_box'],
      },
    })

    expect(requests[0]).toEqual({ deleteObject: { objectId: 'old_box' } })
    expect(requests.some((request) => 'createShape' in request)).toBe(false)
  })
})

describe('buildArenaGoogleSlidesWriteRequests', () => {
  it('uses placeholder strategy for replace on TITLE_AND_BODY shells', () => {
    const result = buildArenaGoogleSlidesWriteRequests({
      slideObjectId: 'slide_1',
      content: 'Title\nBullet',
      mode: 'replace',
      textBoxId: 'tb_1',
      textShapeObjectIds: [],
      slide: {
        pageElements: [
          { objectId: 't', shape: { placeholder: { type: 'TITLE' } } },
          { objectId: 'b', shape: { placeholder: { type: 'BODY' } } },
        ],
      },
    })
    expect(result.strategy).toBe('placeholder')
    expect(result.requests.some((request) => 'createShape' in request)).toBe(false)
  })

  it('falls back to floating text box for append or BLANK slides', () => {
    const append = buildArenaGoogleSlidesWriteRequests({
      slideObjectId: 'slide_1',
      content: 'Hello',
      mode: 'append',
      textBoxId: 'tb_1',
      textShapeObjectIds: [],
      slide: {
        pageElements: [{ objectId: 't', shape: { placeholder: { type: 'TITLE' } } }],
      },
    })
    expect(append.strategy).toBe('floating')
    expect(append.requests.some((request) => 'createShape' in request)).toBe(true)

    const blank = buildArenaGoogleSlidesWriteRequests({
      slideObjectId: 'slide_1',
      content: 'Hello',
      mode: 'replace',
      textBoxId: 'tb_1',
      textShapeObjectIds: [],
      slide: { pageElements: [] },
    })
    expect(blank.strategy).toBe('floating')
  })
})
