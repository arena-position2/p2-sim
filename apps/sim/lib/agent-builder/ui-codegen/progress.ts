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

function geminiToolName(event: Record<string, unknown>): string {
  if (typeof event.name === 'string') return event.name
  if (typeof event.tool_name === 'string') return event.tool_name
  const tool = asRecord(event.tool)
  return typeof tool.name === 'string' ? tool.name : ''
}

function geminiToolInput(event: Record<string, unknown>): Record<string, unknown> {
  if (event.input && typeof event.input === 'object') return asRecord(event.input)
  if (event.args && typeof event.args === 'object') return asRecord(event.args)
  const tool = asRecord(event.tool)
  if (tool.input && typeof tool.input === 'object') return asRecord(tool.input)
  if (tool.args && typeof tool.args === 'object') return asRecord(tool.args)
  return {}
}

function describeGeminiTool(name: string, input: Record<string, unknown>): string | null {
  const path = input.file_path ?? input.path ?? input.filePath
  switch (name) {
    case 'write_file':
    case 'WriteFile':
    case 'Write':
      return `Writing ${relativePath(path)}`
    case 'replace':
    case 'edit':
    case 'Edit':
      return `Editing ${relativePath(path)}`
    case 'read_file':
    case 'ReadFile':
    case 'Read':
      return `Reading ${relativePath(path)}`
    case 'run_shell_command':
    case 'Shell':
    case 'Bash':
      return typeof input.command === 'string'
        ? `Running ${clip(input.command)}`
        : 'Running a command'
    case 'glob':
    case 'grep_search':
    case 'search_file_content':
    case 'list_directory':
    case 'Glob':
    case 'Grep':
    case 'LS':
      return 'Searching the project'
    default:
      return name ? `Running ${name}` : null
  }
}

/**
 * Turns one line of `gemini --output-format stream-json` into short progress lines for the UI; empty when
 * the line carries nothing worth showing.
 */
export function summarizeGeminiEvent(line: string): string[] {
  let event: Record<string, unknown>
  try {
    event = asRecord(JSON.parse(line))
  } catch {
    return []
  }
  if (event.type === 'message') {
    const role = typeof event.role === 'string' ? event.role : ''
    const text =
      typeof event.content === 'string'
        ? event.content
        : typeof event.text === 'string'
          ? event.text
          : ''
    if ((role === 'assistant' || role === 'model' || !role) && text.trim()) return [clip(text)]
    return []
  }
  if (event.type === 'tool_use') {
    const summary = describeGeminiTool(geminiToolName(event), geminiToolInput(event))
    return summary ? [summary] : []
  }
  if (event.type === 'error') {
    const text =
      typeof event.message === 'string'
        ? event.message
        : typeof event.error === 'string'
          ? event.error
          : ''
    return text.trim() ? [clip(text)] : []
  }
  return []
}

/** The final Gemini `result` event, when this line is one. */
export function readGeminiResult(line: string): { isError: boolean; text: string } | null {
  try {
    const event = asRecord(JSON.parse(line))
    if (event.type !== 'result') return null
    const status = typeof event.status === 'string' ? event.status : ''
    const error = asRecord(event.error)
    const text =
      typeof event.response === 'string'
        ? event.response
        : typeof error.message === 'string'
          ? error.message
          : typeof event.error === 'string'
            ? event.error
            : ''
    return {
      isError: status === 'error' || event.error != null,
      text,
    }
  } catch {
    return null
  }
}
