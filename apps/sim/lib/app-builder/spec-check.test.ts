import type { Spec } from '@json-render/core'
import { describe, expect, it } from 'vitest'
import { initialLoads } from './initial-load'
import {
  dedupeSharedChildren,
  fixActionRows,
  fixChrome,
  fixEventNames,
  readInteractionIssues,
  readSpecIssues,
} from './spec-check'

function spec(
  elements: Record<string, unknown>,
  state?: Record<string, unknown>,
  pageChildren = Object.keys(elements)
): Spec {
  return {
    root: 'page',
    elements: {
      page: { type: 'columns', props: { items: [] }, children: pageChildren },
      ...elements,
    },
    state,
  } as Spec
}

const issuesOf = (value: Spec) => readInteractionIssues(value)
const SET_X = { action: 'setState', params: { statePath: '/ui/x', value: 1 } }

describe('dedupeSharedChildren', () => {
  it('copies a shared edit form into each drawer', () => {
    const { spec: fixed } = dedupeSharedChildren(
      spec(
        {
          today: {
            type: 'modal',
            props: { title: 'Edit Task', presentation: 'drawer', trigger: false },
            children: ['edit-row'],
          },
          upcoming: {
            type: 'modal',
            props: { title: 'Edit Task', presentation: 'drawer', trigger: false },
            children: ['edit-row'],
          },
          'edit-row': { type: 'columns', props: { items: [] }, children: ['edit-title'] },
          'edit-title': {
            type: 'form_input',
            props: { label: 'Title', value: { $bindState: '/selection/task/title' } },
          },
        },
        undefined,
        ['today', 'upcoming']
      )
    )
    expect(fixed.elements.today?.children).toEqual(['edit-row'])
    expect(fixed.elements.upcoming?.children).toEqual(['upcoming__edit-row'])
    expect(fixed.elements['upcoming__edit-row']?.children).toEqual(['upcoming__edit-title'])
    expect(fixed.elements['upcoming__edit-title']?.props).toMatchObject({
      value: { $bindState: '/selection/task/title' },
    })
  })
})

describe('readInteractionIssues', () => {
  it('flags an on key the atom never emits', () => {
    const issues = issuesOf(
      spec({ save: { type: 'ripple_button', props: { label: 'Save' }, on: { click: SET_X } } })
    )
    expect(
      issues.some((issue) => issue.includes('elements.save.on.click') && issue.includes('"press"'))
    ).toBe(true)
  })

  it('flags a handler on an atom that emits nothing', () => {
    const issues = issuesOf(
      spec({ note: { type: 'text_block', props: { text: 'Hi' }, on: { press: SET_X } } })
    )
    expect(issues.some((issue) => issue.includes('elements.note.on.press'))).toBe(true)
  })

  it('flags a button with no on handler', () => {
    const issues = issuesOf(spec({ save: { type: 'ripple_button', props: { label: 'Save' } } }))
    expect(issues.some((issue) => issue.startsWith('elements.save:'))).toBe(true)
  })

  it('accepts a button that is a link', () => {
    expect(
      issuesOf(
        spec({ docs: { type: 'cta_button', props: { label: 'Docs', url: 'https://example.com' } } })
      )
    ).toEqual([])
  })

  it('flags an input whose value is not bound to state', () => {
    const issues = issuesOf(
      spec({ due: { type: 'form_date_picker', props: { label: 'Due date', name: 'dueDate' } } })
    )
    expect(
      issues.some((issue) => issue.includes('elements.due') && issue.includes('$bindState'))
    ).toBe(true)
  })

  it('flags a trigger-less modal that nothing opens', () => {
    const issues = issuesOf(
      spec({
        edit: {
          type: 'modal',
          props: { title: 'Edit', trigger: false, open: { $bindState: '/ui/editOpen' } },
          children: [],
        },
      })
    )
    expect(
      issues.some((issue) => issue.includes('elements.edit') && issue.includes('/ui/editOpen'))
    ).toBe(true)
  })

  it('flags a $state read of a path nothing writes', () => {
    const issues = issuesOf(
      spec({ name: { type: 'text_block', props: { text: { $state: '/selection/todo/title' } } } })
    )
    expect(issues.some((issue) => issue.includes('/selection/todo/title'))).toBe(true)
  })

  it('accepts a read of state an endpoint watch handler fills', () => {
    const issues = issuesOf(
      spec({
        rows: {
          type: 'data_table_sortable',
          props: { headers: ['name'], rows: { $state: '/data/lines' } },
          watch: {
            '/filters/q': {
              action: 'runEndpoint',
              params: { endpoint: 'list', target: '/data/lines' },
            },
          },
        },
        q: { type: 'form_input', props: { label: 'Search', value: { $bindState: '/filters/q' } } },
      })
    )
    expect(issues).toEqual([])
  })

  it('accepts a wired CRUD flow: a row action writes selection and opens a trigger-less drawer', () => {
    const spec_ = spec(
      {
        table: {
          type: 'data_table_sortable',
          props: {
            columns: [{ key: 'title', label: 'Title' }],
            rows: { $state: '/data/todos' },
            selection: { $bindState: '/selection/todo' },
            row_actions: [{ id: 'edit', label: 'Edit' }],
          },
          on: { edit: { action: 'setState', params: { statePath: '/ui/editOpen', value: true } } },
        },
        drawer: {
          type: 'modal',
          props: {
            title: 'Edit',
            presentation: 'drawer',
            trigger: false,
            open: { $bindState: '/ui/editOpen' },
          },
          children: ['title', 'save'],
        },
        title: {
          type: 'form_input',
          props: { label: 'Title', value: { $bindState: '/selection/todo/title' } },
        },
        save: {
          type: 'ripple_button',
          props: { label: 'Save' },
          on: { press: { action: 'runEndpoint', params: { endpoint: 'update' } } },
        },
        heading: { type: 'text_block', props: { text: { $state: '/selection/todo/title' } } },
      },
      { data: { todos: [] }, ui: { editOpen: false } },
      ['table', 'drawer', 'heading']
    )
    expect(issuesOf(spec_)).toEqual([])
    expect(readSpecIssues(spec_)).toEqual([])
  })
})

describe('dead controls and local CRUD', () => {
  const EXPENSES = {
    data: { expenses: [{ id: 'e1', title: 'Lunch', amount: 250, date: '2026-12-02' }] },
  }
  const MONTH = {
    type: 'form_select',
    props: { label: 'Month', options: ['2026-12'], value: { $bindState: '/ui/month' } },
  }

  it('accepts a sort select the table binds', () => {
    const issues = issuesOf(
      spec(
        {
          sort: {
            type: 'form_select',
            props: { label: 'Sort', options: ['due_date'], value: { $bindState: '/filters/sort' } },
          },
          table: {
            type: 'data_table_sortable',
            props: {
              columns: [{ key: 'title', label: 'Title' }],
              rows: { $state: '/data/tasks' },
              sort: { $bindState: '/filters/sort' },
            },
          },
        },
        { data: { tasks: [] } }
      )
    )
    expect(issues).toEqual([])
  })

  it('flags a month picker nothing reads', () => {
    const issues = issuesOf(
      spec(
        {
          month: MONTH,
          total: { type: 'metric_row', props: { metrics: [{ label: 'Total', value: '₹22,450' }] } },
        },
        EXPENSES
      )
    )
    expect(issues).toEqual([
      expect.stringContaining('elements.month: form_select writes /ui/month, but nothing reads it'),
    ])
  })

  it('accepts a month picker that drives a computed total', () => {
    const total = {
      type: 'metric_row',
      props: {
        metrics: [
          {
            label: 'Total',
            value: {
              $computed: 'sumRows',
              args: {
                field: 'amount',
                rows: {
                  $computed: 'filterRows',
                  args: {
                    rows: { $state: '/data/expenses' },
                    where: { date: { startsWith: { $state: '/ui/month' } } },
                  },
                },
              },
            },
          },
        ],
      },
    }
    expect(issuesOf(spec({ month: MONTH, total }, EXPENSES))).toEqual([])
  })

  it('flags an edit drawer whose Save never writes the row back', () => {
    const issues = issuesOf(
      spec(
        {
          amount: {
            type: 'form_input',
            props: { label: 'Amount', value: { $bindState: '/selection/expense/amount' } },
          },
          save: { type: 'ripple_button', props: { label: 'Save' }, on: { press: SET_X } },
        },
        { selection: { expense: null } }
      )
    )
    expect(issues).toEqual([
      expect.stringContaining('edits to /selection/expense/amount are never saved'),
    ])
  })

  it('accepts an edit drawer saved with saveRow', () => {
    const saveRow = {
      action: 'saveRow',
      params: { statePath: '/data/expenses', value: { $state: '/selection/expense' } },
    }
    const issues = issuesOf(
      spec(
        {
          amount: {
            type: 'form_input',
            props: { label: 'Amount', value: { $bindState: '/selection/expense/amount' } },
          },
          save: { type: 'ripple_button', props: { label: 'Save' }, on: { press: saveRow } },
        },
        { selection: { expense: null }, ...EXPENSES }
      )
    )
    expect(issues).toEqual([])
  })

  it('flags removeState with $index outside a repeat', () => {
    const remove = {
      action: 'removeState',
      params: { statePath: '/data/expenses', index: { $index: true } },
    }
    const issues = issuesOf(
      spec(
        { del: { type: 'ripple_button', props: { label: 'Delete' }, on: { press: remove } } },
        EXPENSES
      )
    )
    expect(issues).toEqual([
      expect.stringContaining('removeState with $index only works inside a repeat'),
    ])
  })
})

describe('page layout', () => {
  const tab = {
    type: 'tab_group',
    props: {
      options: [
        { value: 'dashboard', label: 'Dashboard' },
        { value: 'transactions', label: 'Transactions' },
      ],
      value: { $bindState: '/ui/page' },
    },
    children: ['page-dashboard', 'page-transactions'],
  }
  const pages = {
    'page-dashboard': { type: 'columns', props: { items: [] }, children: [] },
    'page-transactions': { type: 'columns', props: { items: [] }, children: [] },
  }

  it('accepts one tab group at the top of the page', () => {
    expect(
      issuesOf(spec({ pages: tab, ...pages }, { ui: { page: 'dashboard' } }, ['pages']))
    ).toEqual([])
  })

  it('flags page tabs buried in a sidebar', () => {
    const issues = issuesOf(
      spec(
        {
          shell: {
            type: 'columns',
            props: { items: [], layout: 'master-detail' },
            children: ['nav', 'main'],
          },
          nav: tab,
          main: { type: 'columns', props: { items: [] }, children: [] },
          ...pages,
        },
        { ui: { page: 'dashboard' } },
        ['shell']
      )
    )
    expect(issues).toEqual([
      expect.stringContaining(
        'elements.shell: nav switch pages from inside a master-detail sidebar'
      ),
    ])
  })

  it('flags pages toggled by hiding them', () => {
    const issues = issuesOf(
      spec(
        {
          'page-dashboard': {
            type: 'columns',
            props: { items: [] },
            visible: { $state: '/ui/page', eq: 'dashboard' },
            children: [],
          },
          'page-transactions': {
            type: 'columns',
            props: { items: [] },
            visible: { $state: '/ui/page', eq: 'transactions' },
            children: [],
          },
        },
        { ui: { page: 'dashboard' } }
      )
    )
    expect(issues).toEqual([expect.stringContaining('shown by hiding the others')])
  })
})

describe('ensureRunFeedback', () => {
  it('adds an error message for a watch load and leaves the results in place', () => {
    const { spec: fixed, fixes } = fixChrome(
      spec({
        table: {
          type: 'data_table_sortable',
          props: { columns: [{ key: 'title', label: 'Title' }], rows: { $state: '/data/tasks' } },
          watch: {
            '/filters/status': {
              action: 'runEndpoint',
              params: { endpoint: 'read', target: '/data/tasks' },
            },
          },
        },
      })
    )
    expect(fixes.some((fix) => fix.includes('run-loading'))).toBe(false)
    expect(fixes.some((fix) => fix.includes('run-error'))).toBe(true)
    expect(fixed.elements['run-loading-table']).toBeUndefined()
    expect(fixed.elements.table).not.toHaveProperty('visible')
    expect(fixed.elements['run-error']).toMatchObject({
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: { $state: '/run/status', eq: 'error' },
    })
    expect(fixed.elements.page?.children).toEqual([
      'run-error',
      'run-status',
      'run-steps',
      'run-thinking',
      'run-live',
      'run-stream-errors',
      'table',
    ])
  })

  it('shows each streamed step and the live answer for a run the spec never mentioned', () => {
    const { spec: fixed, fixes } = fixChrome(
      spec({
        table: {
          type: 'data_table_sortable',
          props: { columns: [{ key: 'title', label: 'Title' }], rows: { $state: '/data/tasks' } },
          watch: {
            '/filters/status': {
              action: 'runEndpoint',
              params: { endpoint: 'read', target: '/data/tasks' },
            },
          },
        },
      })
    )
    expect(fixes.some((fix) => fix.includes('/run/steps'))).toBe(true)
    expect(fixes.some((fix) => fix.includes('/run/live/thinking'))).toBe(true)
    expect(fixes.some((fix) => fix.includes('/run/live/content'))).toBe(true)
    expect(fixes.some((fix) => fix.includes('/run/streamErrorText'))).toBe(true)
    expect(fixed.elements['run-steps']).toMatchObject({
      type: 'steps',
      props: { items: { $state: '/run/steps' } },
      visible: { $state: '/run/steps/0' },
    })
    expect(fixed.elements['run-thinking']).toMatchObject({
      type: 'expandable_text',
      props: { summary: 'Reasoning', details: { $state: '/run/live/thinking' } },
      visible: { $state: '/run/live/thinking' },
    })
    expect(fixed.elements['run-live']).toMatchObject({
      type: 'text_callout',
      props: { description: { $state: '/run/live/content' } },
      visible: { $state: '/run/live/content' },
    })
    expect(fixed.elements['run-stream-errors']).toMatchObject({
      type: 'inline_feedback_message',
      props: { type: 'warning', message: { $state: '/run/streamErrorText' } },
      visible: { $state: '/run/streamErrorText' },
    })
  })

  it('does not add a second error row when the spec already has one', () => {
    const { spec: fixed, fixes } = fixChrome(
      spec(
        {
          'run-loading': {
            type: 'loading_skeleton',
            props: { lines: 3 },
            visible: { $state: '/run/status', eq: 'running' },
          },
          'run-error': {
            type: 'inline_feedback_message',
            props: { type: 'error', message: { $state: '/run/error' } },
            visible: { $state: '/run/status', eq: 'error' },
          },
          load: {
            type: 'ripple_button',
            props: { label: 'Load' },
            on: { press: { action: 'runEndpoint', params: { endpoint: 'read' } } },
          },
        },
        undefined,
        ['run-loading', 'run-error', 'load']
      )
    )
    expect(fixes.filter((fix) => /elements\.run-(loading|error)\b/.test(fix))).toEqual([])
    expect(fixed.elements.page?.children).toEqual([
      'run-status',
      'run-steps',
      'run-thinking',
      'run-live',
      'run-stream-errors',
      'run-loading',
      'run-error',
      'load',
    ])
  })

  it('drops the running skeleton when a step timeline is already the progress UI', () => {
    const { spec: fixed } = fixChrome(
      spec(
        {
          progress: {
            type: 'status_timeline',
            props: { title: 'Analysis progress', events: { $state: '/run/steps' } },
            visible: { $state: '/run/status', eq: 'running' },
          },
          loading: {
            type: 'loading_skeleton',
            props: { lines: 4 },
            visible: { $state: '/run/status', eq: 'running' },
          },
          'run-status': {
            type: 'loading_dots',
            props: { label: 'Running…', size: 'sm' },
            visible: { $state: '/run/status', eq: 'running' },
          },
          'run-live': {
            type: 'text_callout',
            props: { variant: 'info', description: { $state: '/run/live/content' } },
            visible: { $state: '/run/status', eq: 'running' },
          },
          'run-stream-errors': {
            type: 'inline_feedback_message',
            props: { type: 'warning', message: { $state: '/run/streamErrorText' } },
            visible: { $state: '/run/status', neq: 'idle' },
          },
          run: {
            type: 'ripple_button',
            props: { label: 'Run' },
            on: { press: { action: 'runEndpoint', params: { endpoint: 'read' } } },
          },
        },
        undefined,
        ['run-status', 'run-live', 'run-stream-errors', 'progress', 'loading', 'run']
      )
    )
    expect(fixed.elements.loading).toBeUndefined()
    expect(fixed.elements.page?.children).not.toContain('loading')
    expect(fixed.elements['run-status']?.visible).toEqual({
      $and: [
        { $state: '/run/status', eq: 'running' },
        { $state: '/run/steps/0', not: true },
      ],
    })
    expect(fixed.elements['run-live']?.visible).toEqual({ $state: '/run/live/content' })
    expect(fixed.elements['run-stream-errors']?.visible).toEqual({
      $state: '/run/streamErrorText',
    })
  })
})

describe('ensureInitialRead', () => {
  it('loads a read that the spec only attached to Refresh', () => {
    const { spec: fixed, fixes } = fixChrome(
      spec({
        refresh: {
          type: 'ripple_button',
          props: { label: 'Refresh' },
          on: {
            press: {
              action: 'runEndpoint',
              params: { endpoint: 'read', target: '/data/tasks-raw' },
            },
          },
        },
      })
    )
    expect(fixes.some((fix) => fix.includes('watch read'))).toBe(true)
    expect(initialLoads(fixed)).toEqual([
      { endpoint: 'read', target: '/data/tasks-raw', input: undefined },
    ])
  })

  it('leaves a composer send on the composer', () => {
    const { spec: fixed, fixes } = fixChrome(
      spec({
        composer: {
          type: 'chat_composer',
          props: { value: { $bindState: '/ui/draft' } },
          on: {
            send: {
              action: 'runEndpoint',
              params: {
                target: '/data/result',
                input: { prompt: { $state: '/ui/draft' } },
              },
            },
          },
        },
      })
    )
    expect(fixes.some((fix) => fix.includes('watch read'))).toBe(false)
    expect(initialLoads(fixed)).toEqual([])
  })
})

describe('fixChrome', () => {
  it('lifts a sidebar of page tabs into a top tab bar and lines the header controls up', () => {
    const { spec: fixed, fixes } = fixChrome(
      spec(
        {
          shell: {
            type: 'columns',
            props: { items: [], layout: 'sidebar-left' },
            children: ['sidebar', 'main'],
          },
          sidebar: {
            type: 'columns',
            props: { items: [], layout: 'panel', height: '960px' },
            children: ['logo', 'month', 'nav'],
          },
          logo: { type: 'page_header', props: { title: 'SpendWise' } },
          month: {
            type: 'form_select',
            props: { label: 'View Month', value: { $bindState: '/ui/month' } },
          },
          nav: {
            type: 'tab_group',
            props: {
              options: [{ value: 'dashboard', label: 'Dashboard' }],
              value: { $bindState: '/ui/page' },
            },
            children: ['dashboard-page'],
          },
          'dashboard-page': {
            type: 'columns',
            props: { items: [] },
            visible: { $state: '/ui/page', eq: 'dashboard' },
            children: ['add'],
          },
          add: {
            type: 'modal',
            props: { title: 'Add Expense', trigger_label: 'Add Expense' },
            children: [],
          },
          main: { type: 'columns', props: { items: [] }, children: ['nav'] },
        },
        { ui: { page: 'dashboard', month: '2026-12' } },
        ['shell']
      )
    )
    expect(fixes.some((fix) => fix.includes('Moved nav out of the sidebar-left sidebar'))).toBe(
      true
    )
    const shell = fixed.elements.shell
    expect(shell?.props).not.toHaveProperty('layout')
    expect(shell?.children).toEqual(['shell-bar', 'nav'])
    const actions = fixed.elements['shell-actions']
    expect(actions?.props).toMatchObject({ layout: 'row', align: 'end' })
    expect(actions?.children).toEqual(['month'])
    expect(fixed.elements['dashboard-page']).not.toHaveProperty('visible')
  })

  it('keeps one app banner and turns the header inside a tab into a pane', () => {
    const { spec: fixed } = fixChrome(
      spec(
        {
          app: { type: 'page_header', props: { title: 'KeywordIQ', subtitle: 'Keyword research' } },
          pages: {
            type: 'tab_group',
            props: {
              options: [{ value: 'results', label: 'Results' }],
              value: { $bindState: '/ui/page' },
            },
            children: ['results'],
          },
          results: {
            type: 'columns',
            props: { items: [], layout: 'row' },
            children: ['run', 'export'],
          },
          run: {
            type: 'page_header',
            props: { title: 'qwe — Keyword Research', icon: 'bar-chart-3' },
          },
          hero: { type: 'gradient_hero', props: { title: 'KeywordIQ' } },
          export: {
            type: 'ripple_button',
            props: { label: 'Export CSV', variant: 'secondary' },
            on: { press: SET_X },
          },
        },
        { ui: { page: 'results' } },
        ['app', 'hero', 'pages']
      )
    )
    expect(fixed.elements.app?.props).not.toHaveProperty('variant')
    expect(fixed.elements.run?.props).toMatchObject({ variant: 'pane' })
    expect(fixed.elements.page?.children).not.toContain('hero')
  })

  it('aligns a field and a button, and demotes supporting buttons', () => {
    const { spec: fixed } = fixChrome(
      spec(
        {
          header: {
            type: 'columns',
            props: { items: [], layout: 'row', align: 'center' },
            children: ['month', 'refresh', 'add'],
          },
          month: {
            type: 'form_select',
            props: { label: 'View Month', value: { $bindState: '/filters/month' } },
          },
          refresh: { type: 'ripple_button', props: { label: 'Refresh' }, on: { press: SET_X } },
          add: { type: 'ripple_button', props: { label: 'Add Expense' }, on: { press: SET_X } },
          back: { type: 'ripple_button', props: { label: 'Back' }, on: { press: SET_X } },
        },
        { filters: { month: '2026-12' } }
      )
    )
    expect(fixed.elements.header?.props).toMatchObject({ align: 'end' })
    expect(fixed.elements.refresh?.props).toMatchObject({ variant: 'secondary' })
    expect(fixed.elements.add?.props).not.toHaveProperty('variant')
    expect(fixed.elements.back?.props).toMatchObject({ variant: 'tertiary' })
  })
})

describe('listed actions', () => {
  it('flags a listed header action with no handler', () => {
    const issues = readInteractionIssues(
      spec(
        {
          head: {
            type: 'chat_header',
            props: { name: 'Chat', actions: ['search', 'info'] },
            on: { info: SET_X },
          },
        },
        undefined,
        ['head']
      )
    )
    expect(issues).toEqual([
      expect.stringContaining('"search" renders a button with no on.search handler'),
    ])
  })
})

describe('fixActionRows', () => {
  const buttons = {
    refresh: { type: 'ripple_button', props: { label: 'Refresh' }, on: { press: SET_X } },
    add: { type: 'modal', props: { title: 'New task', trigger_label: 'New task' }, children: [] },
  }

  it('lays out a layout-less group of buttons as a row', () => {
    const { spec: fixed } = fixActionRows(
      spec(
        {
          toolbar: { type: 'columns', props: { items: [] }, children: ['refresh', 'add'] },
          ...buttons,
        },
        undefined,
        ['toolbar']
      )
    )
    expect((fixed.elements.toolbar?.props as { layout?: string }).layout).toBe('row')
  })

  it('leaves a group that mixes buttons and content stacked', () => {
    const { fixes } = fixActionRows(
      spec(
        {
          group: { type: 'columns', props: { items: [] }, children: ['refresh', 'note'] },
          note: { type: 'text_block', props: { text: 'Hi' } },
          ...buttons,
        },
        undefined,
        ['group']
      )
    )
    expect(fixes).toEqual([])
  })

  it('leaves an explicit layout alone', () => {
    const { fixes } = fixActionRows(
      spec(
        {
          toolbar: { type: 'columns', props: { items: [], cols: 2 }, children: ['refresh', 'add'] },
          ...buttons,
        },
        undefined,
        ['toolbar']
      )
    )
    expect(fixes).toEqual([])
  })
})

describe('fixEventNames', () => {
  it('renames a click handler to the press event the atom emits', () => {
    const { spec: fixed, fixes } = fixEventNames(
      spec({ save: { type: 'ripple_button', props: { label: 'Save' }, on: { click: SET_X } } })
    )
    const save = fixed.elements.save as { on?: Record<string, unknown> }
    expect(Object.keys(save.on ?? {})).toEqual(['press'])
    expect(fixes).toHaveLength(1)
    expect(issuesOf(fixed)).toEqual([])
  })

  it('leaves an event with no safe synonym for the repair turn', () => {
    expect(
      fixEventNames(
        spec({ save: { type: 'ripple_button', props: { label: 'Save' }, on: { hover: SET_X } } })
      ).fixes
    ).toEqual([])
  })
})
