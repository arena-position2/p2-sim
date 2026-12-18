/** Link types that address a Figma file: `figma.com/<type>/<fileKey>/<name>`. */
const FIGMA_LINK_TYPES = new Set(['file', 'design', 'proto', 'board'])

const INVALID_FIGMA_URL_MESSAGE =
  'Invalid Figma URL. Expected a link like https://www.figma.com/design/<fileKey>/<name>?node-id=1-23'

/** Largest layer outline placed in a tool's `content`, so a big file cannot flood a model's context. */
export const FIGMA_OUTLINE_MAX_CHARS = 100_000

const MAX_NAME_CHARS = 80
const MAX_TEXT_CHARS = 200
const MAX_COMPONENT_PROPS = 6

export interface ParsedFigmaUrl {
  fileKey: string
  /** Node the link points at, in API form (`1:23`). Absent when the link has no `node-id`. */
  nodeId?: string
}

export interface FigmaTargetParams {
  figmaUrl?: string
  fileKey?: string
  ids?: string[] | string
}

export interface FigmaTarget {
  fileKey: string
  /** Explicit node IDs when given, otherwise the node the link points at. */
  ids: string[]
  /** True when the file was identified from a link rather than a bare file key. */
  fromUrl: boolean
}

/** Links write node IDs as `1-23`; the API and its responses use `1:23`. */
function toApiNodeId(id: string): string {
  return id.trim().replace(/-/g, ':')
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Reads the file key and optional node ID from a Figma file, design, prototype, or board link.
 * Throws when the link does not address a Figma file.
 */
export function parseFigmaUrl(input: string): ParsedFigmaUrl {
  const raw = trimmed(input)
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    throw new Error(INVALID_FIGMA_URL_MESSAGE)
  }

  const host = url.hostname.toLowerCase()
  if (host !== 'figma.com' && !host.endsWith('.figma.com')) {
    throw new Error(INVALID_FIGMA_URL_MESSAGE)
  }

  const [linkType, key, marker, branchKey] = url.pathname.split('/').filter(Boolean)
  // A branch link carries its own key, and the API addresses the branch by that key.
  const fileKey = marker === 'branch' && branchKey ? branchKey : key
  if (!FIGMA_LINK_TYPES.has(linkType) || !fileKey || !/^[A-Za-z0-9_-]+$/.test(fileKey)) {
    throw new Error(INVALID_FIGMA_URL_MESSAGE)
  }

  const nodeId = trimmed(url.searchParams.get('node-id'))
  return nodeId ? { fileKey, nodeId: toApiNodeId(nodeId) } : { fileKey }
}

/** Accepts an array or a comma-separated string of node IDs, in link (`1-23`) or API (`1:23`) form. */
export function normalizeNodeIds(ids: unknown): string[] {
  const list = Array.isArray(ids) ? ids : typeof ids === 'string' ? ids.split(',') : []
  return list
    .map((id) => (typeof id === 'string' ? toApiNodeId(id) : ''))
    .filter((id) => id.length > 0)
}

/**
 * Resolves which file and nodes a tool call addresses. A Figma link identifies the file when one
 * is given, including a link pasted into the file key field. Explicit node IDs take precedence
 * over the node the link points at.
 */
export function resolveFigmaTarget(params: FigmaTargetParams): FigmaTarget {
  const figmaUrl = trimmed(params.figmaUrl)
  const fileKeyInput = trimmed(params.fileKey)
  // A file key never contains a slash or a dot, so either one means a link was pasted.
  const link = figmaUrl || (/[/.]/.test(fileKeyInput) ? fileKeyInput : '')
  const parsed = link ? parseFigmaUrl(link) : undefined

  const fileKey = parsed?.fileKey ?? fileKeyInput
  if (!fileKey) {
    throw new Error('A Figma URL or file key is required')
  }

  const explicitIds = normalizeNodeIds(params.ids)
  const ids = explicitIds.length > 0 ? explicitIds : parsed?.nodeId ? [parsed.nodeId] : []
  return { fileKey, ids, fromUrl: parsed !== undefined }
}

interface FigmaColor {
  r: number
  g: number
  b: number
  a?: number
}

interface FigmaPaint {
  type?: string
  visible?: boolean
  opacity?: number
  color?: FigmaColor
  gradientStops?: Array<{ color?: FigmaColor }>
}

/** The parts of a Figma node the layer outline reads. Every field is optional in API responses. */
export interface FigmaOutlineNode {
  id?: string
  name?: string
  type?: string
  visible?: boolean
  opacity?: number
  children?: FigmaOutlineNode[]
  absoluteBoundingBox?: { width?: number; height?: number } | null
  backgroundColor?: FigmaColor
  fills?: FigmaPaint[]
  strokes?: FigmaPaint[]
  strokeWeight?: number
  characters?: string
  style?: {
    fontFamily?: string
    fontSize?: number
    fontWeight?: number
    lineHeightPx?: number
    letterSpacing?: number
    textDecoration?: string
    textCase?: string
  }
  layoutMode?: string
  componentProperties?: Record<string, { value?: unknown }>
}

export interface FigmaOutline {
  text: string
  totalLayers: number
  shownLayers: number
}

interface OutlineLine {
  depth: number
  text: string
  /** Visible layers nested anywhere below this one. */
  nested: number
}

function clip(value: string, maxChars: number): string {
  const singleLine = value.replace(/\s+/g, ' ').trim()
  return singleLine.length > maxChars ? `${singleLine.slice(0, maxChars)}…` : singleLine
}

function formatNumber(value: number): string {
  return String(Math.round(value * 100) / 100)
}

function toHex(color: FigmaColor, opacity = 1): string {
  const channel = (value: number) =>
    Math.round(Math.min(1, Math.max(0, value)) * 255)
      .toString(16)
      .padStart(2, '0')
  const hex = `#${channel(color.r)}${channel(color.g)}${channel(color.b)}`.toUpperCase()
  const alpha = (color.a ?? 1) * opacity
  return alpha < 0.995 ? `${hex} ${Math.round(alpha * 100)}%` : hex
}

function describePaints(paints: FigmaPaint[] | undefined): string {
  if (!Array.isArray(paints)) return ''
  return paints
    .filter((paint) => paint && paint.visible !== false)
    .map((paint) => {
      if (paint.type === 'SOLID' && paint.color) return toHex(paint.color, paint.opacity)
      if (paint.type?.startsWith('GRADIENT')) {
        const stops = (paint.gradientStops ?? [])
          .map((stop) => (stop.color ? toHex(stop.color, paint.opacity) : ''))
          .filter(Boolean)
        return stops.length > 0 ? `gradient ${stops.join(' to ')}` : 'gradient'
      }
      return paint.type ? paint.type.toLowerCase() : ''
    })
    .filter(Boolean)
    .join(', ')
}

function describeNode(node: FigmaOutlineNode): string {
  const box = node.absoluteBoundingBox
  const size =
    typeof box?.width === 'number' && typeof box?.height === 'number'
      ? ` ${Math.round(box.width)}x${Math.round(box.height)}`
      : ''
  const parts = [
    `${node.type ?? 'NODE'} "${clip(node.name ?? '', MAX_NAME_CHARS)}" [${node.id ?? '?'}]${size}`,
  ]

  if (typeof node.characters === 'string' && node.characters.trim()) {
    parts.push(`text "${clip(node.characters, MAX_TEXT_CHARS)}"`)
  }

  const style = node.style
  if (node.type === 'TEXT' && style) {
    const font = [
      style.fontFamily,
      typeof style.fontSize === 'number' ? `${formatNumber(style.fontSize)}px` : '',
      typeof style.fontWeight === 'number' ? `weight ${style.fontWeight}` : '',
      typeof style.lineHeightPx === 'number'
        ? `line-height ${formatNumber(style.lineHeightPx)}px`
        : '',
      style.letterSpacing ? `letter-spacing ${formatNumber(style.letterSpacing)}px` : '',
      style.textDecoration && style.textDecoration !== 'NONE'
        ? style.textDecoration.toLowerCase()
        : '',
      style.textCase && style.textCase !== 'ORIGINAL' ? style.textCase.toLowerCase() : '',
    ].filter(Boolean)
    if (font.length > 0) parts.push(`font ${font.join(' ')}`)
  }

  if (node.type === 'CANVAS' && node.backgroundColor) {
    parts.push(`background ${toHex(node.backgroundColor)}`)
  }

  const fills = describePaints(node.fills)
  if (fills) parts.push(`fill ${fills}`)

  const strokes = describePaints(node.strokes)
  if (strokes) {
    const weight =
      typeof node.strokeWeight === 'number' ? ` ${formatNumber(node.strokeWeight)}px` : ''
    parts.push(`stroke ${strokes}${weight}`)
  }

  if (typeof node.opacity === 'number' && node.opacity < 0.995) {
    parts.push(`opacity ${Math.round(node.opacity * 100)}%`)
  }

  if (node.layoutMode && node.layoutMode !== 'NONE') {
    parts.push(`auto-layout ${node.layoutMode.toLowerCase()}`)
  }

  if (node.componentProperties) {
    const props = Object.entries(node.componentProperties)
      .slice(0, MAX_COMPONENT_PROPS)
      // Non-variant property names carry an internal `#id` suffix.
      .map(([name, prop]) => `${name.split('#')[0]}=${clip(String(prop?.value ?? ''), 40)}`)
    if (props.length > 0) parts.push(`props ${props.join(', ')}`)
  }

  return parts.join(' | ')
}

/** Appends this node and its visible descendants in document order; returns how many were added. */
function collectLines(node: FigmaOutlineNode, depth: number, lines: OutlineLine[]): number {
  const line: OutlineLine = { depth, text: describeNode(node), nested: 0 }
  lines.push(line)
  for (const child of node.children ?? []) {
    if (child && child.visible !== false) {
      line.nested += collectLines(child, depth + 1, lines)
    }
  }
  return line.nested + 1
}

/**
 * Renders Figma nodes as an indented, one-line-per-layer outline carrying what a design review
 * needs: size, text, typography, colors, opacity, and component state. Hidden layers are skipped.
 *
 * When the full tree exceeds `maxChars`, the outline keeps every layer down to the deepest level
 * that fits, so all sections stay represented, and marks where nested layers were left out.
 */
export function buildFigmaOutline(
  roots: FigmaOutlineNode[],
  maxChars: number = FIGMA_OUTLINE_MAX_CHARS
): FigmaOutline {
  const lines: OutlineLine[] = []
  for (const root of roots) {
    if (root && root.visible !== false) collectLines(root, 0, lines)
  }

  const sizeByDepth: number[] = []
  for (const line of lines) {
    const size = line.depth * 2 + line.text.length + 3
    sizeByDepth[line.depth] = (sizeByDepth[line.depth] ?? 0) + size
  }

  let maxDepth = 0
  let used = sizeByDepth[0] ?? 0
  while (maxDepth + 1 < sizeByDepth.length && used + sizeByDepth[maxDepth + 1] <= maxChars) {
    maxDepth += 1
    used += sizeByDepth[maxDepth]
  }

  const rendered: string[] = []
  let length = 0
  for (const line of lines) {
    if (line.depth > maxDepth) continue
    const omitted =
      line.depth === maxDepth && line.nested > 0 ? ` | +${line.nested} nested layers not shown` : ''
    const text = `${'  '.repeat(line.depth)}- ${line.text}${omitted}`
    if (rendered.length > 0 && length + text.length + 1 > maxChars) break
    rendered.push(text)
    length += text.length + 1
  }

  return { text: rendered.join('\n'), totalLayers: lines.length, shownLayers: rendered.length }
}

/** Builds a tool's `content`: the summary line followed by the layer outline of the fetched nodes. */
export function formatFigmaDesignContent(summary: string, roots: FigmaOutlineNode[]): string {
  const outline = buildFigmaOutline(roots)
  if (outline.totalLayers === 0) return summary

  const sections = [
    summary,
    '',
    'Layer outline. Each line: TYPE "name" [node id] WIDTHxHEIGHT | details. Hidden layers are omitted.',
    outline.text,
  ]
  if (outline.shownLayers < outline.totalLayers) {
    sections.push(
      '',
      `Outline shows ${outline.shownLayers} of ${outline.totalLayers} layers. To see a section in full, fetch it on its own using its node id.`
    )
  }
  return sections.join('\n')
}
