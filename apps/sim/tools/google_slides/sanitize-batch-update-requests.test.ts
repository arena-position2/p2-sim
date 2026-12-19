/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  GOOGLE_SLIDES_MIN_OBJECT_ID_LENGTH,
  isInvalidGoogleSlidesObjectId,
  sanitizeGoogleSlidesBatchUpdateRequests,
  sanitizeGoogleSlidesObjectId,
} from '@/tools/google_slides/sanitize-batch-update-requests'

describe('sanitizeGoogleSlidesObjectId', () => {
  it('flags ids shorter than 5 characters', () => {
    expect(isInvalidGoogleSlidesObjectId('s2')).toBe(true)
    expect(isInvalidGoogleSlidesObjectId('s10')).toBe(true)
    expect(isInvalidGoogleSlidesObjectId('slide_02')).toBe(false)
  })

  it('rewrites short ids to length >= 5', () => {
    const next = sanitizeGoogleSlidesObjectId('s2')
    expect(next.length).toBeGreaterThanOrEqual(GOOGLE_SLIDES_MIN_OBJECT_ID_LENGTH)
    expect(isInvalidGoogleSlidesObjectId(next)).toBe(false)
  })

  it('leaves valid ids unchanged', () => {
    expect(sanitizeGoogleSlidesObjectId('slide_02')).toBe('slide_02')
  })
})

describe('sanitizeGoogleSlidesBatchUpdateRequests', () => {
  it('rewrites short createSlide objectIds and leaves valid ones', () => {
    const { requests, rewrittenCount } = sanitizeGoogleSlidesBatchUpdateRequests([
      {
        createSlide: {
          objectId: 's2',
          slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
        },
      },
      {
        createSlide: {
          objectId: 'slide_03',
          slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
        },
      },
      { createSlide: { slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' } } },
    ])

    expect(rewrittenCount).toBe(1)
    const first = requests[0] as { createSlide: { objectId: string } }
    expect(first.createSlide.objectId.length).toBeGreaterThanOrEqual(5)
    expect(first.createSlide.objectId).not.toBe('s2')
    const second = requests[1] as { createSlide: { objectId: string } }
    expect(second.createSlide.objectId).toBe('slide_03')
    const third = requests[2] as { createSlide: Record<string, unknown> }
    expect(third.createSlide.objectId).toBeUndefined()
  })

  it('rewrites short createShape objectIds', () => {
    const { requests, rewrittenCount } = sanitizeGoogleSlidesBatchUpdateRequests([
      { createShape: { objectId: 'tb', shapeType: 'TEXT_BOX' } },
    ])
    expect(rewrittenCount).toBe(1)
    const shape = requests[0] as { createShape: { objectId: string } }
    expect(shape.createShape.objectId.length).toBeGreaterThanOrEqual(5)
  })
})
