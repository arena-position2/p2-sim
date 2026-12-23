/**
 * A request that names an attachment ("using the uploaded pdf") while none is attached stops
 * and asks which file to use. Copilot never picks a workspace file on its own, and reuses an
 * upload from earlier in the chat only when the user explicitly points at it ("the last PDF
 * I uploaded").
 */

import { getMessageContentText } from '@/local-copilot/lib/providers/message-content'
import type { ChatMessageContentPart } from '@/local-copilot/lib/providers/types'

type AttachmentKind =
  | 'pdf'
  | 'image'
  | 'html'
  | 'word'
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'file'

type Recency = 'latest' | 'earlier' | null

interface AttachmentReference {
  kind: AttachmentKind
  recency: Recency
}

export interface AttachmentSource {
  name: string
  /** Path the model reads (`uploads/<name>` for chat uploads, `files/…` for workspace files). */
  path: string
  type?: string
}

export type AttachmentGate =
  | { kind: 'proceed' }
  | { kind: 'use_earlier'; source: AttachmentSource }
  | { kind: 'ask'; fileKind: AttachmentKind; candidates: AttachmentSource[] }

interface HistoryMessage {
  role: string
  content: string | ChatMessageContentPart[]
}

const MAX_CANDIDATES = 5

const KIND_NOUNS: ReadonlyArray<[AttachmentKind, string]> = [
  ['pdf', 'pdfs?'],
  ['image', 'images?|photos?|pictures?|pics?|screenshots?|screen\\s?shots?|pngs?|jpe?gs?|logos?'],
  ['html', 'html(?:\\s+(?:files?|pages?))?|web\\s?pages?'],
  ['word', 'word\\s+(?:docs?|documents?|files?)|docx?'],
  ['spreadsheet', 'spreadsheets?|excel(?:\\s+files?)?|xlsx?|csvs?'],
  ['presentation', 'pptx?|powerpoints?|presentations?|decks?'],
  ['document', 'documents?'],
  ['file', 'files?|attachments?|uploads?|briefs?|reports?'],
]

const NOUN = KIND_NOUNS.map(([, source]) => source).join('|')
const KIND_TESTS = KIND_NOUNS.map(
  ([kind, source]) => [kind, new RegExp(`^(?:${source})$`, 'i')] as const
)

const KIND_EXTENSIONS: Record<Exclude<AttachmentKind, 'file'>, readonly string[]> = {
  pdf: ['pdf'],
  image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'heic', 'tif', 'tiff'],
  html: ['html', 'htm'],
  word: ['doc', 'docx', 'rtf', 'odt'],
  document: ['pdf', 'doc', 'docx', 'rtf', 'odt', 'txt', 'md'],
  spreadsheet: ['csv', 'tsv', 'xls', 'xlsx', 'ods'],
  presentation: ['ppt', 'pptx', 'key', 'odp'],
}

const KIND_LABELS: Record<AttachmentKind, string> = {
  pdf: 'PDF',
  image: 'image',
  html: 'HTML file',
  word: 'Word document',
  document: 'document',
  spreadsheet: 'spreadsheet',
  presentation: 'presentation file',
  file: 'file',
}

const AUXILIARY = `(?:'ve\\s+|’ve\\s+|have\\s+|just\\s+|already\\s+)*`

/** Directly after a cue, this means the file is an output going somewhere, not an input. */
const OUTBOUND_DESTINATION =
  /^\s*(?:to|into|onto|in)\s+(?:the\s+|my\s+|our\s+)?(?:google\s+)?(?:drive|dropbox|onedrive|sharepoint|s3|box|slack)\b/i
/** "files we shared with Acme" is about a third party, not a file given to Copilot. */
const THIRD_PARTY_RECIPIENT = /^\s*(?:with|to)\s+(?!you\b|copilot\b|here\b)/i

const CUE_PATTERNS: ReadonlyArray<{ pattern: RegExp; exclude?: RegExp }> = [
  {
    pattern: new RegExp(
      `\\b(?:uploaded|attached|enclosed)\\s+(?:[\\w'’-]+\\s+){0,3}?(${NOUN})\\b`,
      'gi'
    ),
  },
  {
    pattern: new RegExp(
      `\\b(${NOUN})\\s+(?:that\\s+|which\\s+)?(?:(?:i|we)\\s*)?${AUXILIARY}(?:uploaded|attached)\\b`,
      'gi'
    ),
  },
  {
    pattern: new RegExp(
      `\\b(${NOUN})\\s+(?:that\\s+|which\\s+)?(?:i|we)\\s*${AUXILIARY}(?:shared|sent|added)\\b`,
      'gi'
    ),
    exclude: THIRD_PARTY_RECIPIENT,
  },
  {
    pattern: /\bthis\s+(pdfs?|images?|screenshots?|photos?|pictures?|attachments?)\b/gi,
  },
  { pattern: /\b(?:i|we)(?:'ve|’ve|\s+have|\s+just|\s+already)*\s+(?:uploaded|attached)\b/gi },
  { pattern: /\b(?:the|this|my|see|per)\s+(attach(?:ed|ments?))\b/gi },
]

const LATEST_RECENCY = new RegExp(
  `\\b(?:(?:last|latest|newest|most\\s+recent(?:ly)?)\\s+(?:uploaded\\s+|attached\\s+)?(?:${NOUN})\\b|(?:uploaded|attached|shared|sent)\\s+(?:it\\s+)?last\\b(?!\\s+time))`,
  'i'
)
const EARLIER_RECENCY = new RegExp(
  `\\b(?:(?:previous(?:ly)?|earlier|prior|same|older)\\s+(?:uploaded\\s+|attached\\s+)?(?:${NOUN})\\b|(?:uploaded|attached|shared|sent)\\s+(?:it\\s+|that\\s+)?(?:earlier|before|previously|already|last\\s+time|yesterday)\\b|(?:already|previously)\\s+(?:uploaded|attached|shared|sent)\\b)`,
  'i'
)

const NAMED_FILE =
  /\b[\w][\w .()'’-]*\.(?:pdf|png|jpe?g|gif|webp|svg|html?|docx?|rtf|odt|txt|md|csv|tsv|xlsx?|ods|pptx?|key|odp|json)\b/i
const URL = /\bhttps?:\/\/\S+/i

function kindOfNoun(noun: string | undefined): AttachmentKind {
  const normalized = noun?.trim().replace(/\s+/g, ' ') ?? ''
  return KIND_TESTS.find(([, test]) => test.test(normalized))?.[0] ?? 'file'
}

function detectAttachmentReference(text: string): AttachmentReference | null {
  for (const { pattern, exclude } of CUE_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const after = text.slice((match.index ?? 0) + match[0].length)
      if (OUTBOUND_DESTINATION.test(after) || exclude?.test(after)) continue
      const noun = match[1]
      const kind = noun && /^attach/i.test(noun) ? 'file' : kindOfNoun(noun)
      const recency: Recency = EARLIER_RECENCY.test(text)
        ? 'earlier'
        : LATEST_RECENCY.test(text)
          ? 'latest'
          : null
      return { kind, recency }
    }
  }
  return null
}

function fileMatchesKind(source: AttachmentSource, kind: AttachmentKind): boolean {
  if (kind === 'file') return true
  const extension = source.name.split('.').pop()?.toLowerCase() ?? ''
  if (KIND_EXTENSIONS[kind].includes(extension)) return true
  const type = source.type?.toLowerCase() ?? ''
  if (kind === 'image') return type.startsWith('image/')
  if (kind === 'pdf' || kind === 'document') return type === 'application/pdf'
  if (kind === 'html') return type === 'text/html'
  return false
}

const FILE_WORD =
  'pdfs?|files?|documents?|docs?|images?|screenshots?|photos?|pictures?|attachments?|uploads?|spreadsheets?|sheets?|csvs?|html(?:\\s+files?)?|decks?|presentations?'

const SOURCE_FILE_QUESTIONS: readonly RegExp[] = [
  new RegExp(
    `\\bwhich\\s+(?:${FILE_WORD})\\b[^.!?\\n]{0,120}?(?:\\?|\\bshould i use\\b|\\bdid you mean\\b|\\bdo you want me to use\\b)`,
    'i'
  ),
  new RegExp(
    `\\b(?:couldn['’]?t|can['’]?t|cannot|didn['’]?t|don['’]?t|unable to)\\s+(?:find|see|locate)\\b[^.!?\\n]{0,40}?\\b(?:attached|uploaded|${FILE_WORD})\\b`,
    'i'
  ),
  new RegExp(
    `\\b(?:please|can you|could you)\\s+(?:re-?)?(?:attach|upload)\\b[^.!?\\n]{0,40}?\\b(?:${FILE_WORD}|next message)\\b`,
    'i'
  ),
  new RegExp(
    `\\bno\\s+(?:${FILE_WORD})\\s+(?:was|were|is|has been)\\s+(?:attached|uploaded|included)\\b`,
    'i'
  ),
]

/** Copilot is asking which input file to use, or asking the user to attach it. */
export function isSourceFileQuestion(text: string): boolean {
  const normalized = text.replace(/\s+/g, ' ').trim()
  return SOURCE_FILE_QUESTIONS.some((pattern) => pattern.test(normalized))
}

/** A tagged context entry that hands Copilot a file (not an open-workflow or log pointer). */
export function isAttachedSourceContext(entry: {
  type: string
  content: string
  path?: string
}): boolean {
  if (/workflow/i.test(entry.type)) return false
  if (/^(?:uploaded_file|workspace_file|file|attachment|image|document)s?$/i.test(entry.type)) {
    return true
  }
  return /\.[a-z0-9]{2,5}$/i.test(entry.path?.trim() ?? '')
}

/**
 * Decides whether a request can start: the referenced file is attached or named, the user
 * explicitly pointed at an earlier upload, or the turn must stop and ask.
 * `chatUploads` is ordered oldest first.
 */
export function resolveAttachmentGate(input: {
  text: string
  hasAttachedSource: boolean
  chatUploads: readonly AttachmentSource[]
  workspaceFiles: readonly AttachmentSource[]
}): AttachmentGate {
  if (input.hasAttachedSource) return { kind: 'proceed' }
  if (URL.test(input.text) || NAMED_FILE.test(input.text)) return { kind: 'proceed' }
  const reference = detectAttachmentReference(input.text)
  if (!reference) return { kind: 'proceed' }

  const matchingUploads = input.chatUploads.filter((upload) =>
    fileMatchesKind(upload, reference.kind)
  )
  const newestUpload = matchingUploads[matchingUploads.length - 1]
  if (reference.recency === 'latest' && newestUpload) {
    return { kind: 'use_earlier', source: newestUpload }
  }
  if (reference.recency === 'earlier' && matchingUploads.length === 1) {
    return { kind: 'use_earlier', source: matchingUploads[0] }
  }

  const seen = new Set<string>()
  const candidates: AttachmentSource[] = []
  for (const source of [
    ...[...matchingUploads].reverse(),
    ...input.workspaceFiles.filter((file) => fileMatchesKind(file, reference.kind)),
  ]) {
    const key = source.name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    candidates.push(source)
    if (candidates.length === MAX_CANDIDATES) break
  }
  return { kind: 'ask', fileKind: reference.kind, candidates }
}

const ASK_NOTICE =
  /^I couldn['’]t find an attached .+ in your message, so I haven['’]t started yet\./

/** Fixed reply for a stopped turn; the follow-ups carry the clickable choices. */
export function buildAttachmentAskMessage(gate: Extract<AttachmentGate, { kind: 'ask' }>): string {
  const label = KIND_LABELS[gate.fileKind]
  const opener = `I couldn't find an attached ${label} in your message, so I haven't started yet.`
  if (gate.candidates.length === 0) {
    return `${opener}\n\nPlease attach the ${label} to your next message and I'll continue with your request.`
  }
  return [
    opener,
    '',
    'Which file should I use?',
    ...gate.candidates.map((candidate) => `- ${candidate.name}`),
    '',
    "Pick one below, or attach the file to your next message and I'll continue with your request.",
  ].join('\n')
}

export function buildAttachmentAskFollowUps(
  gate: Extract<AttachmentGate, { kind: 'ask' }>
): string[] {
  return gate.candidates.map((candidate) => `Use ${candidate.name}`)
}

/**
 * When the previous assistant reply was the attachment ask, the original request and the
 * file the user picked (a clicked candidate, or a file attached to this reply); null otherwise.
 */
export function resolveAttachmentChoice(input: {
  currentText: string
  history: ReadonlyArray<HistoryMessage>
  currentUploadPaths: readonly string[]
  sources: readonly AttachmentSource[]
}): { originalRequest: string; sourcePath: string } | null {
  let askIndex = -1
  for (let index = input.history.length - 1; index >= 0; index -= 1) {
    if (input.history[index].role !== 'assistant') continue
    if (ASK_NOTICE.test(getMessageContentText(input.history[index].content).trim())) {
      askIndex = index
    }
    break
  }
  if (askIndex < 0) return null

  let originalRequest = ''
  for (let index = askIndex - 1; index >= 0; index -= 1) {
    if (input.history[index].role !== 'user') continue
    originalRequest = getMessageContentText(input.history[index].content).trim()
    if (originalRequest) break
  }
  if (!originalRequest) return null

  const uploaded = input.currentUploadPaths[0]
  if (uploaded) return { originalRequest, sourcePath: uploaded }

  const reply = input.currentText.toLowerCase()
  const picked = input.sources
    .filter((source) => source.name && reply.includes(source.name.toLowerCase()))
    .sort((a, b) => b.name.length - a.name.length)[0]
  return picked ? { originalRequest, sourcePath: picked.path } : null
}

export function buildAttachmentSourceSystemMessage(input: {
  sourcePath: string
  reason: 'chosen' | 'earlier_upload'
}): string {
  const why =
    input.reason === 'chosen'
      ? 'The user chose this file as the source for their request'
      : 'The user explicitly referred to a file uploaded earlier in this chat'
  return (
    `[System] ${why}: ${input.sourcePath}. Use exactly this file (read("${input.sourcePath}") ` +
    'or mount it in function_execute). Do not pick or ask about any other file.'
  )
}
