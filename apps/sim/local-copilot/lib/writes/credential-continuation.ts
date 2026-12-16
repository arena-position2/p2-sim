/**
 * The credential card submits "Credential setup submitted — {...}" as a user
 * turn. That turn continues the previous ask; it is not a new ask, so job and
 * template routing must read the last real user message instead.
 */

import { getMessageContentText } from '@/local-copilot/lib/providers/message-content'
import type { ChatMessageContentPart } from '@/local-copilot/lib/providers/types'

const CREDENTIAL_SUBMISSION_PREFIX = 'Credential setup submitted — '
const CREDENTIAL_LEGACY_PREFIX = 'Credential setup complete'

interface HistoryMessage {
  role: string
  content: string | ChatMessageContentPart[]
}

function isCredentialSetupMessage(text: string): boolean {
  const trimmed = text.trim()
  return (
    trimmed.startsWith(CREDENTIAL_SUBMISSION_PREFIX) || trimmed.startsWith(CREDENTIAL_LEGACY_PREFIX)
  )
}

/**
 * True when the message reports at least one connected integration or saved
 * secret. A fully skipped submission is a real answer, not a continuation.
 */
export function isCredentialSetupContinuationMessage(text: string): boolean {
  const trimmed = text.trim()
  if (trimmed.startsWith(CREDENTIAL_LEGACY_PREFIX)) return true
  if (!trimmed.startsWith(CREDENTIAL_SUBMISSION_PREFIX)) return false

  try {
    const payload = JSON.parse(trimmed.slice(CREDENTIAL_SUBMISSION_PREFIX.length)) as {
      integrations?: Array<{ status?: string }>
      secrets?: Array<{ status?: string }>
    }
    const connected = (payload.integrations ?? []).some((item) => item.status === 'connected')
    const saved = (payload.secrets ?? []).some((item) => item.status === 'saved')
    return connected || saved
  } catch {
    return false
  }
}

/**
 * Text that should drive job / template routing for this turn. A credential
 * continuation resolves to the last real user message in history; anything
 * else (or no earlier ask) keeps the current text.
 */
export function resolveContinuationIntentText(
  currentText: string,
  history: ReadonlyArray<HistoryMessage>
): string {
  if (!isCredentialSetupContinuationMessage(currentText)) return currentText

  for (let index = history.length - 1; index >= 0; index -= 1) {
    const message = history[index]
    if (message.role !== 'user') continue
    const text = getMessageContentText(message.content).trim()
    if (!text || isCredentialSetupMessage(text)) continue
    return text
  }
  return currentText
}
