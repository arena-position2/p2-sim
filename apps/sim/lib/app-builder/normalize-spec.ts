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
  return changed ? { ...spec, elements } : spec
}
