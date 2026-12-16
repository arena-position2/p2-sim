/** @vitest-environment jsdom */
import { createStateStore, type Spec } from '@json-render/core'
import { JSONUIProvider, Renderer } from '@json-render/react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { auroraComputedFunctions } from './computed'
import { A2UI_RECIPE_META } from './recipes'
import { handlers as buildHandlers, registry } from './registry'

type Call = { endpoint: string; input: Record<string, unknown> }

const ENDPOINTS = [
  'list',
  'create',
  'update',
  'delete',
  'summary',
  'notify',
  'quote',
  'submit',
  'run',
  'analyze',
].map((name) => ({
  name,
  method: 'POST',
  url: `https://api.test/${name}`,
  headers: {},
  body: { input: {} },
}))

const ROWS = [
  { id: 't1', title: 'Ship onboarding', owner: 'Priya', status: 'To do', due_date: '2026-12-12' },
  { id: 't2', title: 'Fix retries', owner: 'Marcus', status: 'Done', due_date: '2026-12-09' },
]

let calls: Call[] = []

beforeEach(() => {
  calls = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: { body?: string }) => {
      const body = JSON.parse(init?.body ?? '{}') as { input?: Record<string, unknown> }
      calls.push({ endpoint: url.split('/').pop() ?? '', input: body.input ?? {} })
      return {
        ok: true,
        body: {},
        headers: { get: () => 'application/json' },
        json: async () => ({ output: ROWS }),
      }
    })
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function specOf(text: string): { spec: Spec; state: Record<string, unknown> } {
  let root = ''
  const elements: Record<string, unknown> = {}
  const state: Record<string, unknown> = {}
  for (const line of text.split('\n')) {
    if (!line.startsWith('{')) continue
    const patch = JSON.parse(line) as { path: string; value: unknown }
    if (patch.path === '/root') root = String(patch.value)
    if (patch.path.startsWith('/elements/'))
      elements[patch.path.replace('/elements/', '')] = patch.value
    if (patch.path.startsWith('/state/')) state[patch.path.replace('/state/', '')] = patch.value
  }
  return { spec: { root, elements } as unknown as Spec, state }
}

async function mountRecipe(id: string) {
  const text = A2UI_RECIPE_META.find((entry) => entry.id === id)?.recipe ?? ''
  const { spec, state } = specOf(text)
  const store = createStateStore({
    ui: {},
    selection: {},
    form: {},
    filters: {},
    run: { status: 'idle', error: '' },
    config: { endpoints: ENDPOINTS },
    data: { entries: ROWS },
    ...state,
  })
  const setState = (updater: (prev: Record<string, unknown>) => Record<string, unknown>) => {
    const previous = store.getSnapshot()
    const next = updater(previous)
    const changes = Object.fromEntries(
      Object.keys(next)
        .filter((key) => next[key] !== previous[key])
        .map((key) => [`/${key}`, next[key]])
    )
    if (Object.keys(changes).length) store.update(changes)
  }
  const handlers = buildHandlers(
    () => setState,
    () => store.getSnapshot()
  )
  const view = render(
    <JSONUIProvider
      store={store}
      registry={registry}
      handlers={handlers}
      functions={auroraComputedFunctions}
    >
      <Renderer spec={spec} registry={registry} />
    </JSONUIProvider>
  )
  await waitFor(
    () => expect(view.container.querySelector('[aria-hidden="true"].h-16')).toBeNull(),
    { timeout: 5000 }
  )
  return { view, store }
}

async function settle() {
  await act(async () => {
    for (let i = 0; i < 5; i++) await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

describe('CRUD table recipe', () => {
  it('creates, edits and deletes a row through its toolbar, row actions and drawers', async () => {
    const { store } = await mountRecipe('crud-table')

    fireEvent.click(screen.getByRole('button', { name: 'New task' }))
    const createDrawer = await screen.findByRole('dialog', { name: 'New task' })
    fireEvent.change(await within(createDrawer).findByLabelText('Title'), {
      target: { value: 'Write docs' },
    })
    fireEvent.click(within(createDrawer).getByRole('button', { name: 'Create task' }))
    await settle()
    expect(calls.find((call) => call.endpoint === 'create')?.input.title).toBe('Write docs')
    expect(calls.some((call) => call.endpoint === 'list')).toBe(true)
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'New task' })).toBeNull())

    calls = []
    fireEvent.click(screen.getByRole('button', { name: 'Edit t1' }))
    const editDrawer = await screen.findByRole('dialog', { name: 'Edit task' })
    const title = (await within(editDrawer).findByLabelText('Title')) as HTMLInputElement
    expect(title.value).toBe('Ship onboarding')
    fireEvent.change(title, { target: { value: 'Ship onboarding v2' } })
    fireEvent.click(within(editDrawer).getByRole('button', { name: 'Save changes' }))
    await settle()
    expect(calls.find((call) => call.endpoint === 'update')?.input).toMatchObject({
      id: 't1',
      title: 'Ship onboarding v2',
    })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit task' })).toBeNull())

    calls = []
    fireEvent.click(screen.getByRole('button', { name: 'Delete t2' }))
    const confirm = await screen.findByRole('dialog', { name: 'Delete this task?' })
    expect(await within(confirm).findByText('Fix retries')).toBeInTheDocument()
    fireEvent.click(within(confirm).getByRole('button', { name: 'Delete' }))
    await settle()
    expect(calls.find((call) => call.endpoint === 'delete')?.input.id).toBe('t2')
    expect((store.getSnapshot() as { ui: { deleteOpen?: boolean } }).ui.deleteOpen).toBe(false)
  })

  it('a row action leaves no row highlighted', async () => {
    const { view } = await mountRecipe('crud-table')
    fireEvent.click(screen.getByRole('button', { name: 'Edit t1' }))
    await screen.findByRole('dialog', { name: 'Edit task' })
    expect(view.container.querySelector('tr.bg-\\[var\\(--aurora-accent-tint\\)\\]')).toBeNull()
    expect(view.container.querySelector('tr.bg-\\[var\\(--aurora-selected\\)\\]')).toBeNull()
  })

  it('keeps the delete dialog busy until the delete finishes, and open with the error when it fails', async () => {
    let finish: (value: unknown) => void = () => undefined
    let first = true
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        if (!first) {
          return Promise.resolve({
            ok: true,
            body: {},
            headers: { get: () => 'application/json' },
            json: async () => ({ output: ROWS }),
          })
        }
        first = false
        return new Promise((resolve) => {
          finish = resolve
        })
      })
    )
    await mountRecipe('crud-table')
    fireEvent.click(screen.getByRole('button', { name: 'Delete t1' }))
    const confirm = await screen.findByRole('dialog', { name: 'Delete this task?' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Delete' }))
    const busy = await within(confirm).findByRole('button', { name: 'Delete…' })
    expect(busy).toBeDisabled()
    expect(within(confirm).getByRole('button', { name: 'Cancel' })).toBeDisabled()
    await waitFor(() => expect(first).toBe(false))

    await act(async () => {
      finish({
        ok: false,
        status: 500,
        body: {},
        headers: { get: () => '' },
        text: async () => 'Task is locked',
      })
    })
    await settle()
    expect(await within(confirm).findByRole('alert')).toHaveTextContent('Task is locked')
    expect(screen.getByRole('dialog', { name: 'Delete this task?' })).toBeInTheDocument()
  })

  it('opening the create drawer runs no endpoint', async () => {
    await mountRecipe('crud-table')
    fireEvent.click(screen.getByRole('button', { name: 'New task' }))
    await settle()
    expect(calls).toEqual([])
  })

  it('refreshes from the toolbar and filters from the popover', async () => {
    await mountRecipe('crud-table')
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    await settle()
    expect(calls.map((call) => call.endpoint)).toEqual(['list'])

    calls = []
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search tasks' }), {
      target: { value: 'retries' },
    })
    await settle()
    expect(calls.find((call) => call.endpoint === 'list')?.input.search).toBe('retries')

    fireEvent.click(screen.getByRole('button', { name: 'Filter' }))
    const popover = await screen.findByRole('dialog', { name: 'Filter' })
    expect(within(popover).getByLabelText('Status')).toBeInTheDocument()
    expect(popover).not.toHaveClass('aurora-g')
    expect(popover).toHaveStyle({ background: 'var(--aurora-panel)' })
  })
})

const AGENT_REPLY = 'A bond is a loan that pays interest.'

describe('assistant chat recipe', () => {
  it('appends the user turn and the agent content, and does not call the endpoint on open', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: { body?: string }) => {
        const body = JSON.parse(init?.body ?? '{}') as { input?: Record<string, unknown> }
        calls.push({ endpoint: 'execute', input: body.input ?? {} })
        return {
          ok: true,
          body: {},
          headers: { get: () => 'application/json' },
          json: async () => ({
            success: true,
            executionId: '7da661fc-a2fa-4928-854c-01c6c335253a',
            output: {
              content: AGENT_REPLY,
              model: 'gpt-6-luna',
              tokens: { input: 743, output: 50, total: 793 },
              toolCalls: { list: [], count: 0 },
              cost: { total: 0.0000993 },
            },
            metadata: { duration: 845 },
          }),
        }
      })
    )

    const { store } = await mountRecipe('master-detail-document')
    expect(calls).toEqual([])
    expect(screen.getAllByText('React Server Components guide').length).toBeGreaterThan(0)
    expect(screen.getByText(/Default to Server Components/)).toBeInTheDocument()

    fireEvent.change(screen.getByRole('textbox', { name: 'Ask anything…' }), {
      target: { value: 'what is a bond' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    await waitFor(() => expect(screen.getByText(AGENT_REPLY)).toBeInTheDocument())

    expect(calls).toEqual([{ endpoint: 'execute', input: { prompt: 'what is a bond' } }])
    expect(screen.getByText('what is a bond')).toBeInTheDocument()
    expect(screen.queryByText('gpt-6-luna')).toBeNull()
    const messages = (
      store.getSnapshot() as { ui: { messages: Array<{ role: string; text: string }> } }
    ).ui.messages
    expect(messages.at(-2)).toMatchObject({ role: 'user', text: 'what is a bond' })
    expect(messages.at(-1)).toMatchObject({ role: 'assistant', text: AGENT_REPLY })
    expect((store.getSnapshot() as { ui: { draft: string } }).ui.draft).toBe('')
  })

  it('keeps the previous reply when the next run fails', async () => {
    let attempt = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        attempt += 1
        if (attempt === 1) {
          return {
            ok: true,
            body: {},
            headers: { get: () => 'application/json' },
            json: async () => ({
              success: true,
              output: { content: AGENT_REPLY, model: 'gpt-6-luna' },
            }),
          }
        }
        return {
          ok: false,
          status: 500,
          body: {},
          headers: { get: () => '' },
          text: async () => 'The run failed',
        }
      })
    )

    const { store } = await mountRecipe('master-detail-document')
    const box = screen.getByRole('textbox', { name: 'Ask anything…' })
    fireEvent.change(box, { target: { value: 'what is a bond' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    await waitFor(() => expect(screen.getAllByText(AGENT_REPLY)).toHaveLength(1))

    fireEvent.change(box, { target: { value: 'try again' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    await waitFor(() =>
      expect((store.getSnapshot() as { run: { status: string } }).run.status).toBe('error')
    )

    const messages = (
      store.getSnapshot() as { ui: { messages: Array<{ role: string; text: string }> } }
    ).ui.messages
    const assistantReplies = messages.filter(
      (message) => message.role === 'assistant' && message.text === AGENT_REPLY
    )
    expect(assistantReplies).toHaveLength(1)
  })
})

describe('storefront recipe', () => {
  it('narrows the product grid when a filter changes', async () => {
    const { store } = await mountRecipe('shop-storefront')
    act(() => store.set('/ui/page', 'products'))
    expect(await screen.findByText('Noise-Cancelling Headphones')).toBeInTheDocument()
    expect(screen.getByText('Running Shoes')).toBeInTheDocument()

    act(() => store.set('/filters/category', 'sports'))
    await waitFor(() => expect(screen.queryByText('Noise-Cancelling Headphones')).toBeNull())
    expect(screen.getByText('Running Shoes')).toBeInTheDocument()

    act(() => store.set('/filters/price', 1000))
    await waitFor(() => expect(screen.queryByText('Running Shoes')).toBeNull())
    expect(screen.getByText('Studio Yoga Mat')).toBeInTheDocument()
  })
})

const MAX_BUTTONS = 30

/** Re-picking the choice already shown is a correct no-op. */
function isCurrentChoice(button: HTMLElement): boolean {
  return (
    button.getAttribute('aria-selected') === 'true' ||
    (button.getAttribute('aria-current') ?? 'false') !== 'false' ||
    button.getAttribute('aria-pressed') === 'true'
  )
}

describe.each(A2UI_RECIPE_META.map((entry) => [entry.id] as const))('recipe %s', (id) => {
  it('every button runs an action, writes state or changes the page', async () => {
    const { view } = await mountRecipe(id)
    const count = Math.min(
      MAX_BUTTONS,
      view.container.querySelectorAll('button:not([disabled])').length
    )
    cleanup()
    const dead: string[] = []
    for (let index = 0; index < count; index++) {
      calls = []
      const { view: fresh, store } = await mountRecipe(id)
      const button =
        fresh.container.querySelectorAll<HTMLButtonElement>('button:not([disabled])')[index]
      if (!button || isCurrentChoice(button)) {
        cleanup()
        continue
      }
      const label =
        button.getAttribute('aria-label') || button.textContent?.trim() || `button ${index}`
      const stateBefore = JSON.stringify(store.getSnapshot())
      const domBefore = document.body.innerHTML
      fireEvent.click(button)
      await settle()
      const acted =
        calls.length > 0 ||
        JSON.stringify(store.getSnapshot()) !== stateBefore ||
        document.body.innerHTML !== domBefore
      if (!acted) dead.push(label)
      cleanup()
    }
    expect(dead).toEqual([])
  }, 60_000)
})
