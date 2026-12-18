/**
 * @vitest-environment node
 *
 * Re-export contract: Local Mothership must keep exporting the Arena helper.
 */
import { describe, expect, it } from 'vitest'
import {
  buildArenaGoogleSlidesWriteRequests,
  splitSlideTitleAndBody,
} from '@/local-copilot/lib/tools/google-slides-placeholder-write'

describe('local mothership google-slides placeholder write re-export', () => {
  it('exposes split and arena builder for Copilot callers', () => {
    expect(splitSlideTitleAndBody('T\nB')).toEqual({ title: 'T', body: 'B' })
    expect(
      buildArenaGoogleSlidesWriteRequests({
        slideObjectId: 's',
        content: 'T\nB',
        mode: 'replace',
        textBoxId: 'tb',
        textShapeObjectIds: [],
        slide: {
          pageElements: [
            { objectId: 't', shape: { placeholder: { type: 'TITLE' } } },
            { objectId: 'b', shape: { placeholder: { type: 'BODY' } } },
          ],
        },
      }).strategy
    ).toBe('placeholder')
  })
})
