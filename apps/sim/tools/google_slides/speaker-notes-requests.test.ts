/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  buildSpeakerNotesRequests,
  parseSpeakerNoteInputs,
} from '@/tools/google_slides/speaker-notes-requests'
import type { SlidesPage } from '@/tools/google_slides/utils'

function slideWithNotes(
  slideId: string,
  notesShapeId: string | null,
  existingText?: string
): SlidesPage {
  return {
    objectId: slideId,
    slideProperties: {
      notesPage: {
        objectId: `${slideId}:notes`,
        pageElements: [
          { objectId: 'SLIDES_API1_0', shape: {} },
          {
            objectId: notesShapeId ?? 'SLIDES_API1_1',
            shape: existingText
              ? { text: { textElements: [{ textRun: { content: `${existingText}\n` } }] } }
              : {},
          },
        ],
        notesProperties: notesShapeId ? { speakerNotesObjectId: notesShapeId } : {},
      },
    },
  }
}

describe('parseSpeakerNoteInputs', () => {
  it('accepts a JSON string the way models send it', () => {
    expect(parseSpeakerNoteInputs('[{"slideIndex":0,"text":"Open warm."}]')).toEqual([
      { slideIndex: 0, text: 'Open warm.' },
    ])
  })

  it('accepts numeric-string slide indexes', () => {
    expect(parseSpeakerNoteInputs([{ slideIndex: '2', text: 'Hi' }])).toEqual([
      { slideIndex: 2, text: 'Hi' },
    ])
  })

  it('lets the last entry win for a duplicate slide index', () => {
    expect(
      parseSpeakerNoteInputs([
        { slideIndex: 1, text: 'first' },
        { slideIndex: 1, text: 'second' },
      ])
    ).toEqual([{ slideIndex: 1, text: 'second' }])
  })

  it('normalizes CRLF to LF so notes do not carry carriage returns', () => {
    expect(parseSpeakerNoteInputs([{ slideIndex: 0, text: 'a\r\nb' }])[0].text).toBe('a\nb')
  })

  it.each([
    ['not an array', { slideIndex: 0, text: 'x' }],
    ['empty array', []],
    ['invalid JSON', '[{'],
  ])('rejects %s', (_label, input) => {
    expect(() => parseSpeakerNoteInputs(input)).toThrow()
  })

  it('reports every bad entry in one error, with its position', () => {
    expect(() =>
      parseSpeakerNoteInputs([
        { slideIndex: -1, text: 'x' },
        { slideIndex: 1.5, text: 'x' },
        { slideIndex: 2, text: '   ' },
        'nope',
      ])
    ).toThrow(/notes\[0\][\s\S]*notes\[1\][\s\S]*notes\[2\][\s\S]*notes\[3\]/)
  })

  it('caps the number of notes per call', () => {
    const many = Array.from({ length: 201 }, (_, i) => ({ slideIndex: i, text: 'x' }))
    expect(() => parseSpeakerNoteInputs(many)).toThrow(/at most 200/)
  })
})

describe('buildSpeakerNotesRequests', () => {
  it('inserts only when the notes box is empty', () => {
    const { requests, targets } = buildSpeakerNotesRequests(
      [slideWithNotes('s1', 'SLIDES_API1_1')],
      [{ slideIndex: 0, text: 'Welcome everyone.' }]
    )

    expect(requests).toEqual([
      { insertText: { objectId: 'SLIDES_API1_1', insertionIndex: 0, text: 'Welcome everyone.' } },
    ])
    expect(targets).toEqual([{ slideIndex: 0, replacesExisting: false }])
  })

  it('deletes existing text before inserting so notes are replaced, not appended', () => {
    const { requests, targets } = buildSpeakerNotesRequests(
      [slideWithNotes('s1', 'SLIDES_API1_1', 'Old notes')],
      [{ slideIndex: 0, text: 'New notes' }]
    )

    expect(requests).toEqual([
      { deleteText: { objectId: 'SLIDES_API1_1', textRange: { type: 'ALL' } } },
      { insertText: { objectId: 'SLIDES_API1_1', insertionIndex: 0, text: 'New notes' } },
    ])
    expect(targets[0].replacesExisting).toBe(true)
  })

  it('writes ten slides as one request list in slide order', () => {
    const slides = Array.from({ length: 10 }, (_, i) => slideWithNotes(`s${i}`, `SLIDES_API${i}_1`))
    const notes = slides.map((_, i) => ({ slideIndex: i, text: `Notes ${i}` }))

    const { requests } = buildSpeakerNotesRequests(slides, notes)

    expect(requests).toHaveLength(10)
    expect(requests.map((r) => (r.insertText as { objectId: string }).objectId)).toEqual(
      slides.map((_, i) => `SLIDES_API${i}_1`)
    )
  })

  it('keeps multi-line text intact', () => {
    const { requests } = buildSpeakerNotesRequests(
      [slideWithNotes('s1', 'SLIDES_API1_1')],
      [{ slideIndex: 0, text: 'Line one\nLine two' }]
    )

    expect((requests[0].insertText as { text: string }).text).toBe('Line one\nLine two')
  })

  it('names every bad slide and sends nothing when any slide is invalid', () => {
    const slides = [slideWithNotes('s1', 'SLIDES_API1_1'), slideWithNotes('s2', null)]

    expect(() =>
      buildSpeakerNotesRequests(slides, [
        { slideIndex: 0, text: 'ok' },
        { slideIndex: 1, text: 'no notes box' },
        { slideIndex: 7, text: 'out of range' },
      ])
    ).toThrow(/slide 1[\s\S]*slide 7/)
  })

  it('treats a notes id that points at no shape as a missing notes box', () => {
    const slide = slideWithNotes('s1', 'SLIDES_API1_1')
    const notesPage = slide.slideProperties?.notesPage
    if (notesPage) notesPage.notesProperties = { speakerNotesObjectId: 'SLIDES_API9_9' }

    expect(() => buildSpeakerNotesRequests([slide], [{ slideIndex: 0, text: 'x' }])).toThrow(
      /slide 0/
    )
  })
})
