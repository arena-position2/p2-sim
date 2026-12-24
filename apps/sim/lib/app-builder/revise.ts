/** One chat turn that restyles, edits, or replaces an already generated spec. */

export const HISTORY_CAP = 8
export const BUILDER_SESSION_KEY = 'aurora-poc-builder'

const THEME_SLOTS = [
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
  'c6',
  'c7',
  'c8',
  'c9',
  'c10',
  'c11',
  'c12',
] as const

export type ThemeSlot = (typeof THEME_SLOTS)[number]
export type ThemeOverride = Partial<Record<ThemeSlot, string>>

export type ChatTurn = {
  role: 'user' | 'assistant'
  content: string
}

export const REVISION_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const

export type RevisionImageType = (typeof REVISION_IMAGE_TYPES)[number]

export type RevisionAttachment = {
  name: string
  type: string
  size?: number
  url?: string
  key?: string
  text?: string
  image?: { mediaType: RevisionImageType; data: string }
}

export type RevisionRequest = {
  message: string
  history: ChatTurn[]
  theme: ThemeOverride
  previousSpec: unknown
  attachments?: RevisionAttachment[]
}

export type BuilderSession = {
  messages: ChatTurn[]
  spec: Record<string, unknown>
  theme: ThemeOverride
  prompt: string
  prdText: string
  /** Live state store snapshot, so list data and chat history survive a reload. */
  state: Record<string, unknown>
}

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const MESSAGE_CAP = 2_000
const ATTACHMENT_CAP = 4
const ATTACHMENT_TEXT_CAP = 12_000
const ATTACHMENT_IMAGE_CAP = 2_000_000
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/
const IMAGE_TYPES = new Set<string>(REVISION_IMAGE_TYPES)

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** Keeps only #rgb and #rrggbb values on the twelve Aurora slots. */
export function readThemeOverride(value: unknown): ThemeOverride {
  if (!isRecord(value)) return {}
  const theme: ThemeOverride = {}
  for (const slot of THEME_SLOTS) {
    const color = value[slot]
    if (typeof color === 'string' && HEX.test(color.trim())) theme[slot] = color.trim()
  }
  return theme
}

/** CSS variables for the preview root. The primary gradient follows c1 and c2. */
export function themeVars(theme: ThemeOverride): Record<string, string> {
  if (Object.keys(theme).length === 0) return {}
  const style: Record<string, string> = {
    '--aurora-grad-primary': 'linear-gradient(135deg, var(--aurora-c1), var(--aurora-c2))',
  }
  for (const [slot, color] of Object.entries(theme)) style[`--aurora-${slot}`] = color
  return style
}

function readTurn(value: unknown): ChatTurn | null {
  if (!isRecord(value)) return null
  const content =
    typeof value.content === 'string' ? value.content.trim().slice(0, MESSAGE_CAP) : ''
  if (!content) return null
  if (value.role !== 'user' && value.role !== 'assistant') return null
  return { role: value.role, content }
}

function isImageType(value: string): value is RevisionImageType {
  return IMAGE_TYPES.has(value)
}

function readAttachment(value: unknown): RevisionAttachment | null {
  if (!isRecord(value)) return null
  const name = typeof value.name === 'string' ? value.name.trim().slice(0, 200) : ''
  if (!name) return null
  const type = typeof value.type === 'string' ? value.type.trim().slice(0, 120) : ''
  const attachment: RevisionAttachment = { name, type }
  if (typeof value.size === 'number' && Number.isFinite(value.size) && value.size >= 0) {
    attachment.size = Math.trunc(value.size)
  }
  if (typeof value.url === 'string' && value.url.trim())
    attachment.url = value.url.trim().slice(0, 500)
  if (typeof value.key === 'string' && value.key.trim())
    attachment.key = value.key.trim().slice(0, 300)
  if (typeof value.text === 'string' && value.text.trim()) {
    attachment.text = value.text.trim().slice(0, ATTACHMENT_TEXT_CAP)
  }
  if (isRecord(value.image) && typeof value.image.data === 'string') {
    const mediaType = typeof value.image.mediaType === 'string' ? value.image.mediaType.trim() : ''
    const data = value.image.data.replace(/\s/g, '')
    if (
      isImageType(mediaType) &&
      data.length > 0 &&
      data.length <= ATTACHMENT_IMAGE_CAP &&
      BASE64.test(data)
    ) {
      attachment.image = { mediaType, data }
    }
  }
  return attachment
}

function readRevisionAttachments(value: unknown): RevisionAttachment[] {
  if (!Array.isArray(value)) return []
  return value
    .flatMap((item) => {
      const parsed = readAttachment(item)
      return parsed ? [parsed] : []
    })
    .slice(0, ATTACHMENT_CAP)
}

/** Reads a revision body. Returns null when the current spec is missing, or when there is neither a message nor an attachment. */
export function readRevisionRequest(value: unknown): RevisionRequest | null {
  if (!isRecord(value)) return null
  const attachments = readRevisionAttachments(value.attachments)
  const message =
    typeof value.message === 'string' ? value.message.trim().slice(0, MESSAGE_CAP) : ''
  if ((!message && attachments.length === 0) || !isRecord(value.previousSpec)) return null
  const history = Array.isArray(value.history)
    ? value.history.flatMap((turn) => {
        const parsed = readTurn(turn)
        return parsed ? [parsed] : []
      })
    : []
  return {
    message: message || 'See the attached files.',
    history: history.slice(-HISTORY_CAP),
    theme: readThemeOverride(value.theme),
    previousSpec: value.previousSpec,
    attachments,
  }
}

/**
 * The first lines of a revision stream. A spec patch has op and path, so reply and theme
 * lines never enter the spec compiler.
 */
export function readRevisionLine(
  line: string
):
  | { kind: 'reply'; text: string }
  | { kind: 'theme'; theme: ThemeOverride }
  | { kind: 'mode'; talk: boolean }
  | null {
  const trimmed = line.trim()
  if (!trimmed.startsWith('{')) return null
  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (!isRecord(parsed) || parsed.op !== undefined || parsed.path !== undefined) return null
    if (typeof parsed.reply === 'string') return { kind: 'reply', text: parsed.reply.trim() }
    if (parsed.mode === 'talk') return { kind: 'mode', talk: true }
    if (isRecord(parsed.theme)) return { kind: 'theme', theme: readThemeOverride(parsed.theme) }
    return null
  } catch {
    return null
  }
}

function attachmentSection(attachments: RevisionAttachment[]): string {
  if (attachments.length === 0) return ''
  const lines = attachments.map((attachment) => {
    const parts = [`- ${attachment.name}`]
    if (attachment.type) parts.push(`(${attachment.type})`)
    if (attachment.url) parts.push(`url ${attachment.url}`)
    if (attachment.image) parts.push('image follows this message')
    return parts.join(' ')
  })
  const excerpts = attachments.flatMap((attachment) =>
    attachment.text ? [`${attachment.name}:\n${attachment.text}`] : []
  )
  return ['Attached files:', ...lines, ...excerpts].join('\n')
}

/** Tells the model how to answer a revision turn. A repair of that turn emits spec lines only. */
export function revisionSection(revision: RevisionRequest, repairing = false): string {
  const history = revision.history.map((turn) => `${turn.role}: ${turn.content}`).join('\n')
  const outcome = repairing
    ? [
        'The revision below failed validation. Emit only JSONL for the complete corrected spec.',
        "Do not emit a reply line or a theme line. Keep the user's requested change and fix only the listed problems.",
      ]
    : [
        'Revise the generated app. Read the current spec, the chat, and any attached files, then choose one outcome:',
        '- Talk only: the user asked a question, shared a file, or did not ask to change the UI. Emit the reply line, then {"mode":"talk"}, then stop. Do not emit a theme line or a spec.',
        '- Color only: change palette slots and leave every component as it is. Emit the reply line and a theme line, then stop.',
        '- Surgical edit: change only the named parts. The user may add, remove, or swap any catalog atom, including one the original recipe omitted. Keep the rest. Emit the reply line, an optional theme line, then the complete spec.',
        '- Full rebuild: the user asked to change the UI completely, redesign the page, or replace its components. Emit the reply line, an optional theme line, then a complete new spec. The new tree may drop, add, or swap any catalog atom. Keep the same endpoints and the Aurora rules.',
        'The latest user request wins over the original recipe and over layout bans such as chat step lists, drawers, or the tabbed shell. Do not refuse a catalog atom because the first screen omitted it. Bind only real contract paths. An attached image or file is context unless the user asks to put it in the UI. Earlier attachments in this chat stay available by name and URL.',
        'Output, with no prose and no code fence: the first line is {"reply":"<one short sentence>"}. For talk only, the next line is {"mode":"talk"}. An optional theme line is {"theme":{"c1":"#rrggbb"}} using only c1 through c12 as #rgb or #rrggbb. Then, unless the request is talk only or color only, emit the complete spec as JSONL.',
      ]
  const attachments = attachmentSection(revision.attachments ?? [])
  return [
    ...outcome,
    'Palette slots: c1 violet #5c75f6, c2 sky #60a5fa, c3 teal #2dd4bf, c4 rose #fb7185, c5 indigo #818cf8, c6 cyan #22d3ee, c7 emerald #34d399, c8 amber #fbbf24, c9 orange #fb923c, c10 fuchsia #e879f9, c11 lime #a3e635, c12 plum #d8b4fe.',
    'Current theme (empty means the default Aurora palette):',
    JSON.stringify(revision.theme),
    'Current spec:',
    JSON.stringify(revision.previousSpec),
    history ? `Chat so far:\n${history}` : 'Chat so far: (none)',
    attachments,
    `Latest request:\n${revision.message}`,
  ]
    .filter((part) => part.length > 0)
    .join('\n\n')
}

/** This turn may start with a reply line and a theme line before the JSONL spec. */
export const REVISION_OUTPUT_RULE =
  'Revision output: ignore the rule that says to output only JSONL. The first line must be {"reply":"<one short sentence>"}. If the user asked a question or did not ask to change the UI, the next line is {"mode":"talk"} and the turn stops with no theme and no spec. An optional theme line is {"theme":{"c1":"#rrggbb"}} with only c1-c12 as hex. If the user only changes colors, stop after the theme line and do not emit a spec. If the user changes any component, copy, layout, or the whole UI, the remaining lines are the complete spec as JSONL. A revision may drop, add, or swap any catalog atom the user named. The latest user request wins over earlier layout bans.'

export const REVISION_LAYOUT_RULE =
  'Revision override: the latest user request wins over layout bans in the rules above. The user may add a step list, a drawer, a new tab, a running indicator, or any catalog atom, and may remove any of those. Keep listed endpoints and binding-contract paths. Do not invent endpoints or /data paths.'

function readMessages(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((turn) => {
    const parsed = readTurn(turn)
    return parsed ? [parsed] : []
  })
}

/** Restores a saved builder session. Returns null when the stored spec is missing. */
export function readStoredSession(raw: string | null): BuilderSession | null {
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (
      !isRecord(parsed) ||
      !isRecord(parsed.spec) ||
      typeof parsed.spec.root !== 'string' ||
      !parsed.spec.root
    )
      return null
    return {
      messages: readMessages(parsed.messages),
      spec: parsed.spec,
      theme: readThemeOverride(parsed.theme),
      prompt: typeof parsed.prompt === 'string' ? parsed.prompt : '',
      prdText: typeof parsed.prdText === 'string' ? parsed.prdText : '',
      state: isRecord(parsed.state) ? parsed.state : {},
    }
  } catch {
    return null
  }
}
