/** @vitest-environment jsdom */
import { createStateStore } from '@json-render/core'
import { JSONUIProvider, Renderer } from '@json-render/react'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'

type Spec = { root: string; elements: Record<string, unknown> }

async function mount(spec: Spec, state: Record<string, unknown> = {}) {
  const store = createStateStore({
    ui: {},
    selection: {},
    form: {},
    filters: {},
    data: {},
    run: { status: 'idle' },
    ...state,
  })
  const handlers = buildHandlers(
    () => () => undefined,
    () => store.getSnapshot()
  )
  const view = render(
    <JSONUIProvider store={store} registry={registry} handlers={handlers}>
      <Renderer spec={spec as never} registry={registry} />
    </JSONUIProvider>
  )
  await waitFor(
    () => expect(view.container.querySelector('[aria-hidden="true"].h-16')).toBeNull(),
    { timeout: 5000 }
  )
  return { view, store }
}

const TODOS = [
  { id: 't1', title: 'Ship onboarding', assignee: 'Priya', dueDate: '2026-12-12' },
  { id: 't2', title: 'Fix retries', assignee: 'Marcus', dueDate: '2026-12-09' },
]

describe('data_table_sortable', () => {
  it('fills cells when headers are labels for camelCase row keys', async () => {
    await mount(
      {
        root: 't',
        elements: {
          t: {
            type: 'data_table_sortable',
            props: { headers: ['Title', 'Due Date'], rows: { $state: '/data/todos' } },
          },
        },
      },
      { data: { todos: TODOS } }
    )
    expect(await screen.findByText('2026-12-12')).toBeInTheDocument()
    expect(screen.getByText('Ship onboarding')).toBeInTheDocument()
  })

  it('hides the current rows while a run is in progress', async () => {
    const { view } = await mount(
      {
        root: 't',
        elements: {
          t: {
            type: 'data_table_sortable',
            props: {
              columns: [{ key: 'title', label: 'Title' }],
              rows: { $state: '/data/todos' },
            },
          },
        },
      },
      { data: { todos: TODOS }, run: { status: 'running' } }
    )
    expect(within(view.container).queryByText('Ship onboarding')).toBeNull()
  })

  it("row action writes the row to selection and runs the spec's handler for that action", async () => {
    const { store } = await mount(
      {
        root: 't',
        elements: {
          t: {
            type: 'data_table_sortable',
            props: {
              columns: [{ key: 'title', label: 'Title' }],
              rows: { $state: '/data/todos' },
              selection: { $bindState: '/selection/todo' },
              row_actions: [{ id: 'edit', label: 'Edit' }],
            },
            on: {
              edit: { action: 'setState', params: { statePath: '/ui/editOpen', value: true } },
            },
          },
        },
      },
      { data: { todos: TODOS } }
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Edit t2' }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const state = store.getSnapshot() as {
      selection: { todo?: { id: string } }
      ui: { editOpen?: boolean }
    }
    expect(state.selection.todo?.id).toBe('t2')
    expect(state.ui.editOpen).toBe(true)
  })
})

describe('data_table_sortable row actions outside the declared events', () => {
  it('emit the generic action event and write the action id', async () => {
    const { store } = await mount(
      {
        root: 't',
        elements: {
          t: {
            type: 'data_table_sortable',
            props: {
              columns: [{ key: 'title', label: 'Title' }],
              rows: { $state: '/data/todos' },
              selection: { $bindState: '/selection/todo' },
              action: { $bindState: '/ui/rowAction' },
              row_actions: [{ id: 'assign', label: 'Assign' }],
            },
            on: {
              action: { action: 'setState', params: { statePath: '/ui/handled', value: true } },
            },
          },
        },
      },
      { data: { todos: TODOS } }
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Assign t1' }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const state = store.getSnapshot() as { ui: { rowAction?: string; handled?: boolean } }
    expect(state.ui.rowAction).toBe('assign')
    expect(state.ui.handled).toBe(true)
  })
})

describe('modal', () => {
  const spec: Spec = {
    root: 'm',
    elements: {
      m: {
        type: 'modal',
        props: { title: 'Edit task', trigger: false, open: { $bindState: '/ui/editOpen' } },
        children: ['body'],
      },
      body: { type: 'text_block', props: { text: 'Edit form' } },
    },
  }

  it('renders a trigger button by default', async () => {
    const withTrigger = structuredClone(spec)
    const modal = withTrigger.elements.m as { props: Record<string, unknown> }
    modal.props = { title: 'Edit task', open: { $bindState: '/ui/editOpen' } }
    await mount(withTrigger)
    expect(screen.getByRole('button', { name: 'Edit task' })).toBeInTheDocument()
  })

  it('renders no trigger button when trigger is false', async () => {
    const { view } = await mount(spec)
    expect(view.container.querySelectorAll('button')).toHaveLength(0)
  })

  it('renders no trigger button when trigger_label is empty', async () => {
    const empty = structuredClone(spec)
    const modal = empty.elements.m as { props: Record<string, unknown> }
    modal.props = { title: 'Edit task', trigger_label: '', open: { $bindState: '/ui/editOpen' } }
    const { view } = await mount(empty)
    expect(view.container.querySelectorAll('button')).toHaveLength(0)
  })

  it('opens from bound state with no trigger', async () => {
    await mount(spec, { ui: { editOpen: true } })
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Edit form')).toBeInTheDocument()
  })
})
