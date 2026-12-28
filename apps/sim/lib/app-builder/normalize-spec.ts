import type { Spec } from '@json-render/core'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** `{ "$item": "field" }` (empty field = whole repeat item). */
function isItemExpression(value: unknown): value is { $item: string } {
  return isRecord(value) && typeof value.$item === 'string'
}

/**
 * Migrates incorrect `setState` + `$item` value (stores a path string) to `copyState`, which reads that
 * path and writes the value. Matches json-render: in action params `$item` resolves to a state path.
 */
function rewriteAction(action: unknown): { value: unknown; changed: boolean } {
  if (!isRecord(action) || typeof action.action !== 'string') {
    return { value: action, changed: false }
  }
  if (action.action !== 'setState' || !isRecord(action.params)) {
    return { value: action, changed: false }
  }
  const value = action.params.value
  const statePath = action.params.statePath
  if (!isItemExpression(value) || typeof statePath !== 'string') {
    return { value: action, changed: false }
  }
  return {
    changed: true,
    value: {
      action: 'copyState',
      params: {
        from: value,
        to: statePath,
      },
    },
  }
}

function rewriteOn(on: unknown): { value: unknown; changed: boolean } {
  if (!isRecord(on)) return { value: on, changed: false }
  let changed = false
  const next: Record<string, unknown> = {}
  for (const [event, binding] of Object.entries(on)) {
    if (Array.isArray(binding)) {
      const items = binding.map((item) => {
        const rewritten = rewriteAction(item)
        if (rewritten.changed) changed = true
        return rewritten.value
      })
      next[event] = items
    } else {
      const rewritten = rewriteAction(binding)
      if (rewritten.changed) changed = true
      next[event] = rewritten.value
    }
  }
  return { value: changed ? next : on, changed }
}

function childKeys(element: Spec['elements'][string] | undefined): string[] {
  return Array.isArray(element?.children)
    ? element.children.filter((key): key is string => typeof key === 'string')
    : []
}

function hasChatComposer(elements: Spec['elements']): boolean {
  return Object.values(elements).some((element) => element?.type === 'chat_composer')
}

function isSearchInput(element: Spec['elements'][string] | undefined): boolean {
  if (element?.type !== 'form_input' || !element.props || typeof element.props !== 'object') {
    return false
  }
  const props = element.props as { type?: unknown; name?: unknown; placeholder?: unknown }
  if (props.type === 'search') return true
  if (typeof props.name === 'string' && /search/i.test(props.name)) return true
  return typeof props.placeholder === 'string' && /search/i.test(props.placeholder)
}

function isActionGroup(key: string, elements: Spec['elements']): boolean {
  const element = elements[key]
  if (element?.type === 'ripple_button') return true
  if (element?.type !== 'columns') return false
  return childKeys(element).some((child) => elements[child]?.type === 'ripple_button')
}

/** Chat history is a narrow column. Search and New chat cannot share one overflowing row. */
function restackChatSidebarBars(elements: Spec['elements']): boolean {
  if (!hasChatComposer(elements)) return false
  let changed = false
  for (const [key, element] of Object.entries(elements)) {
    if (element?.type !== 'columns') continue
    const layout =
      element.props && typeof element.props === 'object'
        ? String((element.props as { layout?: unknown }).layout ?? '')
            .trim()
            .toLowerCase()
        : ''
    if (layout !== 'row') continue
    const children = childKeys(element)
    if (children.length < 2) continue
    if (!children.some((child) => isSearchInput(elements[child]))) continue
    if (!children.some((child) => isActionGroup(child, elements))) continue
    const props = { ...(element.props as Record<string, unknown>) }
    delete props.layout
    delete props.justify
    elements[key] = { ...element, props } as typeof element
    changed = true
  }
  return changed
}

/**
 * Rewrites legacy card CTAs that used `setState` with `{ "$item": … }` into `copyState`.
 * Safe to run on every load; no-op when the spec already uses copyState.
 */
export function normalizeAuroraSpec(spec: Spec): Spec {
  if (!spec?.elements || typeof spec.elements !== 'object') return spec
  let changed = false
  const elements: Spec['elements'] = {}
  for (const [key, element] of Object.entries(spec.elements)) {
    if (!element?.on) {
      elements[key] = element
      continue
    }
    const rewritten = rewriteOn(element.on)
    if (rewritten.changed) {
      changed = true
      elements[key] = { ...element, on: rewritten.value as typeof element.on }
    } else {
      elements[key] = element
    }
  }
  if (restackChatSidebarBars(elements)) changed = true
  return changed ? { ...spec, elements } : spec
}
