import { toNumberOrNull, toStringOrNull } from '@sim/utils/coerce'
import { isRecordLike } from '@sim/utils/object'
import type { SlidesPage } from '@/tools/google_slides/utils'

const MAX_NOTES_PER_CALL = 200

export interface SpeakerNoteInput {
  /** Zero-based slide index, the same convention as `google_slides_write`. */
  slideIndex: number
  text: string
}

export interface SpeakerNoteTarget {
  slideIndex: number
  replacesExisting: boolean
}

type SlidesPageElement = NonNullable<SlidesPage['pageElements']>[number]

function parseSlideIndex(value: unknown): number | null {
  const numeric = toNumberOrNull(value)
  if (numeric !== null) return Number.isInteger(numeric) && numeric >= 0 ? numeric : null
  const text = toStringOrNull(value)?.trim()
  return text && /^\d+$/.test(text) ? Number(text) : null
}

/**
 * Validates the `notes` tool param (an array, or the JSON string a model sends) into
 * one entry per slide. A repeated slide index keeps the last text. Every bad entry is
 * reported in a single error so the caller can fix them all in one retry.
 */
export function parseSpeakerNoteInputs(raw: unknown): SpeakerNoteInput[] {
  let value = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw)
    } catch (error) {
      throw new Error(`notes is not valid JSON: ${(error as Error).message}`)
    }
  }
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error('notes must be a non-empty array of { slideIndex, text }')
  }
  if (value.length > MAX_NOTES_PER_CALL) {
    throw new Error(`notes may contain at most ${MAX_NOTES_PER_CALL} entries per call`)
  }

  const problems: string[] = []
  const bySlide = new Map<number, string>()
  value.forEach((entry, position) => {
    if (!isRecordLike(entry)) {
      problems.push(`notes[${position}] must be an object { slideIndex, text }`)
      return
    }
    const slideIndex = parseSlideIndex(entry.slideIndex)
    const text = toStringOrNull(entry.text)?.replace(/\r\n?/g, '\n')
    if (slideIndex === null) {
      problems.push(`notes[${position}].slideIndex must be a zero-based whole number`)
    }
    if (!text?.trim()) {
      problems.push(`notes[${position}].text must be a non-empty string`)
    }
    if (slideIndex !== null && text?.trim()) bySlide.set(slideIndex, text)
  })
  if (problems.length > 0) throw new Error(problems.join('\n'))

  return [...bySlide].map(([slideIndex, text]) => ({ slideIndex, text }))
}

function resolveNotesShape(
  slide: SlidesPage | undefined
): { objectId: string; element: SlidesPageElement } | null {
  const notesPage = slide?.slideProperties?.notesPage
  const objectId = notesPage?.notesProperties?.speakerNotesObjectId
  if (!objectId) return null
  const element = notesPage?.pageElements?.find((candidate) => candidate.objectId === objectId)
  return element ? { objectId, element } : null
}

function hasVisibleText(element: SlidesPageElement): boolean {
  const content = (element.shape?.text?.textElements ?? [])
    .map((textElement) => textElement.textRun?.content ?? '')
    .join('')
  return content.replace(/\n$/, '').length > 0
}

/**
 * Builds the single atomic `batchUpdate` that writes every note: `deleteText` first when
 * the notes box already has text (so notes are replaced, not appended), then `insertText`.
 * Throws, naming every slide that cannot be written, before anything is sent.
 */
export function buildSpeakerNotesRequests(
  slides: SlidesPage[],
  notes: SpeakerNoteInput[]
): { requests: Array<Record<string, unknown>>; targets: SpeakerNoteTarget[] } {
  const problems: string[] = []
  const requests: Array<Record<string, unknown>> = []
  const targets: SpeakerNoteTarget[] = []

  for (const { slideIndex, text } of notes) {
    const slide = slides[slideIndex]
    if (!slide) {
      problems.push(`slide ${slideIndex} does not exist (the deck has ${slides.length} slides)`)
      continue
    }
    const notesShape = resolveNotesShape(slide)
    if (!notesShape) {
      problems.push(`slide ${slideIndex} has no speaker notes box`)
      continue
    }
    const replacesExisting = hasVisibleText(notesShape.element)
    if (replacesExisting) {
      requests.push({
        deleteText: { objectId: notesShape.objectId, textRange: { type: 'ALL' } },
      })
    }
    requests.push({
      insertText: { objectId: notesShape.objectId, insertionIndex: 0, text },
    })
    targets.push({ slideIndex, replacesExisting })
  }

  if (problems.length > 0) throw new Error(problems.join('; '))
  return { requests, targets }
}
