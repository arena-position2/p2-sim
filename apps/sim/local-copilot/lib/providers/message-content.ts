import type { ChatMessageContentPart } from '@/local-copilot/lib/providers/types'

/**
 * Returns the text portions of a chat message for token estimation and logging.
 */
export function getMessageContentText(content: string | ChatMessageContentPart[]): string {
  if (typeof content === 'string') return content
  return content
    .filter(
      (part): part is Extract<ChatMessageContentPart, { type: 'text' }> => part.type === 'text'
    )
    .map((part) => part.text)
    .join('\n')
}

/** Image part of a chat message, as produced by vision reads. */
export type ChatImagePart = Extract<ChatMessageContentPart, { type: 'image' }>

/**
 * Builds the model-facing content of a tool result. Images ride along only in memory for the
 * current run: callers persist and stream the text result, never these parts.
 */
export function buildToolMessageContent(
  text: string,
  images: readonly ChatImagePart[] | undefined
): string | ChatMessageContentPart[] {
  if (!images?.length) return text
  return [{ type: 'text', text }, ...images]
}

/**
 * Collapses a single text part back to a plain string for providers that only accept text.
 */
export function toPlainMessageContent(
  content: string | ChatMessageContentPart[]
): string | ChatMessageContentPart[] {
  if (typeof content === 'string') return content
  if (content.length === 1 && content[0]?.type === 'text') return content[0].text
  return content
}
