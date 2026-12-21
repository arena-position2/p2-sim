import { compareStrings } from '@sim/utils/string'
import { parseLoose } from '@/lib/app-builder/stream-json'

/**
 * Start-like blocks never become a timeline row or a section.
 * `response` is the app result, so it stays off the timeline too.
 */
const HIDDEN_STEP_TYPES = new Set([
  'starter',
  'start',
  'start_trigger',
  'input',
  'webhook',
  'schedule',
  'chat',
  'chat_trigger',
  'api_trigger',
  'generic_webhook',
  'schedule_trigger',
  'manual_trigger',
  'response',
])

const START_TYPES = new Set([
  'starter',
  'start',
  'start_trigger',
  'input',
  'webhook',
  'schedule',
  'chat',
  'chat_trigger',
  'api_trigger',
  'generic_webhook',
  'schedule_trigger',
  'manual_trigger',
])

const SKIP_PREVIEW_KEYS = new Set([
  'model',
  'tokens',
  'toolCalls',
  'providerTiming',
  'cost',
  'success',
  'executionId',
  'logs',
  'traceSpans',
  'runId',
  'headers',
  'metadata',
  'error',
])

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const MAX_PREVIEW_ROWS = 8
const MAX_PREVIEW_CHARS = 4000
const MAX_CELL_CHARS = 240
const MAX_ROW_KEYS = 12

export type SectionBlock = {
  id: string
  type: string
  name: string
  /** Canvas position, when the graph has one. Used to order sections and to pick a terminal. */
  x?: number
  y?: number
}

/** One earlier block the page can render. Never the app result. */
export type StreamSectionSpec = {
  name: string
  slug: string
  itemKeys: string[]
  stage: true
}

export type StreamPlan = {
  /** Present only when the saved curl should stream. */
  fields: { stream?: true; includeSteps?: true }
  terminals: string[]
  slugs: Record<string, string>
  sections: StreamSectionSpec[]
}

export function slugifyBlockName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base || 'step'
}

export function isHiddenStepType(type: string): boolean {
  return HIDDEN_STEP_TYPES.has(type)
}

function isStartType(type: string): boolean {
  return START_TYPES.has(type)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function coord(value: Record<string, unknown>, axis: 'x' | 'y'): number | undefined {
  const position = isRecord(value.position) ? value.position : undefined
  const raw = position?.[axis] ?? value[axis === 'x' ? 'positionX' : 'positionY']
  const number = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : Number.NaN
  return Number.isFinite(number) ? number : undefined
}

export function blocksFromRecord(blocks: unknown): SectionBlock[] {
  if (!isRecord(blocks)) return []
  const rows: SectionBlock[] = []
  for (const [id, value] of Object.entries(blocks)) {
    if (!isRecord(value)) continue
    const type = typeof value.type === 'string' ? value.type : ''
    const name =
      typeof value.name === 'string' && value.name.trim() ? value.name.trim() : type || 'Step'
    rows.push({ id, type, name, x: coord(value, 'x'), y: coord(value, 'y') })
  }
  return rows
}

function edgeEnds(edges: unknown): { source: string; target: string }[] {
  const list = Array.isArray(edges) ? edges : isRecord(edges) ? Object.values(edges) : []
  const ends: { source: string; target: string }[] = []
  for (const edge of list) {
    if (!isRecord(edge)) continue
    const source = edge.source ?? edge.sourceBlockId
    const target = edge.target ?? edge.targetBlockId
    if (typeof source === 'string' && source && typeof target === 'string' && target) {
      ends.push({ source, target })
    }
  }
  return ends
}

/**
 * Stream when the graph has an agent, or any block before the terminal that the page should show.
 * Sync when the graph is only a start plus one non-agent terminal block.
 */
export function executeStreamFields(blocks: SectionBlock[]): {
  stream?: true
  includeSteps?: true
} {
  const visible = blocks.filter((block) => !isStartType(block.type))
  const hasAgent = visible.some((block) => block.type === 'agent')
  if (hasAgent || visible.length > 1) return { stream: true, includeSteps: true }
  return {}
}

/** How far each block sits from the start. Cycles stop growing once depth passes the block count. */
function blockDepths(
  blocks: SectionBlock[],
  ends: { source: string; target: string }[]
): Map<string, number> {
  const depth = new Map(blocks.map((block) => [block.id, 0]))
  for (let pass = 0; pass < blocks.length; pass++) {
    let changed = false
    for (const edge of ends) {
      const next = (depth.get(edge.source) ?? 0) + 1
      if (next > blocks.length || next <= (depth.get(edge.target) ?? 0)) continue
      depth.set(edge.target, next)
      changed = true
    }
    if (!changed) break
  }
  return depth
}

/**
 * One result block. Later in the graph wins, then an agent, then the block further down the canvas.
 * A response sink does not stream, so the block that feeds it is the result.
 */
function terminalIds(blocks: SectionBlock[], edges: unknown): string[] {
  const ends = edgeEnds(edges)
  const byId = new Map(blocks.map((block) => [block.id, block]))
  const depth = blockDepths(blocks, ends)
  const visible = blocks.filter((block) => !isStartType(block.type))
  let candidates: SectionBlock[]
  if (ends.length === 0) {
    const agents = visible.filter((block) => block.type === 'agent')
    candidates = agents.length > 0 ? agents : visible
  } else {
    const sources = new Set(ends.map((edge) => edge.source))
    const sinks = blocks.filter((block) => !sources.has(block.id) && !isStartType(block.type))
    const found: SectionBlock[] = []
    for (const sink of sinks) {
      if (!isHiddenStepType(sink.type)) {
        found.push(sink)
        continue
      }
      for (const edge of ends) {
        if (edge.target !== sink.id) continue
        const source = byId.get(edge.source)
        if (!source || isStartType(source.type) || isHiddenStepType(source.type)) continue
        found.push(source)
      }
    }
    candidates = found
  }
  const primary = pickPrimary(candidates, depth)
  return primary ? [primary] : []
}

function pickPrimary(candidates: SectionBlock[], depth: Map<string, number>): string | undefined {
  const unique = [...new Map(candidates.map((block) => [block.id, block])).values()]
  if (unique.length === 0) return undefined
  const ranked = [...unique].sort((left, right) => {
    const depthDelta = (depth.get(right.id) ?? 0) - (depth.get(left.id) ?? 0)
    if (depthDelta !== 0) return depthDelta
    const agentDelta = Number(right.type === 'agent') - Number(left.type === 'agent')
    if (agentDelta !== 0) return agentDelta
    const xDelta = (right.x ?? 0) - (left.x ?? 0)
    if (xDelta !== 0) return xDelta
    const yDelta = (right.y ?? 0) - (left.y ?? 0)
    if (yDelta !== 0) return yDelta
    return compareStrings(left.id, right.id)
  })
  return ranked[0]?.id
}

/** Edge order, then canvas position, then id. Sections follow the run instead of the block id. */
function sectionOrder(
  blocks: SectionBlock[],
  ends: { source: string; target: string }[]
): SectionBlock[] {
  const depth = blockDepths(blocks, ends)
  return [...blocks].sort((left, right) => {
    const depthDelta = (depth.get(left.id) ?? 0) - (depth.get(right.id) ?? 0)
    if (depthDelta !== 0) return depthDelta
    const xDelta = (left.x ?? 0) - (right.x ?? 0)
    if (xDelta !== 0) return xDelta
    const yDelta = (left.y ?? 0) - (right.y ?? 0)
    if (yDelta !== 0) return yDelta
    return compareStrings(left.id, right.id)
  })
}

function assignSlugs(blocks: SectionBlock[]): Record<string, string> {
  const used = new Set<string>()
  const slugs: Record<string, string> = {}
  const ordered = [...blocks].sort((left, right) => compareStrings(left.id, right.id))
  for (const block of ordered) {
    const base = slugifyBlockName(block.name)
    let slug = base
    let suffix = 2
    while (used.has(slug)) {
      slug = `${base}-${suffix}`
      suffix += 1
    }
    used.add(slug)
    slugs[block.id] = slug
  }
  return slugs
}

function itemKeysFor(type: string): string[] {
  const normalized = type.toLowerCase()
  if (normalized.includes('semrush')) return ['keyword', 'volume', 'difficulty', 'cpc']
  if (
    normalized.includes('search') ||
    normalized.includes('serp') ||
    normalized === 'exa' ||
    normalized === 'serper' ||
    normalized === 'tavily' ||
    normalized === 'firecrawl'
  ) {
    return ['title', 'url']
  }
  return []
}

/** Slugs, terminal ids, and the section manifest for one graph. */
export function planStream(blocks: SectionBlock[], edges: unknown): StreamPlan {
  const fields = executeStreamFields(blocks)
  const terminals = terminalIds(blocks, edges)
  const terminalSet = new Set(terminals)
  const sectionBlocks = sectionOrder(blocks, edgeEnds(edges)).filter(
    (block) => !isHiddenStepType(block.type) && !terminalSet.has(block.id)
  )
  const slugs = assignSlugs(sectionBlocks)
  const sections: StreamSectionSpec[] = sectionBlocks.map((block) => ({
    name: block.name,
    slug: slugs[block.id] ?? slugifyBlockName(block.name),
    itemKeys: itemKeysFor(block.type),
    stage: true,
  }))
  return { fields, terminals, slugs, sections }
}

/** Fields the v1 stream writer needs. Empty terminals when steps are off. */
export function streamStepConfig(
  includeSteps: boolean,
  blocks: unknown,
  edges: unknown
): {
  includeSteps: boolean
  terminalBlockIds?: string[]
  sectionSlugs?: Record<string, string>
} {
  if (!includeSteps) return { includeSteps: false }
  const plan = planStream(blocksFromRecord(blocks), edges)
  return { includeSteps: true, terminalBlockIds: plan.terminals, sectionSlugs: plan.slugs }
}

export function readSectionSpecs(value: unknown): StreamSectionSpec[] {
  if (!Array.isArray(value)) return []
  const specs: StreamSectionSpec[] = []
  for (const item of value) {
    if (!isRecord(item)) continue
    const name = typeof item.name === 'string' ? item.name.trim() : ''
    const slug = typeof item.slug === 'string' ? item.slug.trim() : ''
    if (!name || !slug) continue
    const itemKeys = Array.isArray(item.itemKeys)
      ? item.itemKeys.filter((key): key is string => typeof key === 'string' && key.length > 0)
      : []
    specs.push({ name, slug, itemKeys, stage: true })
  }
  return specs
}

function clip(value: string): string {
  if (value.length <= MAX_CELL_CHARS) return value
  return `${value.slice(0, MAX_CELL_CHARS)}…`
}

function trimRow(row: Record<string, unknown>): Record<string, unknown> {
  const trimmed: Record<string, unknown> = {}
  let count = 0
  for (const [key, value] of Object.entries(row)) {
    if (count >= MAX_ROW_KEYS) break
    if (UNSAFE_KEYS.has(key) || SKIP_PREVIEW_KEYS.has(key)) continue
    if (typeof value === 'string') trimmed[key] = clip(value)
    else if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      trimmed[key] = value
    }
    if (key in trimmed) count += 1
  }
  return trimmed
}

function trimRows(rows: unknown[], maxRows: number): unknown[] {
  const trimmed: unknown[] = []
  for (const row of rows) {
    if (trimmed.length >= maxRows) break
    if (isRecord(row)) {
      const next = trimRow(row)
      if (Object.keys(next).length > 0) trimmed.push(next)
      continue
    }
    if (typeof row === 'string') trimmed.push(clip(row))
    else if (typeof row === 'number' || typeof row === 'boolean') trimmed.push(row)
  }
  return trimmed
}

function liftContentObject(output: unknown): unknown {
  if (!isRecord(output)) return output
  if (typeof output.content === 'string') {
    const parsed = parseLoose(output.content)
    if (parsed.ok && isRecord(parsed.value)) return parsed.value
  }
  const inner = output.output
  if (isRecord(inner) || Array.isArray(inner)) return inner
  if (typeof inner === 'string' && inner.trim()) return { description: inner.trim() }
  return output
}

const GENERIC_LIST_KEYS = new Set(['results', 'organic', 'data', 'rows', 'records'])

/** Rename one generic list to `items` so the section path stays stable without copying the rows. */
function withItemsAlias(trimmed: Record<string, unknown>): Record<string, unknown> {
  if (Array.isArray(trimmed.items)) return trimmed
  const arrays = Object.entries(trimmed).filter((entry) => Array.isArray(entry[1]))
  if (arrays.length !== 1) return trimmed
  const key = arrays[0]?.[0]
  const rows = arrays[0]?.[1]
  if (!key || !GENERIC_LIST_KEYS.has(key) || !Array.isArray(rows)) return trimmed
  const next: Record<string, unknown> = { items: rows }
  for (const [entryKey, entryValue] of Object.entries(trimmed)) {
    if (entryKey !== key) next[entryKey] = entryValue
  }
  return next
}

function trimObject(output: Record<string, unknown>, maxRows: number): Record<string, unknown> {
  const trimmed: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(output)) {
    if (UNSAFE_KEYS.has(key) || SKIP_PREVIEW_KEYS.has(key)) continue
    if (Array.isArray(value)) {
      const rows = trimRows(value, maxRows)
      if (rows.length > 0) trimmed[key] = rows
      continue
    }
    if (typeof value === 'string') trimmed[key] = clip(value)
    else if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      trimmed[key] = value
    }
  }
  return trimmed
}

/**
 * A short section body: row labels and a few rows. The raw block output is not the bind target.
 * Returns undefined when there is nothing safe to show.
 */
export function trimStepPreview(output: unknown): unknown {
  const lifted = liftContentObject(output)
  const build = (maxRows: number): unknown => {
    if (Array.isArray(lifted)) {
      const items = trimRows(lifted, maxRows)
      return items.length > 0 ? { items } : undefined
    }
    if (!isRecord(lifted)) return undefined
    const trimmed = withItemsAlias(trimObject(lifted, maxRows))
    return Object.keys(trimmed).length > 0 ? trimmed : undefined
  }
  const full = build(MAX_PREVIEW_ROWS)
  if (full === undefined) return undefined
  if (JSON.stringify(full).length <= MAX_PREVIEW_CHARS) return full
  const smaller = build(3)
  if (smaller === undefined) return undefined
  if (JSON.stringify(smaller).length <= MAX_PREVIEW_CHARS) return smaller
  return undefined
}

/** Latest valid JSON object or array in a streaming answer, trimmed for a section. */
export function previewFromText(text: string): unknown {
  const parsed = parseLoose(text)
  if (!parsed.ok || parsed.value === null || typeof parsed.value !== 'object') return undefined
  return trimStepPreview(parsed.value)
}

export type StepFrame = {
  event: 'step'
  stepId: string
  blockId: string
  name: string
  slug: string
  kind: 'block' | 'loop' | 'parallel'
  phase: 'start' | 'done' | 'error'
  index: number
  preview?: unknown
  /** What this block is doing, for a timeline row. Omitted for blocks whose message comes from tool frames. */
  description?: string
}

type OpenStep = {
  stepId: string
  slug: string
  name: string
  index: number
  kind: StepFrame['kind']
  blockType: string
}

/** Control blocks stay quiet. Their row uses the status word, or the tool frames on an agent. */
const QUIET_STEP_TYPES = new Set([
  'agent',
  'function',
  'api',
  'condition',
  'router',
  'evaluator',
  'variables',
  'wait',
  'note',
  'loop',
  'parallel',
  'workflow',
])

function stepFields(step: OpenStep): Omit<OpenStep, 'blockType'> {
  return {
    stepId: step.stepId,
    slug: step.slug,
    name: step.name,
    index: step.index,
    kind: step.kind,
  }
}

function executionDetail(
  blockType: string,
  phase: 'start' | 'done' | 'error'
): { description: string } | undefined {
  if (!blockType || QUIET_STEP_TYPES.has(blockType)) return undefined
  const name = blockType.replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
  if (!name) return undefined
  if (phase === 'start') return { description: `Running ${name}` }
  if (phase === 'error') return { description: `${name} failed` }
  return { description: `${name} finished` }
}

export type StepTracker = {
  start: (
    blockId: string,
    blockName: string,
    blockType: string,
    executionOrder: number
  ) => Promise<void>
  finish: (blockId: string, output: unknown) => void
}

/**
 * Owns step frames for one stream. The upstream writer only calls `start` and `finish`.
 * Off when `includeSteps` is false, so existing chats keep their current frames.
 */
export function createStepTracker(options: {
  includeSteps: boolean
  terminalBlockIds?: string[]
  sectionSlugs?: Record<string, string>
  send: (frame: StepFrame) => void
}): StepTracker {
  if (!options.includeSteps) {
    return { start: async () => {}, finish: () => {} }
  }
  const terminals = new Set(options.terminalBlockIds ?? [])
  const passes = new Map<string, number>()
  const open = new Map<string, OpenStep[]>()

  const slugFor = (blockId: string, blockName: string): string => {
    const mapped = options.sectionSlugs?.[blockId]
    if (mapped) return mapped
    return slugifyBlockName(blockName || 'Step')
  }

  const kindFor = (blockType: string): StepFrame['kind'] => {
    if (blockType === 'loop') return 'loop'
    if (blockType === 'parallel') return 'parallel'
    return 'block'
  }

  return {
    start: async (blockId, blockName, blockType) => {
      if (!blockId || isHiddenStepType(blockType) || terminals.has(blockId)) return
      const index = passes.get(blockId) ?? 0
      passes.set(blockId, index + 1)
      const slug = slugFor(blockId, blockName)
      const step: OpenStep = {
        stepId: index === 0 ? slug : `${slug}-${index + 1}`,
        slug,
        name: blockName || 'Step',
        index,
        kind: kindFor(blockType),
        blockType,
      }
      const list = open.get(blockId) ?? []
      list.push(step)
      open.set(blockId, list)
      options.send({
        event: 'step',
        blockId,
        phase: 'start',
        ...stepFields(step),
        ...executionDetail(blockType, 'start'),
      })
    },
    finish: (blockId, output) => {
      const list = open.get(blockId)
      const step = list?.at(-1)
      if (!list || !step) return
      list.pop()
      if (list.length === 0) open.delete(blockId)
      const failed = isRecord(output) && output.success === false
      const preview = failed ? undefined : trimStepPreview(output)
      options.send({
        event: 'step',
        blockId,
        phase: failed ? 'error' : 'done',
        ...stepFields(step),
        ...executionDetail(step.blockType, failed ? 'error' : 'done'),
        ...(preview !== undefined ? { preview } : {}),
      })
    },
  }
}
