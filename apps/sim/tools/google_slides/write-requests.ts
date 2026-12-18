/**
 * Builds Google Slides batchUpdate requests for append vs replace writes.
 *
 * Replace prefers Arena placeholder fill (TITLE/BODY) via
 * placeholder-write-requests so empty layout shells do not keep
 * "Click to add…" under a floating text box.
 * BLANK slides fall back to createShape overlay.
 */

import {
  buildArenaGoogleSlidesWriteRequests,
  type PlaceholderWriteSlide,
} from '@/tools/google_slides/placeholder-write-requests'
import type { SlidesPage } from '@/tools/google_slides/utils'

interface SlidesTextContent {
  textElements?: Array<{ textRun?: { content?: string }; autoText?: { content?: string } }>
}

interface SlidesPageElement {
  objectId?: string
  shape?: { text?: SlidesTextContent }
  elementGroup?: { children?: SlidesPageElement[] }
}

function visibleShapeText(text: SlidesTextContent | undefined): string {
  const elements = text?.textElements
  if (!Array.isArray(elements)) return ''
  return elements
    .map((element) => element.textRun?.content ?? element.autoText?.content ?? '')
    .join('')
    .replace(/\v/g, '\n')
    .trim()
}

/**
 * Object IDs of shapes (and grouped shapes) with visible text on a slide.
 * Tables are skipped — cell clears need cellLocation and are out of scope for v1.
 */
export function collectTextShapeObjectIds(slide: SlidesPage | undefined): string[] {
  const ids: string[] = []

  const visit = (elements: SlidesPageElement[] | undefined) => {
    for (const element of elements ?? []) {
      if (element.shape && element.objectId && visibleShapeText(element.shape.text).length > 0) {
        ids.push(element.objectId)
      }
      if (element.elementGroup?.children) {
        visit(element.elementGroup.children)
      }
    }
  }

  visit(slide?.pageElements as SlidesPageElement[] | undefined)
  return ids
}

export type GoogleSlidesWriteMode = 'append' | 'replace'

export function normalizeGoogleSlidesWriteMode(value: unknown): GoogleSlidesWriteMode {
  const raw = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return raw === 'replace' ? 'replace' : 'append'
}

/**
 * BatchUpdate requests for slide content.
 * Replace + TITLE/BODY layout → fill placeholders (Arena). Otherwise floating text box.
 */
export function buildGoogleSlidesWriteRequests(options: {
  slideObjectId: string
  content: string
  mode: GoogleSlidesWriteMode
  textShapeObjectIds: readonly string[]
  textBoxId: string
  /** Full slide page JSON — enables placeholder fill on replace. */
  slide?: SlidesPage | PlaceholderWriteSlide
}): Record<string, unknown>[] {
  return buildArenaGoogleSlidesWriteRequests({
    slideObjectId: options.slideObjectId,
    content: options.content,
    mode: options.mode,
    slide: options.slide as PlaceholderWriteSlide | undefined,
    textShapeObjectIds: options.textShapeObjectIds,
    textBoxId: options.textBoxId,
  }).requests
}
