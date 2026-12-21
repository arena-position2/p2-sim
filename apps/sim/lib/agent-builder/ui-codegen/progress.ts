import { asRecord } from '@/lib/app-builder/curl'

const MAX_TEXT_CHARS = 160

function clip(text: string): string {
  const line = text.trim().split('\n')[0] ?? ''
  return line.length > MAX_TEXT_CHARS ? `${line.slice(0, MAX_TEXT_CHARS - 1)}…` : line
}

function relativePath(value: unknown): string {
  if (typeof value !== 'string') return 'a file'
  return value.replace(/^\/home\/user\/app\//, '')
}

function describeToolUse(name: string, input: Record<string, unknown>): string | null {
  switch (name) {
    case 'Write':
      return `Writing ${relativePath(input.file_path)}`
    case 'Edit':
    case 'MultiEdit':
      return `Editing ${relativePath(input.file_path)}`
    case 'Read':
      return `Reading ${relativePath(input.file_path)}`
    case 'Bash':
      return typeof input.command === 'string'
        ? `Running ${clip(input.command)}`
        : 'Running a command'
    case 'Glob':
    case 'Grep':
    case 'LS':
      return 'Searching the project'
    case 'TodoWrite':
      return 'Planning the build'
    default:
      return null
  }
}

/**
 * Turns one line of `claude --output-format stream-json` into short progress lines for the UI; empty when
 * the line carries nothing worth showing.
 */
export function summarizeClaudeEvent(line: string): string[] {
  let event: Record<string, unknown>
  try {
    event = asRecord(JSON.parse(line))
  } catch {
    return []
  }
  if (event.type !== 'assistant') return []
  const content = asRecord(event.message).content
  if (!Array.isArray(content)) return []
  const lines: string[] = []
  for (const part of content.map(asRecord)) {
    if (part.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
      lines.push(clip(part.text))
    } else if (part.type === 'tool_use' && typeof part.name === 'string') {
      const summary = describeToolUse(part.name, asRecord(part.input))
      if (summary) lines.push(summary)
    }
  }
  return lines
}

/** The final `result` event, when this line is one. */
export function readClaudeResult(line: string): { isError: boolean; text: string } | null {
  try {
    const event = asRecord(JSON.parse(line))
    if (event.type !== 'result') return null
    return {
      isError: event.is_error === true,
      text: typeof event.result === 'string' ? event.result : '',
    }
  } catch {
    return null
  }
}
