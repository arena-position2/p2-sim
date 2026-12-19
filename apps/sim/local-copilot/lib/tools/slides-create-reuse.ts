/**
 * One Google Slides deck per title in a turn. The model can lose the id of a deck it just
 * created when old tool results are trimmed, then create an empty duplicate. A repeat
 * create returns the first deck instead.
 */

import type { ToolExecutionResult } from '@/local-copilot/lib/tools/executor'
import { extractGoogleSlidesPresentationRef } from '@/local-copilot/lib/writes/large-source-job'

const SLIDES_CREATE_TOOL_ID = 'google_slides_create'

const REUSED_HINT =
  'Reused the presentation already created this turn (same title). Keep using its ' +
  'presentationId for google_slides_batch_update / google_slides_write. Use a different ' +
  'title only if the user asked for a second deck.'

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function reuseKey(params: Record<string, unknown>): string | null {
  const title = typeof params.title === 'string' ? params.title.trim().toLowerCase() : ''
  if (!title) return null
  const credentialId = typeof params.credentialId === 'string' ? params.credentialId.trim() : ''
  return `semantic:${SLIDES_CREATE_TOOL_ID}:${credentialId}:${title}`
}

/** The deck an earlier identical create returned this turn, marked `reused`; null if none. */
export function reuseSlidesCreate(
  cache: Map<string, ToolExecutionResult>,
  params: Record<string, unknown>
): ToolExecutionResult | null {
  const key = reuseKey(params)
  const cached = key ? cache.get(key) : undefined
  if (!cached) return null
  const { billing: _billing, ...rest } = cached
  return {
    ...rest,
    result: { ...asRecord(rest.result), reused: true, followUpHint: REUSED_HINT },
  }
}

export function rememberSlidesCreate(
  cache: Map<string, ToolExecutionResult>,
  params: Record<string, unknown>,
  result: ToolExecutionResult
): void {
  const key = reuseKey(params)
  if (key && result.success) cache.set(key, result)
}

/**
 * System note after a deck is created: system messages survive history trimming, tool
 * results do not. Emits once per presentation.
 */
export function createSlidesDeckCreatedNotifier(): {
  record: (toolName: string, success: boolean, result: unknown) => string | null
} {
  const announced = new Set<string>()
  return {
    record(toolName, success, result) {
      if (!success || toolName !== 'invoke_integration_tool') return null
      if (asRecord(result).toolId !== SLIDES_CREATE_TOOL_ID) return null
      const ref = extractGoogleSlidesPresentationRef([{ name: toolName, success, result }])
      if (!ref?.presentationId || announced.has(ref.presentationId)) return null
      announced.add(ref.presentationId)
      return (
        `[System] Presentation created this turn: ${ref.title ? `"${ref.title}" ` : ''}${ref.url} ` +
        `(presentationId ${ref.presentationId}). Use this id for every google_slides_batch_update ` +
        'and google_slides_write. Do not call google_slides_create again: a second create leaves ' +
        'an empty duplicate deck.'
      )
    },
  }
}
