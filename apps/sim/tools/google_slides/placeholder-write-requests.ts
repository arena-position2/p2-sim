/**
 * Arena helper: fill TITLE+BODY placeholders instead of overlaying a floating
 * text box. New file (not upstream Sim) so merges stay clean; Local Copilot
 * re-exports from `@/local-copilot/lib/tools/google-slides-placeholder-write`.
 */

/** Subset of Slides page JSON needed to find placeholders and text shapes. */
export interface PlaceholderWriteSlideElement {
  objectId?: string
  shape?: {
    shapeType?: string
    placeholder?: { type?: string; index?: number }
    text?: {
      textElements?: Array<{ textRun?: { content?: string }; autoText?: { content?: string } }>
    }
  }
  elementGroup?: { children?: PlaceholderWriteSlideElement[] }
}

export interface PlaceholderWriteSlide {
  objectId?: string
  pageElements?: PlaceholderWriteSlideElement[]
}

export interface SlideTitleBodyContent {
  title: string
  body: string
}

const TITLE_PLACEHOLDER_TYPES = new Set(['TITLE', 'CENTERED_TITLE'])
const BODY_PLACEHOLDER_TYPES = new Set(['BODY'])

export function shapeHasVisibleText(element: PlaceholderWriteSlideElement): boolean {
  const elements = element.shape?.text?.textElements
  if (!Array.isArray(elements)) return false
  const text = elements
    .map((entry) => entry.textRun?.content ?? entry.autoText?.content ?? '')
    .join('')
    .replace(/\v/g, '\n')
    .trim()
  return text.length > 0
}

/**
 * Split Copilot slide content into title + body.
 * First line → title; remaining lines → body. Single-line content is title only.
 */
export function splitSlideTitleAndBody(content: string): SlideTitleBodyContent {
  const normalized = content.replace(/\r\n/g, '\n').trim()
  if (!normalized) return { title: '', body: '' }
  const newline = normalized.indexOf('\n')
  if (newline < 0) return { title: normalized, body: '' }
  return {
    title: normalized.slice(0, newline).trim(),
    body: normalized.slice(newline + 1).trim(),
  }
}

export interface SlidePlaceholderTargets {
  titleObjectId: string | null
  bodyObjectId: string | null
  /** Non-placeholder text boxes (floating overlays) — delete on replace when filling placeholders. */
  floatingTextBoxObjectIds: string[]
  /** Placeholder / text shapes that currently have visible text (safe to deleteText). */
  textShapeObjectIdsWithContent: string[]
}

/**
 * Resolve title/body placeholders and floating text boxes on a slide.
 */
export function resolveSlidePlaceholderTargets(
  slide: PlaceholderWriteSlide | undefined
): SlidePlaceholderTargets {
  let titleObjectId: string | null = null
  let bodyObjectId: string | null = null
  const floatingTextBoxObjectIds: string[] = []
  const textShapeObjectIdsWithContent: string[] = []

  const visit = (elements: PlaceholderWriteSlideElement[] | undefined) => {
    for (const element of elements ?? []) {
      const shape = element.shape
      const objectId = element.objectId
      if (shape && objectId) {
        if (shapeHasVisibleText(element)) {
          textShapeObjectIdsWithContent.push(objectId)
        }
        const placeholderType = shape.placeholder?.type?.toUpperCase() ?? ''
        if (TITLE_PLACEHOLDER_TYPES.has(placeholderType) && !titleObjectId) {
          titleObjectId = objectId
        } else if (BODY_PLACEHOLDER_TYPES.has(placeholderType) && !bodyObjectId) {
          bodyObjectId = objectId
        } else if (!shape.placeholder) {
          floatingTextBoxObjectIds.push(objectId)
        }
      }
      if (element.elementGroup?.children) {
        visit(element.elementGroup.children)
      }
    }
  }

  visit(slide?.pageElements)
  return {
    titleObjectId,
    bodyObjectId,
    floatingTextBoxObjectIds,
    textShapeObjectIdsWithContent,
  }
}

export function slideHasFillablePlaceholders(targets: SlidePlaceholderTargets): boolean {
  return Boolean(targets.titleObjectId || targets.bodyObjectId)
}

/**
 * BatchUpdate requests that fill TITLE/BODY placeholders (and remove floating text boxes).
 * Caller must only use this when {@link slideHasFillablePlaceholders} is true.
 */
export function buildPlaceholderFillWriteRequests(options: {
  content: string
  targets: SlidePlaceholderTargets
}): Record<string, unknown>[] {
  const { title, body } = splitSlideTitleAndBody(options.content)
  const requests: Record<string, unknown>[] = []
  const { targets } = options
  const floating = new Set(targets.floatingTextBoxObjectIds)

  for (const objectId of targets.floatingTextBoxObjectIds) {
    requests.push({ deleteObject: { objectId } })
  }

  // Only deleteText when content exists — empty placeholders reject deleteText.
  for (const objectId of targets.textShapeObjectIdsWithContent) {
    if (floating.has(objectId)) continue
    requests.push({
      deleteText: {
        objectId,
        textRange: { type: 'ALL' },
      },
    })
  }

  if (targets.titleObjectId && title) {
    requests.push({
      insertText: {
        objectId: targets.titleObjectId,
        text: title,
        insertionIndex: 0,
      },
    })
  }

  if (targets.bodyObjectId && body) {
    requests.push({
      insertText: {
        objectId: targets.bodyObjectId,
        text: body,
        insertionIndex: 0,
      },
    })
    if (/^[-*•]|\n[-*•]/m.test(body) || body.includes('\n')) {
      requests.push({
        createParagraphBullets: {
          objectId: targets.bodyObjectId,
          textRange: { type: 'ALL' },
          bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
        },
      })
    }
  } else if (targets.bodyObjectId && !targets.titleObjectId && options.content.trim()) {
    requests.push({
      insertText: {
        objectId: targets.bodyObjectId,
        text: options.content.trim(),
        insertionIndex: 0,
      },
    })
  }

  return requests
}

/**
 * Overlay fallback (BLANK slides / no placeholders): clear known text shapes, then createShape.
 */
export function buildFloatingTextBoxWriteRequests(options: {
  slideObjectId: string
  content: string
  mode: 'append' | 'replace'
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

/**
 * Prefer placeholder fill on replace when the slide has TITLE/BODY; otherwise floating box.
 */
export function buildArenaGoogleSlidesWriteRequests(options: {
  slideObjectId: string
  content: string
  mode: 'append' | 'replace'
  slide?: PlaceholderWriteSlide
  textShapeObjectIds: readonly string[]
  textBoxId: string
}): { requests: Record<string, unknown>[]; strategy: 'placeholder' | 'floating' } {
  if (options.mode === 'replace' && options.slide) {
    const targets = resolveSlidePlaceholderTargets(options.slide)
    if (slideHasFillablePlaceholders(targets)) {
      return {
        strategy: 'placeholder',
        requests: buildPlaceholderFillWriteRequests({
          content: options.content,
          targets,
        }),
      }
    }
  }

  return {
    strategy: 'floating',
    requests: buildFloatingTextBoxWriteRequests({
      slideObjectId: options.slideObjectId,
      content: options.content,
      mode: options.mode,
      textShapeObjectIds: options.textShapeObjectIds,
      textBoxId: options.textBoxId,
    }),
  }
}
