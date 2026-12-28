import type { Actions } from '@json-render/react'
import type { auroraCatalog } from './catalog'
import { asRecord, readWorkflowEndpoints, type WorkflowEndpoint } from './curl'
import { downloadableOf, downloadValue } from './download'
import { RUN_IDLE, runEndpoint } from './runtime'

/** One run at a time per page. A new run or a stop aborts the previous one. */
let activeRun: AbortController | null = null

/**
 * Operation selectors in a curl body (such as `action: "list"`). Form values never supply them, so a form field cannot turn
 * a list call into a create. An explicit `input` on the runEndpoint action can still set them.
 */
const OPERATION_KEYS = ['action'] as const

function formInputs(form: unknown): Record<string, unknown> {
  const values = { ...asRecord(form) }
  for (const key of OPERATION_KEYS) delete values[key]
  return values
}

/** Reads a `/`-separated state path such as `/run/output/<blockId>`. */
function readStatePath(state: Record<string, unknown>, path: string): unknown {
  let current: unknown = state
  for (const segment of path.split('/').filter(Boolean)) {
    if (Array.isArray(current)) {
      current = current[Number(segment)]
    } else {
      current = asRecord(current)[segment]
    }
  }
  return current
}

/** Segments that would reach a prototype when a state path is written. */
const UNSAFE_PATH_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype'])

/** Returns `state` with `value` written at a `/`-separated path. Containers along the path are copied, never mutated. */
export function writeStatePath(
  state: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const segments = path.split('/').filter(Boolean)
  if (segments.length === 0) return state
  return setAtSegments(state, segments, value) as Record<string, unknown>
}

function setAtSegments(node: unknown, segments: string[], value: unknown): unknown {
  const [head, ...rest] = segments
  if (head === undefined) return value
  if (Array.isArray(node)) {
    const index = Number(head)
    const copy = [...node]
    if (Number.isInteger(index) && index >= 0) copy[index] = setAtSegments(copy[index], rest, value)
    return copy
  }
  const record = asRecord(node)
  return { ...record, [head]: setAtSegments(record[head], rest, value) }
}

function isWritablePath(path: string): boolean {
  const segments = path.split('/').filter(Boolean)
  return (
    path.startsWith('/') &&
    segments.length > 0 &&
    !segments.some((segment) => UNSAFE_PATH_SEGMENTS.has(segment))
  )
}

/** In-flight `target` runs, one per target path. A second run to the same target aborts the first. */
const targetRuns = new Map<string, AbortController>()

type StateUpdater = (updater: (prev: Record<string, unknown>) => Record<string, unknown>) => void

/** Targeted calls share this count so one finishing does not clear "running" while another is still out. */
let targetedInflight = 0
/** An error from an earlier call in the same burst, kept when a later targeted call succeeds. */
let targetedError = ''

function beginTargetedRun(setState: StateUpdater, endpoint: string) {
  targetedInflight += 1
  setState((prev) => {
    const run = asRecord(prev.run)
    if (run.status === 'error' && typeof run.error === 'string' && run.error) {
      targetedError = run.error
    }
    return {
      ...prev,
      run: { ...RUN_IDLE, ...run, status: 'running', endpoint, error: '' },
    }
  })
}

/** Sets `/run/status` when the last targeted call settles. Earlier calls only drop the count. */
function endTargetedRun(
  setState: StateUpdater,
  endpoint: string,
  status: 'done' | 'error' | 'cancelled',
  error = ''
) {
  if (status === 'error' && error) targetedError = error
  targetedInflight = Math.max(0, targetedInflight - 1)
  if (targetedInflight > 0) return
  const sticky = targetedError
  targetedError = ''
  setState((prev) => ({
    ...prev,
    run: {
      ...RUN_IDLE,
      ...asRecord(prev.run),
      status: sticky ? 'error' : status,
      endpoint,
      error: sticky || error,
    },
  }))
}

/**
 * Runs an endpoint and writes its output to `target` on success.
 * `/run/status` stays "running" until every targeted call has settled. Failures set `/run/error`.
 */
async function runIntoTarget(
  endpoint: WorkflowEndpoint,
  inputs: Record<string, unknown>,
  target: string,
  setState: StateUpdater
): Promise<void> {
  if (!isWritablePath(target)) {
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'error', error: `Invalid target path: ${target}` },
    }))
    return
  }

  targetRuns.get(target)?.abort()
  const controller = new AbortController()
  targetRuns.set(target, controller)
  beginTargetedRun(setState, endpoint.name)
  const result = await runEndpoint(endpoint, inputs, controller.signal, (run) => {
    if (targetRuns.get(target) !== controller) return
    setState((prev) => {
      const withRun = { ...prev, run }
      const live = run.live.value
      if (run.status === 'running' && live !== null && typeof live === 'object') {
        return writeStatePath(withRun, target, live)
      }
      return withRun
    })
  })
  if (targetRuns.get(target) !== controller) {
    targetedInflight = Math.max(0, targetedInflight - 1)
    return
  }
  targetRuns.delete(target)

  if (result.status === 'done') {
    setState((prev) => writeStatePath(prev, target, result.output))
    endTargetedRun(setState, endpoint.name, 'done')
    return
  }
  if (result.status === 'cancelled') endTargetedRun(setState, endpoint.name, 'cancelled')
  else endTargetedRun(setState, endpoint.name, 'error', result.error)
}

export const auroraActions: Actions<typeof auroraCatalog> = {
  runEndpoint: async (params, setState, state) => {
    const endpoints = readWorkflowEndpoints(asRecord(state.config).endpoints)
    const endpoint = endpoints.find((item) => item.name === params?.endpoint) ?? endpoints[0]
    if (!endpoint) {
      setState((prev) => ({
        ...prev,
        run: { ...RUN_IDLE, status: 'error', error: 'No endpoint is set up. Paste a curl first.' },
      }))
      return
    }

    const inputs = { ...formInputs(state.form), ...asRecord(params?.input) }
    if (params?.target) {
      await runIntoTarget(endpoint, inputs, params.target, setState)
      return
    }

    activeRun?.abort()
    const controller = new AbortController()
    activeRun = controller
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'running', endpoint: endpoint.name },
    }))

    const result = await runEndpoint(
      endpoint,
      inputs,
      controller.signal,
      (run) => {
        if (activeRun === controller) setState((prev) => ({ ...prev, run }))
      },
      params?.async === true
    )
    // A newer run, a stop, or a reset has taken over /run; its own updates own it now.
    if (activeRun !== controller) return
    activeRun = null
    setState((prev) => ({ ...prev, run: result }))
  },

  stopRun: async (_params, setState) => {
    const controller = activeRun
    if (!controller) return
    activeRun = null
    controller.abort()
    setState((prev) => ({ ...prev, run: { ...asRecord(prev.run), status: 'cancelled' } }))
  },

  resetRun: async (_params, setState) => {
    activeRun?.abort()
    activeRun = null
    setState((prev) => ({ ...prev, run: RUN_IDLE }))
  },

  /**
   * Reads `from` (a state path — often `{"$item": ""}` resolved by json-render) and writes that value to `to`.
   * Use this to put a repeat row into `/selection/<name>` for a detail drawer.
   */
  copyState: async (params, setState, state) => {
    const from = typeof params?.from === 'string' ? params.from : ''
    const to = typeof params?.to === 'string' ? params.to : ''
    if (!from.startsWith('/') || !isWritablePath(to)) return
    const value = readStatePath(state, from)
    setState((prev) => writeStatePath(prev, to, value))
  },

  saveRow: async (params, setState) => {
    const path = params?.statePath ?? ''
    if (!isWritablePath(path)) return
    const key = params?.key || 'id'
    const value = asRecord(params?.value)
    setState((prev) => {
      const current = readStatePath(prev, path)
      const rows = Array.isArray(current) ? current : []
      const index =
        value[key] === undefined ? -1 : rows.findIndex((row) => asRecord(row)[key] === value[key])
      const next =
        index < 0
          ? [...rows, value]
          : rows.map((row, i) => (i === index ? { ...asRecord(row), ...value } : row))
      return writeStatePath(prev, path, next)
    })
  },

  removeRow: async (params, setState) => {
    const path = params?.statePath ?? ''
    if (!isWritablePath(path)) return
    const key = params?.key || 'id'
    setState((prev) => {
      const current = readStatePath(prev, path)
      if (!Array.isArray(current)) return prev
      return writeStatePath(
        prev,
        path,
        current.filter((row) => asRecord(row)[key] !== params?.id)
      )
    })
  },

  /**
   * Shows the loading skeleton, then marks the run done. The list stays as it is, so Refresh
   * on a local todo list reloads the view without throwing away creates, edits, or deletes.
   */
  reload: async (_params, setState) => {
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'running', endpoint: 'list', error: '' },
    }))
    await new Promise((resolve) => setTimeout(resolve, 400))
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'done', endpoint: 'list', error: '' },
    }))
  },

  exportCsv: async (params, _setState, state) => {
    const source = params?.source ?? ''
    const value = readStatePath(state, source)
    const downloadable =
      downloadableOf(value) ??
      (value !== null && typeof value === 'object'
        ? { kind: 'markdown' as const, text: JSON.stringify(value, null, 2) }
        : null)
    if (!downloadable) return
    downloadValue(source.split('/').filter(Boolean).pop() ?? 'export', downloadable)
  },
}
