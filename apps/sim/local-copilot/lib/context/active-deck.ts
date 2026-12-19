/**
 * The Google Slides deck this chat last created or worked on, kept in chat config so a
 * follow-up ("add pages 28-30 to the deck") edits it instead of building a second one.
 * Tool results from earlier turns are trimmed from history, so the id cannot rely on it.
 */

import { mergeCopilotChatConfig } from '@/local-copilot/lib/context/chat-config'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'
import { extractGoogleSlidesPresentationRef } from '@/local-copilot/lib/writes/large-source-job'

export interface ActiveDeck {
  presentationId: string
  url: string
  title?: string
  lastTouchedAt: string
}

interface DeckToolRecord {
  name: string
  success: boolean
  result?: unknown
}

const PRESENTATION_URL_IN_TEXT = /docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/g
const PRESENTATION_URL_IN_MESSAGE = /docs\.google\.com\/presentation\/d\//i

const DECK_NOUN = String.raw`(?:deck|presentation|slides?|slide\s*deck|google\s*slides?)`
const CHANGE_VERB =
  '(?:add|append|extend|expand|include|insert|remove|delete|drop|shorten|trim|cut|condense|reorder|rename|change|update|fix|edit|rewrite|revise|tweak|adjust|improve|enrich)'

const EXTEND_DECK_SIGNAL = new RegExp(
  `\\b${CHANGE_VERB}\\b[\\s\\S]{0,120}\\b${DECK_NOUN}\\b|\\b${DECK_NOUN}\\b[\\s\\S]{0,60}\\b${CHANGE_VERB}\\b`,
  'i'
)
const NEW_DECK_SIGNAL = new RegExp(
  `\\b(?:new|another|second|separate|fresh|different|brand[- ]new)\\s+${DECK_NOUN}\\b|\\bfrom scratch\\b|\\bstart over\\b`,
  'i'
)

/** Parses the `activeDeck` chat-config value; null when absent or malformed. */
export function parseActiveDeck(value: unknown): ActiveDeck | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const presentationId =
    typeof record.presentationId === 'string' ? record.presentationId.trim() : ''
  const url = typeof record.url === 'string' ? record.url.trim() : ''
  if (!presentationId || !url) return null
  const title = typeof record.title === 'string' && record.title.trim() ? record.title.trim() : ''
  const lastTouchedAt =
    typeof record.lastTouchedAt === 'string' && record.lastTouchedAt.trim()
      ? record.lastTouchedAt.trim()
      : new Date().toISOString()
  return { presentationId, url, ...(title ? { title } : {}), lastTouchedAt }
}

function presentationFromWorkflowResult(
  result: unknown
): { presentationId: string; url: string } | null {
  let text = ''
  try {
    text = JSON.stringify(result) ?? ''
  } catch {
    return null
  }
  let lastId = ''
  for (const match of text.matchAll(PRESENTATION_URL_IN_TEXT)) {
    lastId = match[1] ?? lastId
  }
  if (!lastId) return null
  return { presentationId: lastId, url: `https://docs.google.com/presentation/d/${lastId}/edit` }
}

/**
 * The deck this turn created or touched (Slides tool results, or a workflow that returned a
 * presentation URL); the latest one wins. Returns `previous` when the turn touched no deck.
 */
export function extractActiveDeckFromTurn(params: {
  previous: ActiveDeck | null
  toolRecords: ReadonlyArray<DeckToolRecord>
  now?: string
}): ActiveDeck | null {
  let found: { presentationId: string; url: string; title?: string } | null = null
  for (const record of params.toolRecords) {
    if (!record.success) continue
    if (record.name === 'run_workflow' || record.name === 'query_logs') {
      found = presentationFromWorkflowResult(record.result) ?? found
      continue
    }
    const ref = extractGoogleSlidesPresentationRef([record])
    if (ref?.presentationId) {
      found = {
        presentationId: ref.presentationId,
        url: ref.url,
        ...(ref.title ? { title: ref.title } : {}),
      }
    }
  }
  if (!found) return params.previous

  const sameDeck = params.previous?.presentationId === found.presentationId
  const title = found.title ?? (sameDeck ? params.previous?.title : undefined)
  return {
    presentationId: found.presentationId,
    url: found.url,
    ...(title ? { title } : {}),
    lastTouchedAt: params.now ?? new Date().toISOString(),
  }
}

/**
 * True when a follow-up changes the existing deck (add / shorten / rewrite slides) rather than
 * asking for a new one. A message that links its own presentation is left to normal routing.
 */
export function looksLikeExtendActiveDeckIntent(message: string): boolean {
  const text = message.trim()
  if (!text || PRESENTATION_URL_IN_MESSAGE.test(text) || NEW_DECK_SIGNAL.test(text)) return false
  return EXTEND_DECK_SIGNAL.test(text)
}

const CREATE_VERB =
  '(?:build|create|make|generate|produce|draft|finish|complete|continue|fill|write|prepare)'
const EXISTING_DECK_REFERENCE = new RegExp(
  [
    String.raw`\b(?:remaining|leftover|missing|other|more|additional|next)\s+(?:\d+\s+)?(?:slides?|pages?)\b`,
    String.raw`\brest\s+of\s+(?:the\s+)?(?:slides?|pages?|deck|presentation)\b`,
    String.raw`\b\d+\s+(?:more|additional|extra)\s+slides?\b`,
    String.raw`\b(?:slides?|pages?)\s*#?\d+(?:\s*(?:-|–|—|to|through|and)\s*\d+)?\b`,
    String.raw`\b(?:same|current|existing|this|that)\s+(?:deck|presentation|slides?)\b`,
  ].join('|'),
  'i'
)
const CREATE_VERB_SIGNAL = new RegExp(`\\b${CREATE_VERB}\\b`, 'i')
const SOURCE_MATERIAL_SIGNAL =
  /\b(?:pdf|docx?|document|upload(?:ed)?|attach(?:ed|ment)?|files?|brief|source|spreadsheet|template)\b/i

/**
 * True when a "build / create" message continues the deck this chat already has
 * ("build the remaining slides 5 to 10") rather than asking for a new one. Anything that names
 * a new deck, a source document, a template or its own presentation link is left to normal
 * routing, as is a turn with a file attached.
 */
export function looksLikeContinueActiveDeckIntent(
  message: string,
  options: { hasCurrentUploads: boolean }
): boolean {
  const text = message.trim()
  if (!text || options.hasCurrentUploads) return false
  if (PRESENTATION_URL_IN_MESSAGE.test(text) || NEW_DECK_SIGNAL.test(text)) return false
  if (SOURCE_MATERIAL_SIGNAL.test(text)) return false
  return CREATE_VERB_SIGNAL.test(text) && EXISTING_DECK_REFERENCE.test(text)
}

export function formatActiveDeckSystemMessage(deck: ActiveDeck): ChatMessage {
  const label = deck.title ? `"${deck.title}" ` : ''
  return {
    role: 'system',
    content:
      `[System] Active deck for this chat: ${label}${deck.url} (presentationId ${deck.presentationId}). ` +
      'This id comes from the system, not memory; trust it. When the user asks to add to, shorten, ' +
      'or change "the deck", edit THIS presentation with the google_slides tools: read its structure, ' +
      "add slides using the deck's own layouts, then write them. Do not run a deck-generator " +
      'workflow or create a second presentation unless the user explicitly asks for a new deck.',
  }
}

export async function persistActiveDeck(
  chatId: string,
  userId: string,
  deck: ActiveDeck
): Promise<void> {
  await mergeCopilotChatConfig(chatId, userId, { activeDeck: deck })
}
