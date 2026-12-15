import { resolveActionParam, type Spec, type StateModel } from '@json-render/core'

/** One list call to run when a generated app is first shown. */
export type InitialLoad = {
  endpoint?: string
  target: string
  input?: Record<string, unknown>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** A watch `runEndpoint` that writes a `/data` path. json-render does not run watch on the first paint. */
function loadOf(action: unknown): InitialLoad | null {
  if (!isRecord(action) || action.action !== 'runEndpoint' || !isRecord(action.params)) return null
  const target = action.params.target
  if (typeof target !== 'string' || !target.startsWith('/')) return null
  const endpoint = action.params.endpoint
  const input = action.params.input
  return {
    endpoint: typeof endpoint === 'string' ? endpoint : undefined,
    target,
    input: isRecord(input) ? input : undefined,
  }
}

/**
 * List loaders declared on element `watch`. The preview runs each unique endpoint+target once on show.
 * json-render then runs the same watch again only after the watched path changes.
 */
export function initialLoads(spec: Spec): InitialLoad[] {
  const seen = new Set<string>()
  const loads: InitialLoad[] = []
  for (const element of Object.values(spec.elements ?? {})) {
    const watch = (element as { watch?: unknown }).watch
    if (!isRecord(watch)) continue
    for (const binding of Object.values(watch)) {
      const actions = Array.isArray(binding) ? binding : [binding]
      for (const action of actions) {
        const load = loadOf(action)
        if (!load) continue
        const key = `${load.endpoint ?? ''}|${load.target}`
        if (seen.has(key)) continue
        seen.add(key)
        loads.push(load)
      }
    }
  }
  return loads
}

/** Resolves `$state` inside a load `input` against the current store. */
export function resolveLoadInput(
  input: Record<string, unknown> | undefined,
  state: StateModel
): Record<string, unknown> {
  if (!input) return {}
  const resolved: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    resolved[key] = resolveActionParam(value, { stateModel: state })
  }
  return resolved
}
