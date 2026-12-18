import { type Spec, validateSpec } from '@json-render/core'
import type { ZodType } from 'zod'
import { INPUT_BINDINGS } from '@/components/a2ui/input-bindings'
import { auroraCatalog } from './catalog'
import { initialLoads } from './initial-load'

/**
 * Keys the catalog's Zod schema marks required, though the prompt documents them as optional and the
 * renderer tolerates them missing. Reporting them would flag valid specs.
 */
const OPTIONAL_ELEMENT_KEYS = new Set(['visible', 'children'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** A `$state`, `$bindState`, `$computed`, or `$template` expression is resolved at render time, so its shape is not checked. */
function isDynamicValue(value: unknown): boolean {
  return isRecord(value) && Object.keys(value).some((key) => key.startsWith('$'))
}

function isDynamicAt(root: unknown, path: PropertyKey[]): boolean {
  let current: unknown = root
  for (const segment of path) {
    if (isDynamicValue(current)) return true
    if (!isRecord(current) && !Array.isArray(current)) return false
    current = (current as Record<PropertyKey, unknown>)[segment]
  }
  return isDynamicValue(current)
}

/**
 * The catalog's top-level validation checks element types and structure only. Each element's props are
 * checked here against its component schema, so a bad enum or a missing field reaches the repair turn.
 */
function readPropIssues(spec: Spec): string[] {
  const components: Record<string, { props: ZodType } | undefined> = auroraCatalog.data.components
  const issues: string[] = []
  for (const [key, element] of Object.entries(spec.elements)) {
    const definition = components[element.type]
    if (!definition) continue
    const props: unknown = element.props ?? {}
    const result = definition.props.safeParse(props)
    if (result.success) continue
    for (const issue of result.error.issues) {
      if (isDynamicAt(props, issue.path)) continue
      const path = issue.path.length ? `.${issue.path.join('.')}` : ''
      issues.push(`elements.${key}.props${path}: ${issue.message}`)
    }
  }
  return issues
}

/** Containers that exclusively own their child panels (so if a child is also listed in an outer container, the outer reference is the duplicate). */
const EXCLUSIVE_OWNERS = new Set(['tab_group', 'modal', 'collapsible_panel'])

/** Flags any element key referenced in more than one parent's children array (which causes it to render twice). */
function readDuplicateChildIssues(spec: Spec): string[] {
  const parentsByChild = new Map<string, string[]>()
  for (const [parentKey, element] of Object.entries(spec.elements ?? {})) {
    const children = Array.isArray(element.children) ? element.children : []
    for (const childKey of children) {
      if (typeof childKey !== 'string') continue
      const list = parentsByChild.get(childKey) ?? []
      list.push(parentKey)
      parentsByChild.set(childKey, list)
    }
  }
  const issues: string[] = []
  for (const [childKey, parents] of parentsByChild) {
    if (parents.length > 1) {
      issues.push(
        `elements.${childKey} is referenced in children of multiple parents (${parents.join(', ')}). Each element must belong to only one parent.`
      )
    }
  }
  return issues
}

function listedChildren(element: Element | undefined): string[] {
  return Array.isArray(element?.children)
    ? element.children.filter((child): child is string => typeof child === 'string')
    : []
}

/** The element and every element reached through its children. */
function subtreeKeys(elements: Spec['elements'], root: string): string[] {
  const keys: string[] = []
  const seen = new Set<string>()
  const walk = (key: string) => {
    if (seen.has(key) || !elements[key]) return
    seen.add(key)
    keys.push(key)
    for (const child of listedChildren(elements[key])) walk(child)
  }
  walk(root)
  return keys
}

/**
 * A fresh copy of a drawer's fields, so a second tab can show the same form without sharing the element.
 * The copy keeps the bindings, so it still reads the selected row.
 */
function copySubtree(elements: Spec['elements'], parentKey: string, root: string): string {
  const keys = subtreeKeys(elements, root)
  const reserved = new Set(Object.keys(elements))
  const renamed = new Map<string, string>()
  for (const key of keys) {
    let name = `${parentKey}__${key}`
    let n = 2
    while (reserved.has(name)) {
      name = `${parentKey}__${key}-${n}`
      n += 1
    }
    reserved.add(name)
    renamed.set(key, name)
  }
  for (const key of keys) {
    const element = elements[key]
    const copyName = renamed.get(key)
    if (!element || !copyName) continue
    elements[copyName] = {
      ...element,
      children: listedChildren(element).map((child) => renamed.get(child) ?? child),
    }
  }
  return renamed.get(root) ?? root
}

/**
 * Removes duplicate parent->child references so no element renders twice. When an element is listed in both
 * an exclusive container (tab_group, modal, collapsible_panel) and another parent (such as the root page),
 * keeps it only inside the exclusive container; otherwise keeps the first non-root parent. Fields shared by
 * several modals are copied into each one, so every tab's drawer still has its form.
 */
export function dedupeSharedChildren(spec: Spec): { spec: Spec; fixes: string[] } {
  const elements: Spec['elements'] = { ...(spec.elements ?? {}) }
  const parentsByChild = new Map<string, string[]>()
  for (const [parentKey, element] of Object.entries(elements)) {
    for (const childKey of new Set(listedChildren(element))) {
      const list = parentsByChild.get(childKey) ?? []
      list.push(parentKey)
      parentsByChild.set(childKey, list)
    }
  }

  const removeFrom = new Map<string, Set<string>>()
  const fixes: string[] = []
  for (const [childKey, parents] of parentsByChild) {
    if (parents.length <= 1) continue
    if (parents.every((parentKey) => elements[parentKey]?.type === 'modal')) {
      const [, ...extras] = parents
      for (const parentKey of extras) {
        const parent = elements[parentKey]
        const copy = copySubtree(elements, parentKey, childKey)
        elements[parentKey] = {
          ...parent,
          children: listedChildren(parent).map((child) => (child === childKey ? copy : child)),
        }
        fixes.push(`Copied "${childKey}" into "${parentKey}" so that drawer keeps its fields`)
      }
      continue
    }
    const owner =
      parents.find((p) => EXCLUSIVE_OWNERS.has(elements[p]?.type ?? '')) ??
      parents.find((p) => p !== spec.root) ??
      parents[0]
    for (const parentKey of parents) {
      if (parentKey === owner) continue
      const set = removeFrom.get(parentKey) ?? new Set<string>()
      set.add(childKey)
      removeFrom.set(parentKey, set)
      fixes.push(`Removed duplicate child "${childKey}" from "${parentKey}" (owned by "${owner}")`)
    }
  }

  if (!removeFrom.size)
    return fixes.length ? { spec: { ...spec, elements }, fixes } : { spec, fixes }
  const nextElements: Spec['elements'] = {}
  for (const [key, element] of Object.entries(elements)) {
    const drop = removeFrom.get(key)
    if (!drop || !Array.isArray(element.children)) {
      nextElements[key] = element
      continue
    }
    const seen = new Set<string>()
    const filtered = element.children.filter((childKey) => {
      if (typeof childKey !== 'string' || drop.has(childKey) || seen.has(childKey)) return false
      seen.add(childKey)
      return true
    })
    nextElements[key] = { ...element, children: filtered }
  }
  return { spec: { ...spec, elements: nextElements }, fixes }
}

type Element = Spec['elements'][string]

function eventsOf(type: string): readonly string[] {
  const components: Record<string, object> = auroraCatalog.data.components
  const definition = components[type]
  return definition && 'events' in definition && Array.isArray(definition.events)
    ? definition.events
    : []
}

/** Atoms that are only a button: without `on` (or a link) a click does nothing. */
const BUTTON_TYPES = new Set([
  'ripple_button',
  'glow_button',
  'shimmer_button',
  'magnetic_button',
  'liquid_button',
  'cta_button',
  'category_tile',
  'tool_tile',
])

/** Event names models write for the one a component actually emits. */
const EVENT_SYNONYMS: Record<string, string> = {
  click: 'press',
  onClick: 'press',
  onPress: 'press',
  tap: 'press',
  confirm: 'press',
  onConfirm: 'press',
  onOpen: 'open',
  onChange: 'change',
  input: 'change',
  update: 'change',
  onSubmit: 'submit',
  onClose: 'close',
  dismiss: 'close',
  onSelect: 'select',
}

/** State the runtime writes itself: endpoint progress and results, and the pasted endpoint config. */
const RUNTIME_ROOTS = ['/run', '/config']

type ActionBinding = { action?: unknown; params?: unknown; onSuccess?: unknown; onError?: unknown }

function actionsOf(element: Element, skipEvents?: ReadonlySet<string>): ActionBinding[] {
  const out: ActionBinding[] = []
  const visit = (binding: unknown) => {
    if (Array.isArray(binding)) return binding.forEach(visit)
    if (!isRecord(binding)) return
    out.push(binding)
    visit(binding.onSuccess)
    visit(binding.onError)
  }
  const { on, watch } = element as { on?: Record<string, unknown>; watch?: Record<string, unknown> }
  for (const [event, binding] of Object.entries(on ?? {})) {
    if (skipEvents?.has(event)) continue
    visit(binding)
  }
  for (const binding of Object.values(watch ?? {})) visit(binding)
  return out
}

/** Every value under `key` in a nested expression tree, e.g. all `$state` paths an element reads. */
function collect(value: unknown, key: string, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((item) => collect(item, key, out))
  else if (isRecord(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (k === key && typeof v === 'string') out.push(v)
      else collect(v, key, out)
    }
  }
  return out
}

function statePaths(value: unknown, prefix = ''): string[] {
  if (!isRecord(value)) return prefix ? [prefix] : []
  const nested = Object.entries(value).flatMap(([key, child]) =>
    statePaths(child, `${prefix}/${key}`)
  )
  return prefix ? [prefix, ...nested] : nested
}

/** Paths a spec writes: bound props, state actions, endpoint targets, and the initial state. */
function writtenPaths(spec: Spec, skipBindingOf?: string): string[] {
  const writes = [...RUNTIME_ROOTS, ...statePaths((spec as { state?: unknown }).state)]
  for (const [key, element] of Object.entries(spec.elements ?? {})) {
    if (key !== skipBindingOf) writes.push(...collect(element.props, '$bindState'))
    for (const action of actionsOf(element)) {
      if (!isRecord(action.params)) continue
      for (const param of ['statePath', 'clearStatePath', 'target']) {
        const path = action.params[param]
        if (typeof path === 'string') writes.push(path)
      }
    }
  }
  return writes
}

const covers = (write: string, read: string) =>
  read === write || read.startsWith(`${write}/`) || write.startsWith(`${read}/`)

function actionWrites(spec: Spec): string[] {
  return Object.values(spec.elements ?? {}).flatMap((element) =>
    actionsOf(element).flatMap((action) =>
      isRecord(action.params) && typeof action.params.statePath === 'string'
        ? [action.params.statePath]
        : []
    )
  )
}

/**
 * Wiring that renders but does nothing: an `on` event the component never emits, a button with no handler, an
 * input whose value never reaches state, a trigger-less modal nothing opens, and a `$state` read nothing writes.
 */
export function readInteractionIssues(spec: Spec): string[] {
  const issues: string[] = []
  const elements = spec.elements ?? {}
  const writes = writtenPaths(spec)
  const opened = actionWrites(spec)

  for (const [key, element] of Object.entries(elements)) {
    const props: Record<string, unknown> = isRecord(element.props) ? element.props : {}
    const on = isRecord((element as { on?: unknown }).on)
      ? (element as { on: Record<string, unknown> }).on
      : {}
    const events = eventsOf(element.type)

    for (const event of Object.keys(on)) {
      if (events.includes(event)) continue
      issues.push(
        events.length
          ? `elements.${key}.on.${event}: ${element.type} never emits "${event}". It emits ${events.map((e) => `"${e}"`).join(', ')}.`
          : `elements.${key}.on.${event}: ${element.type} emits no events, so this handler never runs. Use a Button or an atom that emits.`
      )
    }

    if (BUTTON_TYPES.has(element.type) && !Object.keys(on).length) {
      const linked = Object.entries(props).some(
        ([prop, value]) => /url|href|link/i.test(prop) && typeof value === 'string' && value
      )
      if (!linked)
        issues.push(
          `elements.${key}: ${element.type} has no on.press handler, so clicking it does nothing.`
        )
    }

    if (Array.isArray(props.actions)) {
      for (const action of props.actions) {
        if (typeof action !== 'string' || !events.includes(action) || action in on) continue
        issues.push(
          `elements.${key}.props.actions: "${action}" renders a button with no on.${action} handler. Handle it or drop it from actions.`
        )
      }
    }

    const bindProp = INPUT_BINDINGS[element.type]
    if (bindProp) {
      const value = props[bindProp]
      const bound = isRecord(value) && ('$bindState' in value || '$bindItem' in value)
      if (!bound) {
        issues.push(
          `elements.${key}.props.${bindProp}: bind it with {"$bindState": "/form/<field>"} (or {"$bindItem": "<field>"} in a repeat), or the entry never reaches state.`
        )
      }
    }

    if (element.type === 'modal' && (props.trigger === false || props.trigger_label === '')) {
      const open = props.open
      const path = isRecord(open) && typeof open.$bindState === 'string' ? open.$bindState : ''
      if (!path) {
        issues.push(
          `elements.${key}: a modal with no trigger needs open: {"$bindState": "/ui/<name>"} and an action that sets it.`
        )
      } else if (!opened.some((write) => covers(write, path))) {
        issues.push(
          `elements.${key}: nothing opens this modal. Add a setState of ${path} to true on the button or row action that should open it.`
        )
      }
    }

    for (const read of new Set(readsOf(element))) {
      if (!read.startsWith('/') || writes.some((write) => covers(write, read))) continue
      issues.push(
        `elements.${key} reads ${read}, but nothing writes it. Seed it in state, bind an input or row selection to it, or set it from an action.`
      )
    }

    for (const action of actionsOf(element)) {
      if (
        action.action === 'removeState' &&
        isRecord(action.params) &&
        isRecord(action.params.index) &&
        !inRepeat(spec, key)
      ) {
        issues.push(
          `elements.${key}: removeState with $index only works inside a repeat. Use removeRow {"statePath": "/data/<name>", "id": {"$state": "/selection/<name>/id"}}.`
        )
      }
    }
  }
  return [...issues, ...readUnusedControls(spec), ...readPageLayoutIssues(spec)]
}

const SIDEBAR_LAYOUTS = new Set(['master-detail', 'sidebar-left', 'sidebar-right'])

function layoutName(element: Element): string {
  const props: Record<string, unknown> = isRecord(element.props) ? element.props : {}
  return typeof props.layout === 'string' ? props.layout : ''
}

function descendantKeys(spec: Spec, key: string): string[] {
  const elements = spec.elements ?? {}
  const found: string[] = []
  const visit = (current: string, seen: Set<string>) => {
    if (seen.has(current)) return
    seen.add(current)
    const children = elements[current]?.children
    for (const child of Array.isArray(children) ? children : []) {
      if (typeof child !== 'string' || !elements[child]) continue
      found.push(child)
      visit(child, seen)
    }
  }
  visit(key, new Set())
  return found
}

/** A tab or chip row bound to /ui/page is the page switcher, wherever it sits. */
function isPageSwitcher(element: Element): boolean {
  return (
    (element.type === 'tab_group' || element.type === 'chip_group') &&
    collect(element.props, '$bindState').includes('/ui/page')
  )
}

/** A button whose only action is to change /ui/page. One or two of these are jumps; a row of them is a nav. */
function isPageNavButton(element: Element): boolean {
  if (!BUTTON_TYPES.has(element.type)) return false
  const actions = actionsOf(element)
  return (
    actions.length > 0 &&
    actions.every(
      (action) =>
        action.action === 'setState' &&
        isRecord(action.params) &&
        action.params.statePath === '/ui/page'
    )
  )
}

/**
 * Page sections belong under one tab_group at the top of the page. A sidebar of page links, or pages toggled with
 * `visible` on /ui/page, renders a clipped two-pane shell instead of a tab per page.
 */
function readPageLayoutIssues(spec: Spec): string[] {
  const elements = spec.elements ?? {}
  const issues: string[] = []

  for (const [key, element] of Object.entries(elements)) {
    const layout = layoutName(element)
    if (!SIDEBAR_LAYOUTS.has(layout)) continue
    const inside = descendantKeys(spec, key)
    const buried = inside.filter((child) => isPageSwitcher(elements[child]))
    const navButtons = inside.filter((child) => isPageNavButton(elements[child]))
    if (navButtons.length >= 3) buried.push(...navButtons)
    if (!buried.length) continue
    issues.push(
      `elements.${key}: ${buried.join(', ')} switch pages from inside a ${layout} sidebar. Use one tab_group at the top of the page, bound to /ui/page, with one child container per page.`
    )
  }

  const tabChildren = new Set(
    Object.values(elements).flatMap((element) =>
      element.type === 'tab_group' && Array.isArray(element.children) ? element.children : []
    )
  )
  const loosePages = Object.entries(elements)
    .filter(
      ([key, element]) =>
        !tabChildren.has(key) && collect(element.visible, '$state').includes('/ui/page')
    )
    .map(([key]) => key)
  if (loosePages.length >= 2) {
    issues.push(
      `Pages ${loosePages.join(', ')} are shown by hiding the others with visible on /ui/page. Make them the children of one top tab_group bound to /ui/page, in the same order as its options, and remove those visible conditions.`
    )
  }

  return issues
}

/** Every state path an element reads: props, visible, actions, watch keys, templates and its repeat source. */
function readsOf(element: Element): string[] {
  const { on, watch, visible, repeat } = element as {
    on?: unknown
    watch?: unknown
    visible?: unknown
    repeat?: unknown
  }
  const templates = collect(element.props, '$template').flatMap((template) =>
    [...template.matchAll(/\$\{(\/[^}]+)\}/g)].map((match) => match[1] ?? '')
  )
  const reads = [
    ...collect(element.props, '$state'),
    ...collect(element.props, '$bindState'),
    ...collect(visible, '$state'),
    ...collect(on, '$state'),
    ...collect(watch, '$state'),
    ...(isRecord(watch) ? Object.keys(watch) : []),
    ...templates,
  ]
  if (isRecord(repeat) && typeof repeat.statePath === 'string') reads.push(repeat.statePath)
  return reads
}

function inRepeat(spec: Spec, key: string): boolean {
  const elements = spec.elements ?? {}
  const parents = new Map<string, string>()
  for (const [parent, element] of Object.entries(elements)) {
    for (const child of Array.isArray(element.children) ? element.children : [])
      parents.set(child, parent)
  }
  const seen = new Set<string>()
  for (
    let current: string | undefined = key;
    current && !seen.has(current);
    current = parents.get(current)
  ) {
    seen.add(current)
    if ((elements[current] as { repeat?: unknown } | undefined)?.repeat !== undefined) return true
  }
  return false
}

/** Choice controls whose bound value is the page's input to something else. */
const CONTROL_PROPS: Record<string, string> = {
  ...INPUT_BINDINGS,
  tab_group: 'value',
  chip_group: 'value',
}

/**
 * A control bound to a path that no other element reads changes nothing when used: a month picker over hardcoded
 * numbers, or an edit drawer whose Save never writes the edited row back. Only `/filters`, `/ui` and `/selection`
 * controls are checked: `/form` values are collected for a submit even when the page shows none of them.
 */
function readUnusedControls(spec: Spec): string[] {
  const elements = Object.entries(spec.elements ?? {})
  const reads = elements.flatMap(([key, element]) =>
    readsOf(element).map((path) => ({ key, path }))
  )
  const issues: string[] = []
  for (const [key, element] of elements) {
    const prop = CONTROL_PROPS[element.type]
    const value = prop && isRecord(element.props) ? element.props[prop] : undefined
    const path = isRecord(value) && typeof value.$bindState === 'string' ? value.$bindState : ''
    const ownsPanels = Array.isArray(element.children) && element.children.length > 0
    if (!/^\/(filters|ui|selection)\//.test(path) || ownsPanels) continue
    if (reads.some((read) => read.key !== key && covers(path, read.path))) continue
    const selection = /^\/selection\/[^/]+/.exec(path)?.[0]
    issues.push(
      selection
        ? `elements.${key}: edits to ${path} are never saved. Add saveRow {"statePath": "/data/<name>", "value": {"$state": "${selection}"}} to the Save button.`
        : `elements.${key}: ${element.type} writes ${path}, but nothing reads it, so changing it does nothing. Drive the data it controls from ${path} (for a month, filterRows where {"date": {"startsWith": {"$state": "${path}"}}} feeding the table, sumRows and groupRows), or remove it.`
    )
  }
  return issues
}

function isAction(element: Element | undefined): boolean {
  if (!element) return false
  if (BUTTON_TYPES.has(element.type)) return true
  const props: Record<string, unknown> = isRecord(element.props) ? element.props : {}
  return element.type === 'modal' && props.trigger !== false && props.trigger_label !== ''
}

/**
 * A `columns` with no layout stacks its children full-width, so a group of buttons renders as a tall column of
 * bars. When every child is a button or a modal trigger, lays it out as a toolbar row instead.
 */
export function fixActionRows(spec: Spec): { spec: Spec; fixes: string[] } {
  const elements = spec.elements ?? {}
  const fixes: string[] = []
  const nextElements: Spec['elements'] = {}
  for (const [key, element] of Object.entries(elements)) {
    const props: Record<string, unknown> = isRecord(element.props) ? element.props : {}
    const children = Array.isArray(element.children) ? element.children : []
    const stacked =
      element.type === 'columns' &&
      props.layout === undefined &&
      props.cols === undefined &&
      props.spans === undefined
    if (
      stacked &&
      key !== spec.root &&
      children.length > 1 &&
      children.every((child) => isAction(elements[child]))
    ) {
      nextElements[key] = { ...element, props: { ...props, layout: 'row' } }
      fixes.push(`Laid out elements.${key} as a toolbar row: every child is a button`)
    } else {
      nextElements[key] = element
    }
  }
  return fixes.length ? { spec: { ...spec, elements: nextElements }, fixes } : { spec, fixes }
}

const QUIET_LABEL = /^(back|clear|reset|skip|dismiss|close)\b/i
const SUPPORT_LABEL = /^(refresh|filter|export|download|cancel|sample)\b/i
const DANGER_LABEL = /^(delete|remove)\b/i

function childKeys(element: Element | undefined): string[] {
  return Array.isArray(element?.children)
    ? element.children.filter((child): child is string => typeof child === 'string')
    : []
}

function elementLabel(element: Element | undefined): string {
  const props: Record<string, unknown> = element && isRecord(element.props) ? element.props : {}
  const label = props.label ?? props.trigger_label ?? props.text
  return typeof label === 'string' ? label : ''
}

/** The rank a button should have when the model left it as the primary action. */
function buttonRank(label: string): string | undefined {
  if (QUIET_LABEL.test(label)) return 'tertiary'
  if (SUPPORT_LABEL.test(label)) return 'secondary'
  if (DANGER_LABEL.test(label)) return 'danger'
  return undefined
}

function isFormControl(element: Element | undefined): boolean {
  return Boolean(element && element.type in INPUT_BINDINGS)
}

/** Drops a `visible` condition that only reads /ui/page. The tab group already shows the active page. */
function withoutPageVisible(element: Element): Element {
  const paths = collect((element as { visible?: unknown }).visible, '$state')
  if (!paths.length || paths.some((path) => path !== '/ui/page')) return element
  const copy: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(element)) {
    if (key === 'visible') continue
    copy[key] = value
  }
  return copy as unknown as Element
}

/**
 * A sidebar whose contents switch pages becomes a header row plus the tab group. The model keeps emitting
 * `sidebar-left` for dashboards; rewriting it here is what actually reaches the page.
 */
function liftPageTabs(spec: Spec): { spec: Spec; fixes: string[] } {
  const elements: Spec['elements'] = { ...(spec.elements ?? {}) }
  const fixes: string[] = []
  for (const [key, element] of Object.entries(elements)) {
    const layout = layoutName(element)
    if (!SIDEBAR_LAYOUTS.has(layout)) continue
    const view: Spec = { ...spec, elements }
    const switcher = descendantKeys(view, key).find((child) => isPageSwitcher(elements[child]))
    if (!switcher) continue
    const sideKey = childKeys(element).find(
      (child) => child === switcher || descendantKeys(view, child).includes(switcher)
    )
    if (!sideKey) continue
    const chrome = childKeys(elements[sideKey]).filter(
      (child) => child !== switcher && !descendantKeys(view, child).includes(switcher)
    )
    const [lead, ...rest] = chrome
    const actionsKey = `${key}-actions`
    const barKey = `${key}-bar`
    if (lead && rest.length) {
      elements[actionsKey] = {
        type: 'columns',
        props: { items: [], layout: 'row', align: 'end', gap: '0.75rem' },
        children: rest,
      }
      elements[barKey] = {
        type: 'columns',
        props: { items: [], layout: 'row', justify: 'between', align: 'end', gap: '0.75rem' },
        children: [lead, actionsKey],
      }
    } else if (lead) {
      elements[barKey] = {
        type: 'columns',
        props: { items: [], layout: 'row', justify: 'between', align: 'end', gap: '0.75rem' },
        children: [lead],
      }
    }
    const props: Record<string, unknown> = {}
    if (isRecord(element.props)) {
      for (const [prop, value] of Object.entries(element.props)) {
        if (prop === 'layout' || prop === 'height') continue
        props[prop] = value
      }
    }
    elements[key] = { ...element, props, children: lead ? [barKey, switcher] : [switcher] }
    const pages = elements[switcher]
    for (const page of childKeys(pages)) {
      if (elements[page]) elements[page] = withoutPageVisible(elements[page])
    }
    fixes.push(`Moved ${switcher} out of the ${layout} sidebar onto the top of the page`)
  }
  return fixes.length ? { spec: { ...spec, elements }, fixes } : { spec, fixes }
}

/**
 * Lines a labeled field up with the button beside it, and keeps one primary button: Refresh, Filter, Cancel and
 * Back drop to secondary or tertiary, and a second primary in the same row does too.
 */
function isBanner(element: Element | undefined): boolean {
  if (element?.type !== 'page_header') return false
  const props: Record<string, unknown> = isRecord(element.props) ? element.props : {}
  return props.variant !== 'pane'
}

function parentOf(elements: Spec['elements']): Map<string, string> {
  const parents = new Map<string, string>()
  for (const [parent, element] of Object.entries(elements ?? {})) {
    for (const child of childKeys(element)) {
      if (!parents.has(child)) parents.set(child, parent)
    }
  }
  return parents
}

function hasAncestor(elements: Spec['elements'], key: string, type: string): boolean {
  const parents = parentOf(elements)
  const seen = new Set<string>()
  for (
    let current = parents.get(key);
    current && !seen.has(current);
    current = parents.get(current)
  ) {
    seen.add(current)
    if (elements?.[current]?.type === type) return true
  }
  return false
}

/**
 * A product has one bordered app title. A second page_header, or one inside a tab, becomes the plain pane label.
 * A gradient_hero on a product that already has tabs repeats that title, so it is dropped. A page with no tabs
 * keeps its hero.
 */
function fixHeaderHierarchy(spec: Spec): { spec: Spec; fixes: string[] } {
  const elements: Spec['elements'] = { ...(spec.elements ?? {}) }
  const fixes: string[] = []
  const headers = Object.keys(elements).filter((key) => isBanner(elements[key]))
  const keep = headers.find((key) => !hasAncestor(elements, key, 'tab_group')) ?? headers[0]
  for (const key of headers) {
    if (key === keep) continue
    const element = elements[key]
    const props: Record<string, unknown> =
      element && isRecord(element.props) ? { ...element.props } : {}
    elements[key] = { ...element, props: { ...props, variant: 'pane' } }
    fixes.push(`Set elements.${key} to a pane header: the app title is elements.${keep}`)
  }
  const isProduct = Object.values(elements).some((element) => element.type === 'tab_group')
  if (isProduct) {
    for (const [key, element] of Object.entries(elements)) {
      if (element.type !== 'gradient_hero') continue
      for (const [parentKey, parent] of Object.entries(elements)) {
        const children = childKeys(parent)
        if (!children.includes(key)) continue
        elements[parentKey] = { ...parent, children: children.filter((child) => child !== key) }
      }
      fixes.push(`Removed elements.${key}: a gradient_hero repeats the app title`)
    }
  }
  return fixes.length ? { spec: { ...spec, elements }, fixes } : { spec, fixes }
}

export function fixChrome(spec: Spec): { spec: Spec; fixes: string[] } {
  const headed = fixHeaderHierarchy(spec)
  const lifted = liftPageTabs(headed.spec)
  const elements: Spec['elements'] = { ...(lifted.spec.elements ?? {}) }
  const fixes = [...headed.fixes, ...lifted.fixes]
  for (const [key, element] of Object.entries(elements)) {
    if (element.type !== 'ripple_button' && element.type !== 'modal') continue
    const props: Record<string, unknown> = isRecord(element.props) ? { ...element.props } : {}
    if (element.type === 'modal') {
      const presentation = typeof props.presentation === 'string' ? props.presentation : ''
      const variant = typeof props.trigger_variant === 'string' ? props.trigger_variant : 'primary'
      if (
        (presentation === 'popover' || SUPPORT_LABEL.test(elementLabel(element))) &&
        variant === 'primary'
      ) {
        elements[key] = { ...element, props: { ...props, trigger_variant: 'secondary' } }
        fixes.push(`Set elements.${key} to a secondary trigger`)
      }
      continue
    }
    const variant = typeof props.variant === 'string' ? props.variant : 'primary'
    const ranked = variant === 'primary' ? buttonRank(elementLabel(element)) : undefined
    if (!ranked) continue
    elements[key] = { ...element, props: { ...props, variant: ranked } }
    fixes.push(
      `Set elements.${key} to ${ranked}: it supports the page instead of being the main action`
    )
  }
  for (const [key, element] of Object.entries(elements)) {
    if (element.type !== 'columns' || layoutName(element) !== 'row') continue
    const props: Record<string, unknown> = isRecord(element.props) ? { ...element.props } : {}
    const children = childKeys(element)
    const primaries = children.filter((child) => {
      const button = elements[child]
      if (button?.type !== 'ripple_button') return false
      const variant = isRecord(button.props) ? button.props.variant : undefined
      return variant === undefined || variant === 'primary'
    })
    if (primaries.length > 1) {
      for (const child of primaries.slice(0, -1)) {
        const button = elements[child]
        const buttonProps: Record<string, unknown> =
          button && isRecord(button.props) ? { ...button.props } : {}
        elements[child] = { ...button, props: { ...buttonProps, variant: 'secondary' } }
        fixes.push(`Set elements.${child} to secondary: the row already has a primary button`)
      }
    }
    const mixed =
      children.some((child) => isFormControl(elements[child])) &&
      children.some((child) => isAction(elements[child]))
    if (mixed && props.align !== 'end') {
      elements[key] = { ...elements[key], props: { ...props, align: 'end' } }
      fixes.push(`Aligned elements.${key} to the field: a button sits beside a labeled input`)
    }
  }
  const next = fixes.length ? { ...lifted.spec, elements } : lifted.spec
  const feedback = ensureRunFeedback(next)
  const loaded = ensureInitialRead(feedback.spec)
  return { spec: loaded.spec, fixes: [...fixes, ...feedback.fixes, ...loaded.fixes] }
}

const RUN_VISIBLE = { $state: '/run/status', eq: 'running' } as const
const RUN_ERROR_VISIBLE = { $state: '/run/status', eq: 'error' } as const
const RUN_STARTED_VISIBLE = { $state: '/run/status', neq: 'idle' } as const

/** Every stream event the run keeps: each block's status as a step row, and the live answer while it writes. */
function ensureRunProgress(elements: Spec['elements'], prepend: string[], fixes: string[]): void {
  const hasIndicator = Object.values(elements).some(
    (element) => element.type === 'loading_dots' || element.type === 'spinner'
  )
  if (!hasIndicator) {
    const key = freshKey(elements, 'run-status')
    elements[key] = {
      type: 'loading_dots',
      props: { label: 'Running…', size: 'sm' },
      visible: RUN_VISIBLE,
    } as Element
    prepend.push(key)
    fixes.push(`Added elements.${key}: a Running indicator while /run/status is running`)
  }
  const bound = JSON.stringify(elements)
  if (!bound.includes('"/run/steps"')) {
    const key = freshKey(elements, 'run-steps')
    elements[key] = {
      type: 'steps',
      props: { items: { $state: '/run/steps' } },
      visible: RUN_STARTED_VISIBLE,
    } as Element
    prepend.push(key)
    fixes.push(`Added elements.${key}: a step row per streamed block, bound to /run/steps`)
  }
  if (!bound.includes('"/run/live/thinking"')) {
    const key = freshKey(elements, 'run-thinking')
    elements[key] = {
      type: 'expandable_text',
      props: { summary: 'Reasoning', details: { $state: '/run/live/thinking' } },
      visible: { $state: '/run/live/thinking', neq: '' },
    } as Element
    prepend.push(key)
    fixes.push(`Added elements.${key}: streamed reasoning from /run/live/thinking`)
  }
  if (!bound.includes('"/run/live/content"')) {
    const key = freshKey(elements, 'run-live')
    elements[key] = {
      type: 'text_callout',
      props: {
        variant: 'info',
        description: { $state: '/run/live/content' },
      },
      visible: RUN_VISIBLE,
    } as Element
    prepend.push(key)
    fixes.push(
      `Added elements.${key}: the live answer while the run writes, from /run/live/content`
    )
  }
  if (!bound.includes('"/run/streamErrorText"')) {
    const key = freshKey(elements, 'run-stream-errors')
    elements[key] = {
      type: 'inline_feedback_message',
      props: { type: 'warning', message: { $state: '/run/streamErrorText' } },
      visible: RUN_STARTED_VISIBLE,
    } as Element
    prepend.push(key)
    fixes.push(`Added elements.${key}: streamed warnings from /run/streamErrorText`)
  }
}

function callsEndpoint(spec: Spec): boolean {
  return Object.values(spec.elements ?? {}).some((element) =>
    actionsOf(element).some((action) => action.action === 'runEndpoint')
  )
}

function freshKey(elements: Spec['elements'], base: string): string {
  if (!elements[base]) return base
  let n = 2
  while (elements[`${base}-${n}`]) n += 1
  return `${base}-${n}`
}

export type SkeletonShape =
  | 'table'
  | 'stats'
  | 'chart'
  | 'cards'
  | 'list'
  | 'form'
  | 'media'
  | 'text'
  | 'card'

const NO_SKELETON_ATOM =
  /^(chat_|conversation_|message_|typing_indicator$|nav_|navigation_|tab_bar|bottom_tab_bar|tabs?$|tab_group|content_tabs|breadcrumb|columns$|modal$|bottom_sheet|split_pane|collapsible_panel|accordion_item|faq_accordion|site_footer|store_header|page_header)/
const TABLE_ATOM =
  /^(table|data_table_sortable|data_table|data_grid|inventory_table|product_spec_table|api_param_table|llm_comparison_table|comparison_grid)$/
const STAT_ATOM =
  /(^|_)(stat|stats|metric|metrics|kpi|counter|gauge|score|donut|delta|trend|progress|countdown|xp|budget|meter|sla|confidence|speed)(_|$)/
const CHART_ATOM =
  /(^|_)(chart|chartjs|histogram|histogram2d|heatmap|funnel|waterfall|sankey|candlestick|scatter|radar|polar|pie|bar|treemap|sunburst|box_plot|plot|contour|venn|ternary|cohort|sparkline|stacked_area|parallel_coords|chord|arc_diagram)(_|$)/
const FORM_ATOM =
  /(^|_)(form|input|select|checkbox|radio|switch|slider|toggle|picker|textarea|otp|combobox|choicebox|segmented|quantity|variant|domain|searchbox)(_|$)/
const MEDIA_ATOM =
  /(^|_)(image|images|photo|photos|video|videos|audio|gallery|youtube|embed|embeds|media|pdf|lottie|logo|logos|thumbnail|carousel|screenshot|player|figma|preview|reel|zoomable|hotspot|avatar_group|clipart)(_|$)/
const CARD_ATOM =
  /(^|_)(card|cards|tile|tiles|product|post|story|hero|testimonial|person|profile|restaurant|ride|coupon|order|receipt|offer|course|case|review|pricing|tier|resource|resources|stay|stack|member|hub|result|feed)(_|$)/
const LIST_ATOM =
  /(^|_)(list|lists|checklist|checklists|steps?|timeline|tasks?|log|logs|queue|inbox|notifications?|notification_stack|tree|history|activity|agenda|pipeline|ticker|transaction|changelog|rail|board|swimlane|roadmap|playbook|leaderboard|ranking|sortable)(_|$)/

const TEXT_ATOM =
  /(^|_)(text|markdown|paragraph|heading|subheading|body|blockquote|quote|callout|summary|prose|note|faq|glossary|takeaways?|alert|banner|intro|closing|footnote|article|code|snippet|reveal|typewriter|word|scramble|highlight|box)(_|$)/

const SKELETON_LINES: Record<SkeletonShape, number> = {
  table: 4,
  stats: 3,
  chart: 3,
  cards: 3,
  list: 3,
  form: 2,
  media: 1,
  text: 3,
  card: 3,
}

/** Skeleton family for one atom, from its name. Null means it shows no placeholder (chat, nav, and tab chrome). */
export function skeletonShapeFor(type: string): SkeletonShape | null {
  if (NO_SKELETON_ATOM.test(type)) return null
  if (TABLE_ATOM.test(type)) return 'table'
  if (/_card$/.test(type)) return 'cards'
  if (STAT_ATOM.test(type)) return 'stats'
  if (CHART_ATOM.test(type)) return 'chart'
  if (FORM_ATOM.test(type)) return 'form'
  if (MEDIA_ATOM.test(type)) return 'media'
  if (CARD_ATOM.test(type)) return 'cards'
  if (LIST_ATOM.test(type)) return 'list'
  if (TEXT_ATOM.test(type)) return 'text'
  return 'card'
}

/** Only the atoms that render fetched rows or output. Live text, steps, and thinking have their own panels. */
function bindsFetchedData(element: Element): boolean {
  const text = JSON.stringify(element.props ?? {})
  return (
    text.includes('"/data/') || text.includes('"/run/output') || text.includes('"/run/sections')
  )
}

function mentionsRunStatus(element: Element): boolean {
  return JSON.stringify(element.visible ?? null).includes('/run/status')
}

const RUN_NOT_RUNNING = { $state: '/run/status', neq: 'running' } as const

function hiddenWhileRunning(visible: unknown): unknown {
  return visible === undefined || visible === null
    ? RUN_NOT_RUNNING
    : { $and: [visible, RUN_NOT_RUNNING] }
}

function parentKeyOf(elements: Spec['elements'], key: string): string | undefined {
  return Object.keys(elements).find((parent) => (elements[parent]?.children ?? []).includes(key))
}

/**
 * Each leaf atom that renders fetched data gets a skeleton of its own family beside it. The atom is hidden
 * while `/run/status` is "running", so its stale rows never sit under the placeholder.
 */
function ensureDataSkeletons(elements: Spec['elements'], fixes: string[]): void {
  const leaves = Object.keys(elements).filter((key) => {
    const element = elements[key]
    if (!element || element.type === 'loading_skeleton') return false
    if (element.children?.length) return false
    if (!bindsFetchedData(element) || mentionsRunStatus(element)) return false
    return skeletonShapeFor(element.type) !== null
  })
  for (const key of leaves) {
    const element = elements[key]
    const parent = parentKeyOf(elements, key)
    const parentElement = parent ? elements[parent] : undefined
    if (!element || !parent || !parentElement) continue
    const shape = skeletonShapeFor(element.type) ?? 'card'
    const skeletonKey = freshKey(elements, `run-loading-${key}`)
    elements[skeletonKey] = {
      type: 'loading_skeleton',
      props: { shape, lines: SKELETON_LINES[shape] },
      visible: RUN_VISIBLE,
    } as Element
    elements[key] = { ...element, visible: hiddenWhileRunning(element.visible) } as Element
    const siblings = parentElement.children ?? []
    const at = siblings.indexOf(key)
    elements[parent] = {
      ...parentElement,
      children: [...siblings.slice(0, at + 1), skeletonKey, ...siblings.slice(at + 1)],
    } as Element
    fixes.push(`Added elements.${skeletonKey}: a ${shape} skeleton for ${key} while the run is going`)
  }
}

/**
 * Every app that calls an endpoint shows a skeleton beside each atom that renders fetched data, matched to that
 * atom's family, while `/run/status` is "running". Also the run error, the step rows from `/run/steps`, the live
 * answer, reasoning, and stream warnings. Atoms the model already gated on `/run/status` are left alone.
 */
export function ensureRunFeedback(spec: Spec): { spec: Spec; fixes: string[] } {
  if (!callsEndpoint(spec)) return { spec, fixes: [] }
  const elements: Spec['elements'] = { ...(spec.elements ?? {}) }
  if (!elements[spec.root]) return { spec, fixes: [] }

  const fixes: string[] = []
  const prepend: string[] = []
  const hasSkeleton = Object.values(elements).some((element) => element.type === 'loading_skeleton')
  if (!hasSkeleton) ensureDataSkeletons(elements, fixes)
  const hasError = Object.values(elements).some((element) => {
    if (element.type !== 'inline_feedback_message') return false
    return isRecord(element.props) && element.props.type === 'error'
  })
  if (!hasError) {
    const key = freshKey(elements, 'run-error')
    elements[key] = {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: RUN_ERROR_VISIBLE,
    } as Element
    prepend.push(key)
    fixes.push(`Added elements.${key}: the /run/error message while /run/status is error`)
  }
  ensureRunProgress(elements, prepend, fixes)
  if (!prepend.length && !fixes.length) return { spec, fixes: [] }
  if (prepend.length) {
    const composerKey = Object.keys(elements).find((k) => elements[k]?.type === 'chat_composer')
    const composerParent = composerKey
      ? Object.keys(elements).find((k) => childKeys(elements[k]).includes(composerKey))
      : undefined
    if (composerKey && composerParent && elements[composerParent]) {
      const parentEl = elements[composerParent]
      const siblings = childKeys(parentEl)
      const at = siblings.indexOf(composerKey)
      elements[composerParent] = {
        ...parentEl,
        children: [...siblings.slice(0, at), ...prepend, ...siblings.slice(at)],
      } as Element
    } else {
      const root = elements[spec.root]
      if (root) {
        const children = childKeys(root)
        const afterHeader =
          children.length > 0 && elements[children[0]]?.type === 'page_header' ? 1 : 0
        elements[spec.root] = {
          ...root,
          children: [
            ...children.slice(0, afterHeader),
            ...prepend,
            ...children.slice(afterHeader),
          ],
        } as Element
      }
    }
  }
  return { spec: { ...spec, elements }, fixes }
}

/**
 * Opening the app only runs watch `runEndpoint`s. A Read that lives only on Refresh (or after save) never fires
 * until that button is pressed. Copy each targeted call onto the root watch so the preview loads it once.
 * A composer `send` is a turn, not a page-load read, so it stays on the composer.
 */
export function ensureInitialRead(spec: Spec): { spec: Spec; fixes: string[] } {
  if (initialLoads(spec).length > 0) return { spec, fixes: [] }
  const elements: Spec['elements'] = { ...(spec.elements ?? {}) }
  const root = elements[spec.root]
  if (!root) return { spec, fixes: [] }

  const seen = new Set<string>()
  const loads: Array<{ endpoint?: string; target: string; input?: unknown }> = []
  for (const element of Object.values(elements)) {
    for (const action of actionsOf(element, new Set(['send']))) {
      if (action.action !== 'runEndpoint' || !isRecord(action.params)) continue
      const target = action.params.target
      if (typeof target !== 'string' || !target.startsWith('/')) continue
      const endpoint =
        typeof action.params.endpoint === 'string' ? action.params.endpoint : undefined
      const key = `${endpoint ?? ''}|${target}`
      if (seen.has(key)) continue
      seen.add(key)
      loads.push({ endpoint, target, input: action.params.input })
    }
  }
  if (!loads.length) return { spec, fixes: [] }

  const watch = { ...((root as { watch?: Record<string, unknown> }).watch ?? {}) }
  loads.forEach((load, index) => {
    watch[`/ui/load/${index}`] = {
      action: 'runEndpoint',
      params: {
        ...(load.endpoint ? { endpoint: load.endpoint } : {}),
        target: load.target,
        ...(isRecord(load.input) ? { input: load.input } : {}),
      },
    }
  })
  elements[spec.root] = { ...root, watch } as Element
  const names = loads.map((load) => load.endpoint ?? load.target).join(', ')
  return {
    spec: { ...spec, elements },
    fixes: [`Added a watch read for ${names}: the list loads when the app opens`],
  }
}

/** Renames an `on` key a component never emits to the event it does emit, when the name is a known synonym. */
export function fixEventNames(spec: Spec): { spec: Spec; fixes: string[] } {
  const fixes: string[] = []
  const nextElements: Spec['elements'] = {}
  for (const [key, element] of Object.entries(spec.elements ?? {})) {
    const on = (element as { on?: Record<string, unknown> }).on
    const events = eventsOf(element.type)
    if (!isRecord(on) || !events.length) {
      nextElements[key] = element
      continue
    }
    let changed = false
    const nextOn: Record<string, unknown> = {}
    for (const [event, binding] of Object.entries(on)) {
      const target = EVENT_SYNONYMS[event]
      if (!events.includes(event) && target && events.includes(target) && !(target in on)) {
        nextOn[target] = binding
        fixes.push(
          `Renamed elements.${key}.on.${event} to on.${target}, the event ${element.type} emits`
        )
        changed = true
      } else {
        nextOn[event] = binding
      }
    }
    nextElements[key] = changed ? ({ ...element, on: nextOn } as Element) : element
  }
  return fixes.length ? { spec: { ...spec, elements: nextElements }, fixes } : { spec, fixes }
}

/** Lists where a generated spec breaks the catalog or a reference. An empty list means the spec renders as written. */
export function readSpecIssues(spec: Spec): string[] {
  const structural = validateSpec(spec)
    .issues.filter((issue) => issue.severity === 'error')
    .map((issue) => issue.message)

  const check = auroraCatalog.validate(spec)
  const schema =
    check.success || !check.error
      ? []
      : check.error.issues
          .filter((issue) => !OPTIONAL_ELEMENT_KEYS.has(String(issue.path[issue.path.length - 1])))
          .map((issue) => `${issue.path.join('.') || 'spec'}: ${issue.message}`)

  return [
    ...structural,
    ...schema,
    ...readPropIssues(spec),
    ...readDuplicateChildIssues(spec),
    ...(spec?.elements ? readInteractionIssues(spec) : []),
  ]
}
