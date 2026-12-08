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

export type RevisionRequest = {
  message: string
  history: ChatTurn[]
  theme: ThemeOverride
  previousSpec: unknown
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

/** Reads a revision body. Returns null when the message or the current spec is missing. */
export function readRevisionRequest(value: unknown): RevisionRequest | null {
  if (!isRecord(value)) return null
  const message =
    typeof value.message === 'string' ? value.message.trim().slice(0, MESSAGE_CAP) : ''
  if (!message || !isRecord(value.previousSpec)) return null
  const history = Array.isArray(value.history)
    ? value.history.flatMap((turn) => {
        const parsed = readTurn(turn)
        return parsed ? [parsed] : []
      })
    : []
  return {
    message,
    history: history.slice(-HISTORY_CAP),
    theme: readThemeOverride(value.theme),
    previousSpec: value.previousSpec,
  }
}

/**
 * The first lines of a revision stream. A spec patch has op and path, so reply and theme
 * lines never enter the spec compiler.
 */
export function readRevisionLine(
  line: string
): { kind: 'reply'; text: string } | { kind: 'theme'; theme: ThemeOverride } | null {
  const trimmed = line.trim()
  if (!trimmed.startsWith('{')) return null
  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (!isRecord(parsed) || parsed.op !== undefined || parsed.path !== undefined) return null
    if (typeof parsed.reply === 'string') return { kind: 'reply', text: parsed.reply.trim() }
    if (isRecord(parsed.theme)) return { kind: 'theme', theme: readThemeOverride(parsed.theme) }
    return null
  } catch {
    return null
  }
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
        'Revise the generated app. Read the current spec and the chat, then choose one outcome:',
        '- Color only: change palette slots and leave every component as it is. Emit the reply line and a theme line, then stop.',
        '- Surgical edit: change only the named parts (copy, one section, or one atom swapped for another catalog atom) and keep the rest. Emit the reply line, an optional theme line, then the complete spec.',
        '- Full rebuild: the user asked to change the UI completely, redesign the page, or replace its components. Emit the reply line, an optional theme line, then a complete new spec. The new tree may drop, add, or swap any catalog atom. Keep the same endpoints and the Aurora rules.',
        'Output, with no prose and no code fence: the first line is {"reply":"<one short sentence>"}. An optional second line is {"theme":{"c1":"#rrggbb"}} using only c1 through c12 as #rgb or #rrggbb. Then, unless the request is color only, emit the complete spec as JSONL.',
      ]
  return [
    ...outcome,
    'Palette slots: c1 violet #5c75f6, c2 sky #60a5fa, c3 teal #2dd4bf, c4 rose #fb7185, c5 indigo #818cf8, c6 cyan #22d3ee, c7 emerald #34d399, c8 amber #fbbf24, c9 orange #fb923c, c10 fuchsia #e879f9, c11 lime #a3e635, c12 plum #d8b4fe.',
    'Current theme (empty means the default Aurora palette):',
    JSON.stringify(revision.theme),
    'Current spec:',
    JSON.stringify(revision.previousSpec),
    history ? `Chat so far:\n${history}` : 'Chat so far: (none)',
    `Latest request:\n${revision.message}`,
  ].join('\n\n')
}

/** This turn may start with a reply line and a theme line before the JSONL spec. */
export const REVISION_OUTPUT_RULE =
  'Revision output: ignore the rule that says to output only JSONL. The first line must be {"reply":"<one short sentence of what changed>"}. An optional next line is {"theme":{"c1":"#rrggbb"}} with only c1-c12 as hex. If the user changes any component, copy, layout, or the whole UI, the remaining lines are the complete spec as JSONL. If the user only changes colors, stop after the theme line and do not emit a spec. A full redesign may drop, add, or swap any catalog atom.'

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
