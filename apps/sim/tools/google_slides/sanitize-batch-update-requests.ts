/**
 * Google Slides API rejects client objectIds shorter than 5 characters
 * (e.g. createSlide objectId "s2"). Rewrite short ids before batchUpdate.
 */

import { generateRandomString } from '@sim/utils/random'

/** Slides API: objectId length must be >= 5. */
export const GOOGLE_SLIDES_MIN_OBJECT_ID_LENGTH = 5

const OBJECT_ID_SAFE = /^[A-Za-z0-9_-]+$/

/**
 * True when a client-supplied objectId would be rejected by the Slides API.
 */
export function isInvalidGoogleSlidesObjectId(objectId: string): boolean {
  const trimmed = objectId.trim()
  if (trimmed.length < GOOGLE_SLIDES_MIN_OBJECT_ID_LENGTH) return true
  if (!OBJECT_ID_SAFE.test(trimmed)) return true
  return false
}

/**
 * Stable replacement for a short/invalid id (deterministic for the same input).
 */
export function sanitizeGoogleSlidesObjectId(objectId: string, salt = ''): string {
  const trimmed = objectId.trim()
  if (!isInvalidGoogleSlidesObjectId(trimmed)) return trimmed
  const suffix = generateRandomString(6)
  const base = trimmed.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 12) || 'slide'
  const candidate = `${base}_${suffix}${salt ? `_${salt}` : ''}`
  if (candidate.length >= GOOGLE_SLIDES_MIN_OBJECT_ID_LENGTH && OBJECT_ID_SAFE.test(candidate)) {
    return candidate
  }
  return `slide_${suffix}`
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

/**
 * Walk batchUpdate request objects and fix createSlide (and createShape) objectIds
 * that are too short or have illegal characters. Missing objectIds are left alone
 * so the API can assign them.
 */
export function sanitizeGoogleSlidesBatchUpdateRequests(requests: unknown[]): {
  requests: unknown[]
  rewrittenCount: number
} {
  let rewrittenCount = 0
  const used = new Set<string>()

  const rewrite = (raw: string): string => {
    let next = sanitizeGoogleSlidesObjectId(raw)
    let guard = 0
    while (used.has(next) && guard < 8) {
      next = sanitizeGoogleSlidesObjectId(raw, String(guard))
      guard += 1
    }
    used.add(next)
    if (next !== raw.trim()) rewrittenCount += 1
    return next
  }

  const out = requests.map((entry) => {
    const request = asRecord(entry)
    if (!request) return entry

    const createSlide = asRecord(request.createSlide)
    if (createSlide && typeof createSlide.objectId === 'string' && createSlide.objectId.trim()) {
      const nextId = rewrite(createSlide.objectId)
      if (nextId !== createSlide.objectId.trim()) {
        return {
          ...request,
          createSlide: { ...createSlide, objectId: nextId },
        }
      }
      used.add(nextId)
      return entry
    }

    const createShape = asRecord(request.createShape)
    if (createShape && typeof createShape.objectId === 'string' && createShape.objectId.trim()) {
      const nextId = rewrite(createShape.objectId)
      if (nextId !== createShape.objectId.trim()) {
        return {
          ...request,
          createShape: { ...createShape, objectId: nextId },
        }
      }
      used.add(nextId)
      return entry
    }

    return entry
  })

  return { requests: out, rewrittenCount }
}
