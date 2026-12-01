import type { Spec } from '@json-render/core'
import {
  type BindingLayoutCollection,
  type BindingLayoutPlan,
  layoutPlanForBinding,
} from '@/lib/arena-generative-ui/binding-layout-plan'
import {
  type ArenaGenerativeBlock,
  type ArenaGenerativeBlockApp,
  type ArenaGenerativeBlockPage,
  parseCustomSectionSpec,
} from '@/lib/arena-generative-ui/blocks/schema'
import type { ArenaGenerativeFormFieldType } from '@/lib/arena-generative-ui/form-fields'
import type {
  ArenaGenerativeActionManifest,
  ArenaGenerativeApiBinding,
  ArenaGenerativeAppManifest,
  ArenaGenerativePageManifest,
  ArenaGenerativeTheme,
} from '@/lib/arena-generative-ui/types'
import { unboundRequiredHostKeys } from '@/lib/arena-generative-ui/validate-binding-layout'

type SpecElement = Spec['elements'][string]
type BlockOf<K extends ArenaGenerativeBlock['kind']> = Extract<ArenaGenerativeBlock, { kind: K }>

const SCALAR_COLLECTION_FIELD_LIMIT = 6
const LONG_TEXT_NAME =
  /(text|description|content|summary|notes|body|message|article|document|prompt)$/i
const DATE_NAME = /(date|Date|_at|At)$/

/** Block references the compiler could not resolve against the declared bindings. */
export class ArenaGenerativeBlockCompileError extends Error {
  constructor(readonly issues: string[]) {
    super(issues.join('\n'))
    this.name = 'ArenaGenerativeBlockCompileError'
  }
}

interface ElementSink {
  elements: Record<string, SpecElement>
  add(type: string, props: Record<string, unknown>, children?: string[]): string
}

function createElementSink(prefix: string): ElementSink {
  const elements: Record<string, SpecElement> = {}
  let counter = 0
  return {
    elements,
    add(type, props, children = []) {
      counter += 1
      const id = `${prefix}${counter}`
      elements[id] = { type, props, children }
      return id
    },
  }
}

interface AppContext {
  app: ArenaGenerativeBlockApp
  bindings: Map<string, ArenaGenerativeApiBinding>
  plans: Map<string, BindingLayoutPlan>
  actions: Record<string, ArenaGenerativeActionManifest>
  /** Binding keys some `actionForm` submits. Their data arrives by submit, not onLoad. */
  submittedKeys: Set<string>
  /** First page that shows each binding's response; unshown required data lands there. */
  displayPages: Map<string, string>
  issues: string[]
}

interface PageContext {
  page: ArenaGenerativeBlockPage
  sink: ElementSink
  onLoad: Set<string>
}

function humanize(name: string): string {
  const words = name
    .replace(/\[\]/g, '')
    .split('.')
    .pop()
    ?.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase()
  if (!words) return name
  return words.charAt(0).toUpperCase() + words.slice(1)
}

function lookupPlan(ctx: AppContext, key: string, where: string): BindingLayoutPlan | undefined {
  const plan = ctx.plans.get(key)
  if (!plan) {
    ctx.issues.push(
      `${where}: action "${key}" is not a declared binding. Use one of: ${[...ctx.plans.keys()].join(', ')}.`
    )
  }
  return plan
}

/**
 * A chat binding's first form and its composer are one action: the host
 * stamps one conversation on both and paints the stream above the composer.
 */
function submitActionId(ctx: AppContext, key: string): string {
  return ctx.plans.get(key)?.chatProtocol?.input ? `chat_${key}` : `submit_${key}`
}

function loadActionId(key: string): string {
  return `load_${key}`
}

/** The action whose response fills this binding's host keys on the current visit. */
function dataActionId(ctx: AppContext, page: PageContext, key: string): string {
  ctx.displayPages.set(key, ctx.displayPages.get(key) ?? page.page.path)
  if (ctx.submittedKeys.has(key)) return submitActionId(ctx, key)
  const id = loadActionId(key)
  ctx.actions[id] ??= { apiKey: key }
  page.onLoad.add(id)
  return id
}

function controlTypeFor(
  binding: ArenaGenerativeApiBinding,
  name: string
): ArenaGenerativeFormFieldType {
  const type = binding.inputSchema?.find((field) => field.name === name)?.type.toLowerCase() ?? ''
  if (type === 'number' || type === 'integer') return 'NumberInput'
  if (type === 'boolean') return 'Checkbox'
  if (type.includes('file')) return 'FileInput'
  if (type === 'date' || DATE_NAME.test(name)) return 'DateInput'
  if (LONG_TEXT_NAME.test(name)) return 'TextArea'
  return 'TextInput'
}

function scalarPathsOf(plan: BindingLayoutPlan): string[] {
  return [...new Set([...plan.metricPaths, ...plan.stringFieldNames, ...plan.scalarPaths])].filter(
    (path) => path !== 'content'
  )
}

/** The collection whose host key or item fields the requested fields name. */
function findCollection(
  plan: BindingLayoutPlan,
  fields: readonly string[] = []
): BindingLayoutCollection | undefined {
  if (plan.collections.length === 0) return undefined
  let best = plan.collections[0]
  let bestScore = -1
  for (const collection of plan.collections) {
    const score = fields.filter(
      (field) => field === collection.hostKey || collection.itemFields.includes(field)
    ).length
    if (score > bestScore) {
      best = collection
      bestScore = score
    }
  }
  return best
}

function itemFieldsFor(
  ctx: AppContext,
  where: string,
  collection: BindingLayoutCollection,
  requested: readonly string[] | undefined
): string[] {
  const available = collection.itemFields.filter((field) => !field.includes('.'))
  if (!requested || requested.length === 0) {
    return available.slice(0, SCALAR_COLLECTION_FIELD_LIMIT)
  }
  const known = requested.filter((field) => collection.itemFields.includes(field))
  const unknown = requested.filter(
    (field) => field !== collection.hostKey && !collection.itemFields.includes(field)
  )
  if (unknown.length > 0 && collection.itemFields.length > 0) {
    ctx.issues.push(
      `${where}: ${unknown.join(', ')} are not fields of "${collection.hostKey}" items. Use: ${available.join(', ')}.`
    )
  }
  return known.length > 0 ? known : available.slice(0, SCALAR_COLLECTION_FIELD_LIMIT)
}

function resolveScalarFields(
  ctx: AppContext,
  where: string,
  plan: BindingLayoutPlan,
  requested: readonly string[] | undefined
): string[] {
  const scalars = scalarPathsOf(plan)
  if (!requested || requested.length === 0) return scalars
  if (scalars.length === 0) return [...requested]
  const resolved: string[] = []
  for (const field of requested) {
    const match =
      scalars.find((path) => path === field) ??
      scalars.find((path) => path.endsWith(`.${field}`)) ??
      (plan.collections.some(
        (collection) => collection.hostKey === field || collection.itemFields.includes(field)
      )
        ? 'collection'
        : undefined)
    if (match === 'collection') continue
    if (match) {
      resolved.push(match)
      continue
    }
    ctx.issues.push(`${where}: "${field}" is not a response field. Use: ${scalars.join(', ')}.`)
  }
  return resolved
}

function scalarRows(page: PageContext, paths: readonly string[]): string[] {
  return paths.map((path) =>
    page.sink.add('Stack', { direction: 'horizontal', justify: 'between', wrap: true }, [
      page.sink.add('Text', { text: humanize(path), tone: 'muted' }),
      page.sink.add('DataText', { statePath: path, fallback: '—' }),
    ])
  )
}

function titledCard(page: PageContext, title: string | undefined, children: string[]): string {
  return page.sink.add('Card', { title: title ?? null }, children)
}

function collectionCards(
  page: PageContext,
  collection: BindingLayoutCollection,
  fields: readonly string[],
  options: { titleField?: string; open?: string }
): string {
  const titleField = options.titleField ?? fields[0]
  const rest = fields.filter((field) => field !== titleField)
  const children = rest.map((field) =>
    page.sink.add('Text', { text: `**${humanize(field)}:** {item.${field}}` })
  )
  if (options.open) children.push(options.open)
  const card = page.sink.add(
    'Card',
    { title: titleField ? `{item.${titleField}}` : null },
    children
  )
  const repeat = page.sink.add('Repeat', { statePath: collection.hostKey }, [card])
  return page.sink.add('Grid', { columns: '3' }, [repeat])
}

function primitiveList(page: PageContext, collection: BindingLayoutCollection): string {
  const repeat = page.sink.add('Repeat', { statePath: collection.hostKey }, [
    page.sink.add('Text', { text: '{item}' }),
  ])
  return page.sink.add('Stack', { direction: 'vertical' }, [repeat])
}

function heading(page: PageContext, title: string | undefined): string[] {
  return title ? [page.sink.add('Heading', { text: title, level: 'h2' })] : []
}

function compileHero(page: PageContext, block: BlockOf<'hero'>): string[] {
  return [page.sink.add('PageHeader', { title: block.title, subtitle: block.subtitle ?? null })]
}

function compileActionForm(
  ctx: AppContext,
  page: PageContext,
  block: BlockOf<'actionForm'>
): string[] {
  const where = `Page "${page.page.path}" actionForm`
  const plan = lookupPlan(ctx, block.action, where)
  const binding = ctx.bindings.get(block.action)
  if (!plan || !binding) return []

  const available = plan.formFields
  const requested = block.fields ?? available
  const unknown = available.length > 0 ? requested.filter((name) => !available.includes(name)) : []
  if (unknown.length > 0) {
    ctx.issues.push(
      `${where}: ${unknown.join(', ')} are not inputs of "${block.action}". Use: ${available.join(', ')}.`
    )
  }
  const fields =
    available.length > 0 ? requested.filter((name) => available.includes(name)) : requested

  const actionId = submitActionId(ctx, block.action)
  const navigate = block.onSuccess.startsWith('navigate:')
    ? block.onSuccess.slice('navigate:'.length)
    : undefined
  if (navigate && !ctx.app.pages.some((candidate) => candidate.path === navigate)) {
    ctx.issues.push(`${where}: onSuccess navigates to "${navigate}", which is not a page.`)
  }
  if (!ctx.displayPages.has(block.action)) {
    ctx.displayPages.set(block.action, navigate ?? page.page.path)
  }
  const existing = ctx.actions[actionId]
  if (existing && existing.onSuccess?.navigate !== navigate) {
    ctx.issues.push(
      `${where}: "${block.action}" is submitted by two forms with different onSuccess. Use one actionForm per action.`
    )
  }
  ctx.actions[actionId] = {
    apiKey: block.action,
    ...(navigate ? { onSuccess: { navigate } } : {}),
  }

  const controls = fields.map((name) => {
    const type = controlTypeFor(binding, name)
    return page.sink.add(type, {
      name,
      label: humanize(name),
      ...(type === 'Checkbox' || type === 'FileInput' ? {} : { required: true }),
    })
  })
  const submit = page.sink.add('SubmitButton', { label: block.submitLabel })
  const ids = [page.sink.add('Form', { actionId }, [...controls, submit])]

  const showsResultHere = page.page.sections.some(
    (section) => section.kind === 'resultView' && section.action === block.action
  )
  if (block.onSuccess === 'showResult' && !showsResultHere) {
    ids.push(
      ...compileResultView(ctx, page, {
        kind: 'resultView',
        action: block.action,
        layout: defaultResultLayout(plan),
      })
    )
  }
  return ids
}

function defaultResultLayout(plan: BindingLayoutPlan): BlockOf<'resultView'>['layout'] {
  if (plan.collections.length > 0 && scalarPathsOf(plan).length === 0) return 'table'
  if (plan.kind === 'metrics' || plan.kind === 'record') return 'keyValue'
  return 'prose'
}

function compileResultView(
  ctx: AppContext,
  page: PageContext,
  block: BlockOf<'resultView'>
): string[] {
  const where = `Page "${page.page.path}" resultView`
  const plan = lookupPlan(ctx, block.action, where)
  if (!plan) return []
  if (!ctx.submittedKeys.has(block.action)) dataActionId(ctx, page, block.action)

  if (block.layout === 'table' || block.layout === 'cards') {
    const collection = findCollection(plan, block.fields)
    if (collection) {
      if (collection.itemFields.length === 0) {
        return [titledCard(page, block.title, [primitiveList(page, collection)])]
      }
      const fields = itemFieldsFor(ctx, where, collection, block.fields)
      const body =
        block.layout === 'table'
          ? page.sink.add('Table', { statePath: collection.hostKey, columns: fields.join(', ') })
          : collectionCards(page, collection, fields, {})
      return [...heading(page, block.title), body]
    }
  }

  if (block.layout === 'keyValue' || block.layout === 'table' || block.layout === 'cards') {
    const record = plan.recordKeys[0]
    if (record && (!block.fields || block.fields.length === 0)) {
      return [titledCard(page, block.title, [page.sink.add('KeyValue', { statePath: record })])]
    }
    const paths = resolveScalarFields(ctx, where, plan, block.fields)
    if (paths.length > 0) return [titledCard(page, block.title, scalarRows(page, paths))]
  }

  const requested = block.fields?.find((field) => plan.prosePaths.includes(field))
  const statePath = requested ?? plan.prosePaths[0] ?? 'content'
  return [titledCard(page, block.title, [page.sink.add('DataText', { statePath })])]
}

function openControl(
  ctx: AppContext,
  page: PageContext,
  rowOpens: string | undefined,
  collection: BindingLayoutCollection,
  where: string
): string | undefined {
  if (!rowOpens) return undefined
  if (rowOpens === 'same-page') {
    return page.sink.add('Button', { label: 'Open', selectItem: true, variant: 'secondary' })
  }
  const target = ctx.app.pages.find((candidate) => candidate.path === rowOpens)
  if (!target) {
    ctx.issues.push(`${where}: rowOpens "${rowOpens}" is not a page.`)
    return undefined
  }
  const loadsRecord = target.sections.some(
    (section) => section.kind === 'detailView' && section.action && !section.fromSelection
  )
  const idField = collection.itemFields.find((field) => field === 'id') ?? collection.itemFields[0]
  if (loadsRecord && idField) {
    return page.sink.add('Button', {
      label: 'Open',
      navigateTo: `${rowOpens}?id={item.${idField}}`,
      variant: 'secondary',
    })
  }
  return page.sink.add('Button', {
    label: 'Open',
    selectItem: true,
    navigateTo: rowOpens,
    variant: 'secondary',
  })
}

function compileCollection(
  ctx: AppContext,
  page: PageContext,
  block: BlockOf<'resourceTable'> | BlockOf<'resourceCards'>
): string[] {
  const where = `Page "${page.page.path}" ${block.kind}`
  const plan = lookupPlan(ctx, block.action, where)
  if (!plan) return []
  const requested = block.kind === 'resourceTable' ? block.columns : block.fields
  const collection = findCollection(plan, requested)
  if (!collection) {
    ctx.issues.push(
      `${where}: "${block.action}" returns no list. Use resultView or detailView for its fields.`
    )
    return []
  }
  const actionId = dataActionId(ctx, page, block.action)
  const fields = itemFieldsFor(ctx, where, collection, requested)
  const open = openControl(ctx, page, block.rowOpens, collection, where)
  const ids = heading(page, block.title)

  if (block.search) {
    ids.push(
      page.sink.add('SearchField', {
        name: 'q',
        placeholder: `Search ${humanize(collection.hostKey).toLowerCase()}`,
      })
    )
  }
  if (collection.itemFields.length === 0) {
    ids.push(primitiveList(page, collection))
  } else if (block.kind === 'resourceTable' && !open) {
    ids.push(page.sink.add('Table', { statePath: collection.hostKey, columns: fields.join(', ') }))
  } else {
    const titleField =
      block.kind === 'resourceCards' && block.titleField && fields.includes(block.titleField)
        ? block.titleField
        : undefined
    ids.push(collectionCards(page, collection, fields, { titleField, open }))
  }
  if (block.paginate) {
    const binding = ctx.bindings.get(block.action)
    ids.push(
      binding?.pagination
        ? page.sink.add('Pagination', {
            mode: 'more',
            actionId,
            statePath: collection.hostKey,
            showWhen: 'hasMore',
          })
        : page.sink.add('Pagination', { mode: 'pages', statePath: collection.hostKey })
    )
  }
  return ids
}

function compileDetailView(
  ctx: AppContext,
  page: PageContext,
  block: BlockOf<'detailView'>
): string[] {
  const where = `Page "${page.page.path}" detailView`
  if (block.action && !block.fromSelection) {
    const plan = lookupPlan(ctx, block.action, where)
    if (!plan) return []
    dataActionId(ctx, page, block.action)
    const record = plan.recordKeys[0]
    if (record && (!block.fields || block.fields.length === 0)) {
      return [titledCard(page, block.title, [page.sink.add('KeyValue', { statePath: record })])]
    }
    const paths = resolveScalarFields(ctx, where, plan, block.fields)
    return [titledCard(page, block.title, scalarRows(page, paths))]
  }

  const selectsHere = page.page.sections.some(
    (section) =>
      (section.kind === 'resourceTable' || section.kind === 'resourceCards') &&
      section.rowOpens === 'same-page'
  )
  const prose = selectsHere
    ? ctx.app.pages
        .flatMap((candidate) => candidate.sections)
        .some((section) => {
          if (section.kind !== 'resourceTable' && section.kind !== 'resourceCards') return false
          const plan = ctx.plans.get(section.action)
          return plan?.collections.some((collection) => collection.samePageSelect) ?? false
        })
    : false
  const children =
    block.fields && block.fields.length > 0
      ? scalarRows(
          page,
          block.fields.map((field) => `selected.${field}`)
        )
      : [page.sink.add('KeyValue', { statePath: 'selected' })]
  if (prose) children.push(page.sink.add('DataText', { statePath: 'content' }))
  return [
    page.sink.add(
      'Card',
      { title: block.title ?? null, ...(selectsHere ? { showWhen: 'selectedId' } : {}) },
      children
    ),
  ]
}

function compileStatRow(ctx: AppContext, page: PageContext, block: BlockOf<'statRow'>): string[] {
  const where = `Page "${page.page.path}" statRow`
  const plan = lookupPlan(ctx, block.action, where)
  if (!plan) return []
  dataActionId(ctx, page, block.action)
  const display = block.stats.length <= 3
  const stats: string[] = []
  for (const stat of block.stats) {
    if (stat.aggregate) {
      const collection = plan.collections.find(
        (candidate) =>
          candidate.itemFields.includes(stat.field) ||
          (stat.aggregate === 'count' && candidate.hostKey === stat.field)
      )
      const field =
        collection && collection.hostKey === stat.field ? collection.itemFields[0] : stat.field
      if (!collection || !field) {
        ctx.issues.push(
          `${where}: "${stat.field}" is not a field of any list to ${stat.aggregate}.`
        )
        continue
      }
      stats.push(
        page.sink.add('Stat', {
          label: stat.label,
          statePath: collection.hostKey,
          aggregate: `${stat.aggregate}:${field}`,
          ...(display ? { size: 'display' } : {}),
        })
      )
      continue
    }
    const [path] = resolveScalarFields(ctx, where, plan, [stat.field])
    if (!path) continue
    stats.push(
      page.sink.add('Stat', {
        label: stat.label,
        statePath: path,
        ...(display ? { size: 'display' } : {}),
      })
    )
  }
  if (stats.length <= 1) return stats
  const columns = String(Math.min(4, Math.max(2, stats.length)))
  return [page.sink.add('Grid', { columns }, stats)]
}

function compileChart(ctx: AppContext, page: PageContext, block: BlockOf<'chart'>): string[] {
  const where = `Page "${page.page.path}" chart`
  const plan = lookupPlan(ctx, block.action, where)
  if (!plan) return []
  const collection = plan.collections.find(
    (candidate) =>
      candidate.itemFields.includes(block.x) &&
      block.y.every((field) => candidate.numericItemFields.includes(field))
  )
  if (!collection) {
    const lists = plan.collections
      .map((candidate) => `${candidate.hostKey} (${candidate.itemFields.join(', ')})`)
      .join('; ')
    ctx.issues.push(
      `${where}: no list of "${block.action}" has "${block.x}" with numeric ${block.y.join(', ')}. Lists: ${lists || 'none'}.`
    )
    return []
  }
  dataActionId(ctx, page, block.action)
  return [
    page.sink.add('Chart', {
      title: block.title ?? null,
      chartType: block.chartType,
      statePath: collection.hostKey,
      categoryField: block.x,
      series: block.y.join(','),
    }),
  ]
}

function compileChat(ctx: AppContext, page: PageContext, block: BlockOf<'chat'>): string[] {
  const where = `Page "${page.page.path}" chat`
  const plan = lookupPlan(ctx, block.action, where)
  if (!plan) return []
  if (!plan.chatProtocol?.input) {
    ctx.issues.push(
      `${where}: "${block.action}" has no chat input. Chat needs a workflow binding with chatProtocol.input.`
    )
    return []
  }
  const actionId = submitActionId(ctx, block.action)
  ctx.actions[actionId] ??= { apiKey: block.action }
  const ids: string[] = []
  if (block.starterPrompts && block.starterPrompts.length > 0) {
    const prompts = block.starterPrompts.map((prompt) => `- ${prompt}`).join('\n')
    ids.push(page.sink.add('Text', { text: `Try asking:\n${prompts}`, tone: 'muted' }))
  }
  ids.push(page.sink.add('Chat', { actionId, placeholder: block.placeholder ?? null }))
  return ids
}

function compileCustomSection(
  ctx: AppContext,
  page: PageContext,
  block: BlockOf<'customSection'>,
  index: number
): string[] {
  const spec = parseCustomSectionSpec(block)
  if (!spec) {
    ctx.issues.push(
      `Page "${page.page.path}" customSection ${index}: specJson is not {root, elements} with root among elements.`
    )
    return []
  }
  const prefix = `custom${index}_`
  const rename = (id: string) => `${prefix}${id}`
  for (const [id, element] of Object.entries(spec.elements)) {
    page.sink.elements[rename(id)] = {
      type: element.type,
      props: element.props,
      children: element.children.map(rename),
    }
  }
  return [rename(spec.root)]
}

function compileBlock(
  ctx: AppContext,
  page: PageContext,
  block: ArenaGenerativeBlock,
  index: number
): string[] {
  switch (block.kind) {
    case 'hero':
      return compileHero(page, block)
    case 'actionForm':
      return compileActionForm(ctx, page, block)
    case 'resultView':
      return compileResultView(ctx, page, block)
    case 'resourceTable':
    case 'resourceCards':
      return compileCollection(ctx, page, block)
    case 'detailView':
      return compileDetailView(ctx, page, block)
    case 'statRow':
      return compileStatRow(ctx, page, block)
    case 'chart':
      return compileChart(ctx, page, block)
    case 'chat':
      return compileChat(ctx, page, block)
    case 'customSection':
      return compileCustomSection(ctx, page, block, index)
  }
}

const NARROW_BLOCKS = new Set<ArenaGenerativeBlock['kind']>(['hero', 'actionForm', 'chat'])

function isNarrowPage(page: ArenaGenerativeBlockPage): boolean {
  return page.sections.every(
    (section) =>
      NARROW_BLOCKS.has(section.kind) ||
      (section.kind === 'resultView' &&
        (section.layout === 'prose' || section.layout === 'keyValue'))
  )
}

/**
 * Pages a visitor reaches without peer navigation: form destinations and row
 * detail pages. Everything else needs a tab, or validation reports it unreachable.
 */
function linkedPagePaths(app: ArenaGenerativeBlockApp): Set<string> {
  const linked = new Set<string>()
  for (const page of app.pages) {
    for (const section of page.sections) {
      if (section.kind === 'actionForm' && section.onSuccess.startsWith('navigate:')) {
        linked.add(section.onSuccess.slice('navigate:'.length))
      }
      if (
        (section.kind === 'resourceTable' || section.kind === 'resourceCards') &&
        section.rowOpens &&
        section.rowOpens !== 'same-page'
      ) {
        linked.add(section.rowOpens)
      }
    }
  }
  return linked
}

function tabPagePaths(app: ArenaGenerativeBlockApp, entryPath: string): string[] {
  const linked = linkedPagePaths(app)
  const wantsTabs = app.shell?.navigation === 'tabs' || app.shell?.navigation === 'sidebar'
  const peers = app.pages
    .filter((page) => page.path === entryPath || !linked.has(page.path) || wantsTabs)
    .filter((page) => page.path === entryPath || page.archetype !== 'detail')
    .map((page) => page.path)
  return peers.length > 1 ? peers : []
}

/**
 * Expands block JSON into the manifest the host renders. Data placement comes
 * from each binding's layout plan, so `statePath` keys match what run-action
 * writes. Loaders, toasts, and back links are left to `compileGenerativeUx`.
 *
 * @throws ArenaGenerativeBlockCompileError when a block names an unknown
 * binding, field, or page. The issues read as one repair instruction.
 */
export function compileBlocks(
  app: ArenaGenerativeBlockApp,
  bindings: ArenaGenerativeApiBinding[],
  options: { theme?: ArenaGenerativeTheme } = {}
): ArenaGenerativeAppManifest {
  const ctx: AppContext = {
    app,
    bindings: new Map(bindings.map((binding) => [binding.key, binding])),
    plans: new Map(bindings.map((binding) => [binding.key, layoutPlanForBinding(binding)])),
    actions: {},
    submittedKeys: new Set(
      app.pages.flatMap((page) =>
        page.sections.flatMap((section) => (section.kind === 'actionForm' ? [section.action] : []))
      )
    ),
    displayPages: new Map(),
    issues: [],
  }

  const duplicatePaths = app.pages
    .map((page) => page.path)
    .filter((path, index, paths) => paths.indexOf(path) !== index)
  if (duplicatePaths.length > 0) {
    ctx.issues.push(`Page paths must be unique: ${[...new Set(duplicatePaths)].join(', ')}.`)
  }
  const entryPath = app.pages.some((page) => page.path === app.entryPath)
    ? app.entryPath
    : (app.pages[0]?.path ?? app.entryPath)
  const tabs = tabPagePaths(app, entryPath)
  const titles = new Map(app.pages.map((page) => [page.path, page.title]))

  const pages: Record<string, ArenaGenerativePageManifest> = {}
  const built = new Map<string, { pageCtx: PageContext; sectionId: string }>()
  for (const page of app.pages) {
    const pageCtx: PageContext = { page, sink: createElementSink('e'), onLoad: new Set() }
    const body = page.sections.flatMap((block, index) => compileBlock(ctx, pageCtx, block, index))
    const nav = tabs.includes(page.path)
      ? [
          pageCtx.sink.add('Tabs', {
            items: tabs.map((path) => `${titles.get(path) ?? path}|${path}`).join('\n'),
            activePath: page.path,
          }),
        ]
      : []
    const sectionId = pageCtx.sink.add('Section', isNarrowPage(page) ? { width: 'narrow' } : {}, [
      ...nav,
      ...body,
    ])
    pageCtx.sink.elements.page = {
      type: 'Page',
      props: { title: page.title },
      children: [sectionId],
    }
    built.set(page.path, { pageCtx, sectionId })
    pages[page.path] = {
      title: page.title,
      path: page.path,
      spec: { root: 'page', elements: pageCtx.sink.elements },
    }
  }

  if (ctx.issues.length > 0) {
    throw new ArenaGenerativeBlockCompileError(ctx.issues)
  }
  const manifest: ArenaGenerativeAppManifest = {
    entryPath,
    pages,
    actions: ctx.actions,
    blocks: app,
    ...(options.theme ? { theme: options.theme } : {}),
  }
  appendUnshownRequiredData(ctx, manifest, built)
  for (const [path, { pageCtx }] of built) {
    const page = pages[path]
    if (page && pageCtx.onLoad.size > 0) page.onLoad = [...pageCtx.onLoad]
  }
  return manifest
}

/**
 * The host rejects an app that calls a binding but never shows one of its
 * required keys (every list, and the scalars of a small result). Blocks name
 * what to emphasise; this adds a plain view for whatever they left out, on the
 * page that already shows that binding.
 */
function appendUnshownRequiredData(
  ctx: AppContext,
  manifest: ArenaGenerativeAppManifest,
  built: Map<string, { pageCtx: PageContext; sectionId: string }>
): void {
  for (const [key, path] of ctx.displayPages) {
    const plan = ctx.plans.get(key)
    const target = built.get(path)
    if (!plan || !target) continue
    const missing = unboundRequiredHostKeys(manifest, plan)
    if (missing.length === 0) continue
    const { pageCtx, sectionId } = target
    if (!ctx.submittedKeys.has(key)) dataActionId(ctx, pageCtx, key)
    const added: string[] = []
    const scalars: string[] = []
    for (const hostKey of missing) {
      const collection = plan.collections.find((candidate) => candidate.hostKey === hostKey)
      if (!collection) {
        scalars.push(hostKey)
        continue
      }
      const fields = collection.itemFields
        .filter((field) => !field.includes('.'))
        .slice(0, SCALAR_COLLECTION_FIELD_LIMIT)
      added.push(
        ...heading(pageCtx, humanize(hostKey)),
        fields.length === 0
          ? primitiveList(pageCtx, collection)
          : pageCtx.sink.add('Table', { statePath: hostKey, columns: fields.join(', ') })
      )
    }
    if (scalars.length > 0) {
      const record = scalars.filter((hostKey) => plan.recordKeys.includes(hostKey))
      const rows = scalars.filter((hostKey) => !plan.recordKeys.includes(hostKey))
      added.push(
        titledCard(pageCtx, undefined, [
          ...record.map((hostKey) => pageCtx.sink.add('KeyValue', { statePath: hostKey })),
          ...scalarRows(pageCtx, rows),
        ])
      )
    }
    pageCtx.sink.elements[sectionId]?.children?.push(...added)
  }
}
