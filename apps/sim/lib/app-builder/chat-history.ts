import { asRecord } from '@/lib/app-builder/curl'

const PREFIX = 'agent-builder-chat:'

type ChatHistory = {
  conversations: unknown[]
  messages: unknown[]
  activeConversation: string
}

function storageKey(agentId: string): string {
  return `${PREFIX}${agentId}`
}

function isHistory(value: unknown): value is ChatHistory {
  const record = asRecord(value)
  return (
    Array.isArray(record.conversations) &&
    Array.isArray(record.messages) &&
    typeof record.activeConversation === 'string'
  )
}

/** Reads the last saved chat threads for one agent. */
function readChatHistory(agentId: string): ChatHistory | null {
  if (!agentId || typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(storageKey(agentId))
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isHistory(parsed) ? parsed : null
  } catch {
    return null
  }
}

/** Writes chat threads for one agent. Draft text is left out. */
export function writeChatHistory(agentId: string, state: Record<string, unknown>): void {
  if (!agentId || typeof localStorage === 'undefined') return
  const ui = asRecord(state.ui)
  if (!Array.isArray(ui.conversations) || !Array.isArray(ui.messages)) return
  const history: ChatHistory = {
    conversations: ui.conversations,
    messages: ui.messages,
    activeConversation: typeof ui.activeConversation === 'string' ? ui.activeConversation : '',
  }
  try {
    localStorage.setItem(storageKey(agentId), JSON.stringify(history))
  } catch {}
}

/** Restores saved threads onto a json-render store after the spec state is seeded. */
export function restoreChatHistory(
  store: { update: (changes: Record<string, unknown>) => void },
  agentId: string
): void {
  const history = readChatHistory(agentId)
  if (!history) return
  store.update({
    '/ui/conversations': history.conversations,
    '/ui/messages': history.messages,
    '/ui/activeConversation': history.activeConversation,
  })
}
