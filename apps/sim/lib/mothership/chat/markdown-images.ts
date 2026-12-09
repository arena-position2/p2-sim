import type { Nodes } from 'mdast'
import remarkParse from 'remark-parse'
import { unified } from 'unified'

const parser = unified().use(remarkParse)

/**
 * CommonMark ends an unquoted destination at the first space, so
 * `![alt](files/Agent Outputs/cat.png)` publishes `files/Agent`.
 */
function destinationNeedsAngleBrackets(path: string): boolean {
  if (/[\s\u0000-\u001f\u007f<>\\]/.test(path)) return true
  let depth = 0
  for (const char of path) {
    if (char === '(') depth += 1
    else if (char === ')') {
      depth -= 1
      if (depth < 0) return true
    }
  }
  return depth !== 0
}

function markdownImageDestination(path: string): string {
  if (!destinationNeedsAngleBrackets(path)) return path
  return `<${path.replace(/[<>]/g, (char) => `\\${char}`)}>`
}

/** Image markdown whose destination survives CommonMark, including paths with spaces. */
export function markdownImage(alt: string, path: string): string {
  const safeAlt = alt.replace(/[[\]\r\n]/g, '')
  return `![${safeAlt}](${markdownImageDestination(path)})`
}

function isRepairableImagePath(path: string): boolean {
  return (
    path.startsWith('files/') ||
    path.startsWith('uploads/') ||
    path.startsWith('/tmp/') ||
    path.startsWith('/home/user/')
  )
}

function repairDestination(dest: string): string {
  const trimmed = dest.trim()
  if (trimmed.startsWith('<') && trimmed.endsWith('>')) return dest
  const titled = trimmed.match(/^(.*?)(\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))\s*$/)
  const path = (titled ? titled[1] : trimmed).trim()
  const title = titled ? titled[2] : ''
  if (!destinationNeedsAngleBrackets(path) || !isRepairableImagePath(path)) return dest
  return `${markdownImageDestination(path)}${title}`
}

function lineStart(content: string, index: number): boolean {
  return index === 0 || content[index - 1] === '\n'
}

/** End index (exclusive) of a fenced block opened at `index`, or null when this is not a fence. */
function readFence(content: string, index: number): number | null {
  if (!lineStart(content, index)) return null
  let cursor = index
  let indent = 0
  while (indent < 4 && content[cursor] === ' ') {
    indent += 1
    cursor += 1
  }
  const marker = content[cursor]
  if (marker !== '`' && marker !== '~') return null
  let length = 0
  while (content[cursor + length] === marker) length += 1
  if (length < 3) return null
  const lineBreak = content.indexOf('\n', cursor)
  const info = content.slice(cursor + length, lineBreak === -1 ? content.length : lineBreak)
  if (marker === '`' && info.includes('`')) return null
  if (lineBreak === -1) return content.length
  let line = lineBreak + 1
  while (line < content.length) {
    let closeAt = line
    let closeIndent = 0
    while (closeIndent < 4 && content[closeAt] === ' ') {
      closeIndent += 1
      closeAt += 1
    }
    let closeLength = 0
    while (content[closeAt + closeLength] === marker) closeLength += 1
    const after = closeAt + closeLength
    const nextBreak = content.indexOf('\n', after)
    const rest = content.slice(after, nextBreak === -1 ? content.length : nextBreak)
    if (closeLength >= length && /^[ \t]*$/.test(rest)) {
      return nextBreak === -1 ? content.length : nextBreak + 1
    }
    if (nextBreak === -1) return content.length
    line = nextBreak + 1
  }
  return content.length
}

function readInlineCode(content: string, index: number): number | null {
  if (content[index] !== '`') return null
  let length = 0
  while (content[index + length] === '`') length += 1
  const closer = '`'.repeat(length)
  const close = content.indexOf(closer, index + length)
  if (close === -1) return null
  return close + length
}

function tryRepairImage(content: string, index: number): { text: string; next: number } | null {
  if (index > 0 && content[index - 1] === '\\') return null
  if (!content.startsWith('![', index)) return null
  const altEnd = content.indexOf(']', index + 2)
  if (altEnd === -1 || content[altEnd + 1] !== '(') return null
  if (content[altEnd + 2] === '<') return null
  const destEnd = content.indexOf(')', altEnd + 2)
  if (destEnd === -1) return null
  const dest = content.slice(altEnd + 2, destEnd)
  if (dest.includes('\n')) return null
  const repaired = repairDestination(dest)
  if (repaired === dest) return null
  return {
    text: `![${content.slice(index + 2, altEnd)}](${repaired})`,
    next: destEnd + 1,
  }
}

/**
 * Wraps spaced workspace image paths in `<>` so the chat snapshotter sees the
 * whole file. Code spans and fences stay literal.
 */
export function repairMarkdownImageDestinations(content: string): string {
  let result = ''
  let index = 0
  while (index < content.length) {
    const fenceEnd = readFence(content, index)
    if (fenceEnd !== null) {
      result += content.slice(index, fenceEnd)
      index = fenceEnd
      continue
    }
    const codeEnd = readInlineCode(content, index)
    if (codeEnd !== null) {
      result += content.slice(index, codeEnd)
      index = codeEnd
      continue
    }
    const repaired = tryRepairImage(content, index)
    if (repaired) {
      result += repaired.text
      index = repaired.next
      continue
    }
    result += content[index]
    index += 1
  }
  return result
}

/** CommonMark owns image syntax, including code literals, escapes and reference definitions. */
export function collectMarkdownImageSources(content: string): string[] {
  const tree = parser.parse(content)
  const definitions = new Map<string, string>()
  const references: string[] = []
  const sources = new Set<string>()
  function visit(node: Nodes): void {
    if (node.type === 'definition' && !definitions.has(node.identifier)) {
      definitions.set(node.identifier, node.url)
    }
    if (node.type === 'image') sources.add(node.url)
    if (node.type === 'imageReference') references.push(node.identifier)
    if ('children' in node) node.children.forEach(visit)
  }
  visit(tree)
  for (const identifier of references) {
    const source = definitions.get(identifier)
    if (source !== undefined) sources.add(source)
  }
  return [...sources]
}
