/**
 * Builds Google Slides batchUpdate requests for append vs replace writes.
 * Replace clears text on existing shapes, then adds a single content text box
 * so "keep only this content" does not leave stale bullets on the slide.
 */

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
 * BatchUpdate requests: optional deleteText clears, then createShape + insertText.
 */
export function buildGoogleSlidesWriteRequests(options: {
  slideObjectId: string
  content: string
  mode: GoogleSlidesWriteMode
  textShapeObjectIds: readonly string[]
  textBoxId: string
}): Record<string, unknown>[] {
  const requests: Record<string, unknown>[] = []

  if (options.mode === 'replace') {
    for (const objectId of options.textShapeObjectIds) {
      requests.push({
        deleteText: {
          objectId,
          textRange: { type: 'ALL' },
        },
      })
    }
  }

  requests.push(
    {
      createShape: {
        objectId: options.textBoxId,
        shapeType: 'TEXT_BOX',
        elementProperties: {
          pageObjectId: options.slideObjectId,
          size: {
            width: { magnitude: 600, unit: 'PT' },
            height: { magnitude: 350, unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: 40,
            translateY: 60,
            unit: 'PT',
          },
        },
      },
    },
    {
      insertText: {
        objectId: options.textBoxId,
        text: options.content,
        insertionIndex: 0,
      },
    }
  )

  return requests
}
