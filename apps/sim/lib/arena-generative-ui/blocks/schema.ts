import { z } from 'zod'
import { BOUND_TABLE_AGGREGATES } from '@/lib/arena-generative-ui/bound-table-reshape'
import type {
  ArenaGenerativeArchetype,
  ArenaGenerativeStructuredBrief,
} from '@/lib/arena-generative-ui/structured-brief'
import {
  ARENA_GENERATIVE_APP_PAGE_PATH_PATTERN,
  ARENA_GENERATIVE_SHELL_NAVIGATIONS,
} from '@/lib/arena-generative-ui/types'

/**
 * App archetypes the block path owns end to end. A chat agent is a `task` app
 * whose page carries a `chat` block.
 */
export const ARENA_GENERATIVE_BLOCK_APP_ARCHETYPES = [
  'task',
  'collection',
  'dashboard',
] as const satisfies readonly ArenaGenerativeArchetype[]

/**
 * Page shapes inside a covered app: a task app's results page and a
 * collection app's detail page come with it.
 */
const ARENA_GENERATIVE_BLOCK_PAGE_ARCHETYPES = [
  ...ARENA_GENERATIVE_BLOCK_APP_ARCHETYPES,
  'results',
  'detail',
] as const satisfies readonly ArenaGenerativeArchetype[]

const pagePathSchema = z.string().regex(ARENA_GENERATIVE_APP_PAGE_PATH_PATTERN)
const bindingKeySchema = z.string().min(1).max(64).describe('A declared API binding key')
const fieldNameSchema = z.string().min(1).max(120)
const fieldListSchema = z.array(fieldNameSchema).max(24)
const copySchema = (max: number) => z.string().min(1).max(max)

/** `stay`, `showResult` (results render on this page), or `navigate:<page path>`. */
const BLOCK_ON_SUCCESS_PATTERN = /^(stay|showResult|navigate:[a-z0-9]+(?:-[a-z0-9]+)*)$/

/** `same-page` (select and show detail here) or a detail page path opened with `?id=`. */
const rowOpensSchema = z.union([z.literal('same-page'), pagePathSchema])

const heroBlockSchema = z.object({
  kind: z.literal('hero'),
  title: copySchema(120),
  subtitle: copySchema(300).optional(),
})

const actionFormBlockSchema = z.object({
  kind: z.literal('actionForm'),
  action: bindingKeySchema,
  /** Subset of the binding's form inputs, in display order. Omit for every input. */
  fields: fieldListSchema.optional(),
  submitLabel: copySchema(40),
  onSuccess: z.string().regex(BLOCK_ON_SUCCESS_PATTERN),
})

const resultViewBlockSchema = z.object({
  kind: z.literal('resultView'),
  action: bindingKeySchema,
  layout: z.enum(['prose', 'keyValue', 'cards', 'table']),
  fields: fieldListSchema.optional(),
  title: copySchema(120).optional(),
})

const resourceTableBlockSchema = z.object({
  kind: z.literal('resourceTable'),
  action: bindingKeySchema,
  columns: fieldListSchema.optional(),
  rowOpens: rowOpensSchema.optional(),
  search: z.boolean(),
  paginate: z.boolean(),
  title: copySchema(120).optional(),
})

const resourceCardsBlockSchema = z.object({
  kind: z.literal('resourceCards'),
  action: bindingKeySchema,
  /** Item field shown as the card title. Defaults to the first item field. */
  titleField: fieldNameSchema.optional(),
  fields: fieldListSchema.optional(),
  rowOpens: rowOpensSchema.optional(),
  search: z.boolean(),
  paginate: z.boolean(),
  title: copySchema(120).optional(),
})

const detailViewBlockSchema = z.object({
  kind: z.literal('detailView'),
  /** Binding that loads the record from the page's `?id=`. Omit with `fromSelection`. */
  action: bindingKeySchema.optional(),
  /** Show the row the visitor opened on this page instead of calling an API. */
  fromSelection: z.boolean(),
  fields: fieldListSchema.optional(),
  title: copySchema(120).optional(),
})

const statRowBlockSchema = z.object({
  kind: z.literal('statRow'),
  action: bindingKeySchema,
  stats: z
    .array(
      z.object({
        label: copySchema(60),
        /** A numeric response field, or a collection item field when `aggregate` is set. */
        field: fieldNameSchema,
        aggregate: z.enum(BOUND_TABLE_AGGREGATES).optional(),
      })
    )
    .min(1)
    .max(4),
})

const chartBlockSchema = z.object({
  kind: z.literal('chart'),
  action: bindingKeySchema,
  chartType: z.enum(['bar', 'line', 'area', 'pie']),
  /** Collection item field on the category axis. */
  x: fieldNameSchema,
  /** Numeric item fields plotted as series. */
  y: z.array(fieldNameSchema).min(1).max(4),
  title: copySchema(120).optional(),
})

const chatBlockSchema = z.object({
  kind: z.literal('chat'),
  action: bindingKeySchema,
  placeholder: copySchema(120).optional(),
  starterPrompts: z.array(copySchema(160)).max(4).optional(),
})

const customSectionSpecSchema = z.object({
  root: z.string().min(1),
  elements: z.record(
    z.string(),
    z.object({
      type: z.string().min(1).max(40),
      props: z.record(z.string(), z.unknown()),
      children: z.array(z.string()),
    })
  ),
})

export type ArenaGenerativeCustomSectionSpec = z.output<typeof customSectionSpecSchema>

/**
 * Escape hatch: one catalog subtree, validated by the catalog like any page
 * spec. Carried as a JSON string so the block schema stays free of open
 * records, which provider strict mode rejects.
 */
const customSectionBlockSchema = z.object({
  kind: z.literal('customSection'),
  specJson: z.string().min(2).max(20_000),
})

const arenaGenerativeBlockSchema = z.discriminatedUnion('kind', [
  heroBlockSchema,
  actionFormBlockSchema,
  resultViewBlockSchema,
  resourceTableBlockSchema,
  resourceCardsBlockSchema,
  detailViewBlockSchema,
  statRowBlockSchema,
  chartBlockSchema,
  chatBlockSchema,
  customSectionBlockSchema,
])

const arenaGenerativeBlockPageSchema = z.object({
  path: pagePathSchema,
  title: copySchema(80),
  archetype: z.enum(ARENA_GENERATIVE_BLOCK_PAGE_ARCHETYPES),
  sections: z.array(arenaGenerativeBlockSchema).min(1).max(8),
})

export const arenaGenerativeBlockAppSchema = z.object({
  title: copySchema(80),
  entryPath: pagePathSchema,
  pages: z.array(arenaGenerativeBlockPageSchema).min(1).max(6),
  shell: z
    .object({
      navigation: z.enum(ARENA_GENERATIVE_SHELL_NAVIGATIONS),
      header: z.boolean().optional(),
      breadcrumbs: z.boolean().optional(),
    })
    .optional(),
})

export type ArenaGenerativeBlock = z.output<typeof arenaGenerativeBlockSchema>
export type ArenaGenerativeBlockPage = z.output<typeof arenaGenerativeBlockPageSchema>
export type ArenaGenerativeBlockApp = z.output<typeof arenaGenerativeBlockAppSchema>

/** The parsed subtree of a `customSection`, or undefined when its JSON is not a spec. */
export function parseCustomSectionSpec(
  block: Extract<ArenaGenerativeBlock, { kind: 'customSection' }>
): ArenaGenerativeCustomSectionSpec | undefined {
  let raw: unknown
  try {
    raw = JSON.parse(block.specJson)
  } catch {
    return undefined
  }
  const parsed = customSectionSpecSchema.safeParse(raw)
  if (!parsed.success || !parsed.data.elements[parsed.data.root]) return undefined
  return parsed.data
}

/** Closes every object so the model cannot invent block props. */
function toToolSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(toToolSchema)
  if (!node || typeof node !== 'object') return node
  const next: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(node)) {
    if (key === '$schema') continue
    next[key] = toToolSchema(value)
  }
  if (next.type === 'object') next.additionalProperties = false
  return next
}

let blockAppJsonSchema: Record<string, unknown> | null = null

/** JSON Schema for the model's tool input. Built once from the Zod schema. */
export function arenaGenerativeBlockAppJsonSchema(): Record<string, unknown> {
  if (!blockAppJsonSchema) {
    const schema = toToolSchema(
      z.toJSONSchema(arenaGenerativeBlockAppSchema, { target: 'draft-7', io: 'input' })
    )
    blockAppJsonSchema = schema && typeof schema === 'object' ? { ...schema } : {}
  }
  return blockAppJsonSchema
}

const BLOCK_APP_ARCHETYPE_SET = new Set<string>(ARENA_GENERATIVE_BLOCK_APP_ARCHETYPES)
const BLOCK_PAGE_ARCHETYPE_SET = new Set<string>(ARENA_GENERATIVE_BLOCK_PAGE_ARCHETYPES)

/**
 * True when every planned page has a shape the block path compiles. Workspace
 * regions, wizards, and content pages stay on the legacy generator.
 */
export function briefCoveredByBlocks(brief: ArenaGenerativeStructuredBrief): boolean {
  if (!BLOCK_APP_ARCHETYPE_SET.has(brief.archetype)) return false
  return brief.pages.every(
    (page) => BLOCK_PAGE_ARCHETYPE_SET.has(page.archetype ?? brief.archetype) && !page.regions
  )
}
