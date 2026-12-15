import { afterEach, describe, expect, it, vi } from 'vitest'
import { auroraActions, writeStatePath } from './actions'
import type { WorkflowEndpoint } from './curl'
import { resolveExecuteJsonRoot, RUN_IDLE } from './runtime'

const endpoint: WorkflowEndpoint = {
  name: 'delete',
  method: 'POST',
  url: 'https://example.com/workflows/delete',
  headers: {},
  body: { stream: false },
}

function harness(initial: Record<string, unknown>) {
  const box = { state: initial }
  const setState = (updater: (prev: Record<string, unknown>) => Record<string, unknown>) => {
    box.state = updater(box.state)
  }
  return { box, setState }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function baseState(): Record<string, unknown> {
  return {
    config: { endpoints: [endpoint] },
    form: { id: 'form-id', query: 'shoes' },
    rows: [
      { id: 1, result: null },
      { id: 2, result: null },
    ],
    run: RUN_IDLE,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('resolveExecuteJsonRoot', () => {
  it('peels thin { data } wrappers', () => {
    expect(resolveExecuteJsonRoot({ data: { deleted: true } })).toEqual({ deleted: true })
  })

  it('keeps business siblings beside data', () => {
    expect(resolveExecuteJsonRoot({ data: [{ id: 1 }], total: 5 })).toEqual({
      data: [{ id: 1 }],
      total: 5,
    })
  })

  it('keeps full envelopes that already have output', () => {
    const body = { success: true, output: { briefs: [] } }
    expect(resolveExecuteJsonRoot(body)).toBe(body)
  })
})

describe('runEndpoint with target', () => {
  it('writes the output to the target path and marks the run done', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ data: { deleted: true } }))
    )
    const { box, setState } = harness(baseState())

    await auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/rows/1/result' },
      setState,
      baseState()
    )

    const rows = box.state.rows as Array<{ id: number; result: unknown }>
    expect(rows[1].result).toEqual({ deleted: true })
    expect(rows[0].result).toBeNull()
    expect(box.state.run).toMatchObject({ status: 'done', endpoint: 'delete', error: '' })
  })

  it('merges per-call input over the form values in the request body', async () => {
    const fetchSpy = vi.fn(async (_url: string, _init?: RequestInit) =>
      jsonResponse({ data: { ok: true } })
    )
    vi.stubGlobal('fetch', fetchSpy)
    const { setState } = harness(baseState())

    await auroraActions.runEndpoint?.(
      { endpoint: 'delete', input: { id: 7 }, target: '/rows/0/result' },
      setState,
      baseState()
    )

    const init = fetchSpy.mock.calls[0]?.[1]
    expect(JSON.parse(String(init?.body)).input).toEqual({ id: 7, query: 'shoes' })
  })

  it('stores full Response bodies that include a business data field', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ data: [{ id: 1 }], total: 2 }))
    )
    const { box, setState } = harness(baseState())

    await auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/rows/0/result' },
      setState,
      baseState()
    )

    expect((box.state.rows as Array<{ result: unknown }>)[0]?.result).toEqual({
      data: [{ id: 1 }],
      total: 2,
    })
  })

  it('reports a failed call to /run and leaves the target untouched', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('boom', { status: 500 }))
    )
    const { box, setState } = harness(baseState())

    await auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/rows/0/result' },
      setState,
      baseState()
    )

    const rows = box.state.rows as Array<{ result: unknown }>
    expect(rows[0].result).toBeNull()
    expect(box.state.run).toMatchObject({ status: 'error', error: 'boom' })
  })

  it('sets /run/status to running while a targeted call is in flight', async () => {
    let release: (value: Response) => void = () => {}
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            release = resolve
          })
      )
    )
    const { box, setState } = harness(baseState())

    const pending = auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/rows/0/result' },
      setState,
      baseState()
    )

    expect(box.state.run).toMatchObject({ status: 'running', endpoint: 'delete', error: '' })
    release(jsonResponse({ data: { ok: true } }))
    await pending
    expect(box.state.run).toMatchObject({ status: 'done', endpoint: 'delete', error: '' })
    expect((box.state.rows as Array<{ result: unknown }>)[0]?.result).toEqual({ ok: true })
  })

  it('stays running until every targeted call has settled', async () => {
    const release: Array<(value: Response) => void> = []
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            release.push(resolve)
          })
      )
    )
    const { box, setState } = harness(baseState())
    const state = baseState()

    const first = auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/rows/0/result' },
      setState,
      state
    )
    const second = auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/rows/1/result' },
      setState,
      state
    )

    expect(box.state.run).toMatchObject({ status: 'running' })
    release[0]?.(jsonResponse({ data: { first: true } }))
    await first
    expect(box.state.run).toMatchObject({ status: 'running' })
    release[1]?.(jsonResponse({ data: { second: true } }))
    await second
    expect(box.state.run).toMatchObject({ status: 'done', endpoint: 'delete' })
  })

  it('rejects a target that would write into a prototype and never calls the endpoint', async () => {
    const fetchSpy = vi.fn(async () => jsonResponse({ data: {} }))
    vi.stubGlobal('fetch', fetchSpy)
    const { box, setState } = harness(baseState())

    await auroraActions.runEndpoint?.(
      { endpoint: 'delete', target: '/__proto__/polluted' },
      setState,
      baseState()
    )

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(box.state.run).toMatchObject({ status: 'error' })
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })
})

describe('writeStatePath', () => {
  it('copies each container on the path instead of mutating it', () => {
    const original = { rows: [{ id: 1 }, { id: 2 }] }
    const next = writeStatePath(original, '/rows/1/result', 'done')

    expect(next).toEqual({ rows: [{ id: 1 }, { id: 2, result: 'done' }] })
    expect(original).toEqual({ rows: [{ id: 1 }, { id: 2 }] })
  })
})

describe('operation keys are pinned to the curl body', () => {
  const listEndpoint: WorkflowEndpoint = {
    name: 'list-tasks',
    method: 'POST',
    url: 'https://example.com/workflows/tasks',
    headers: {},
    body: { input: { action: 'list' } },
  }

  it('keeps action list even when /form carries action create', async () => {
    const fetchSpy = vi.fn(async (_url: string, _init?: RequestInit) =>
      jsonResponse({ data: { data: [] } })
    )
    vi.stubGlobal('fetch', fetchSpy)
    const state = {
      config: { endpoints: [listEndpoint] },
      form: { action: 'create', title: 'Draft title', filterStatus: 'Open' },
      data: {},
      run: RUN_IDLE,
    }
    const { setState } = harness(state)

    await auroraActions.runEndpoint?.(
      { endpoint: 'list-tasks', target: '/data/tasks' },
      setState,
      state
    )

    const sent = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body)).input
    expect(sent.action).toBe('list')
    expect(sent.filterStatus).toBe('Open')
  })

  it('still lets an explicit runEndpoint input set the operation', async () => {
    const fetchSpy = vi.fn(async (_url: string, _init?: RequestInit) =>
      jsonResponse({ data: { ok: true } })
    )
    vi.stubGlobal('fetch', fetchSpy)
    const state = { config: { endpoints: [listEndpoint] }, form: {}, data: {}, run: RUN_IDLE }
    const { setState } = harness(state)

    await auroraActions.runEndpoint?.(
      { endpoint: 'list-tasks', input: { action: 'delete' }, target: '/data/tasks' },
      setState,
      state
    )

    const sent = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body)).input
    expect(sent.action).toBe('delete')
  })
})

describe('saveRow and removeRow', () => {
  const rows = () => ({
    data: {
      expenses: [
        { id: 'e1', amount: 250 },
        { id: 'e2', amount: 180 },
      ],
    },
  })

  it('copyState reads from a path and writes the value to to', async () => {
    const state = {
      data: {
        result: {
          briefs: [
            { id: 'b1', title: 'One', outline: [{ level: 'H2', heading: 'A' }] },
            { id: 'b2', title: 'Two' },
          ],
        },
      },
      selection: { brief: null },
    }
    const { box, setState } = harness(state)
    await auroraActions.copyState?.(
      { from: '/data/result/briefs/0', to: '/selection/brief' },
      setState,
      state
    )
    expect(box.state.selection).toEqual({
      brief: { id: 'b1', title: 'One', outline: [{ level: 'H2', heading: 'A' }] },
    })
  })

  it('copyState ignores unsafe or non-path args', async () => {
    const state = { selection: { brief: null }, data: { x: 1 } }
    const { box, setState } = harness(state)
    await auroraActions.copyState?.({ from: 'data/x', to: '/selection/brief' }, setState, state)
    expect(box.state.selection.brief).toBeNull()
    await auroraActions.copyState?.(
      { from: '/data/x', to: '/__proto__/polluted' },
      setState,
      state
    )
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('replaces the row with the same id and keeps the others', async () => {
    const { box, setState } = harness(rows())
    await auroraActions.saveRow?.(
      { statePath: '/data/expenses', value: { id: 'e2', amount: 200 } },
      setState,
      rows()
    )
    expect((box.state as ReturnType<typeof rows>).data.expenses).toEqual([
      { id: 'e1', amount: 250 },
      { id: 'e2', amount: 200 },
    ])
  })

  it('appends a row whose id is new', async () => {
    const { box, setState } = harness(rows())
    await auroraActions.saveRow?.(
      { statePath: '/data/expenses', value: { id: 'e3', amount: 99 } },
      setState,
      rows()
    )
    expect((box.state as ReturnType<typeof rows>).data.expenses).toHaveLength(3)
  })

  it('removes only the matching row and ignores unsafe paths', async () => {
    const { box, setState } = harness(rows())
    await auroraActions.removeRow?.({ statePath: '/data/expenses', id: 'e1' }, setState, rows())
    expect((box.state as ReturnType<typeof rows>).data.expenses).toEqual([
      { id: 'e2', amount: 180 },
    ])
    await auroraActions.removeRow?.({ statePath: '/__proto__/x', id: 'e2' }, setState, rows())
    expect(({} as Record<string, unknown>).x).toBeUndefined()
  })
})
