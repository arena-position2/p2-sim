/**
 * App recipes ported from the A2UI catalog repo's wired surfaces (payloads/*.json, MIT), written as json-render
 * JSONL patches over A2UI atoms only. A2UI's wiring maps onto json-render like this: a ValueStore with
 * onChange is a `$bindState` on `/form`, a sheet query is `runEndpoint` with a `target` under `/data`, an
 * action's isPending / isError / isSuccess is a `visible` on `/run/status`, and a StepNavigator is `/ui/step`.
 * Each recipe passes readSpecIssues as written. Copy the matching product screen, rename endpoints, fields and
 * state keys to the PRD & APIs, and drop any part the PRD does not ask for. When no product screen matches,
 * build the layout from catalog atoms. Always keep the tabbed shell: a header, then one tab_group.
 */

type Element = Record<string, unknown>

/** Serializes one recipe: a description line, the root pointer, then one add-patch per element. The first key is the root. */
function recipe(
  description: string,
  elements: Record<string, Element>,
  state?: Record<string, unknown>
): string {
  const [rootKey] = Object.keys(elements)
  const stateLines = state
    ? Object.entries(state).map(([path, value]) =>
        JSON.stringify({ op: 'add', path: `/state/${path}`, value })
      )
    : []
  return [
    description,
    JSON.stringify({ op: 'add', path: '/root', value: rootKey }),
    ...Object.entries(elements).map(([key, value]) =>
      JSON.stringify({ op: 'add', path: `/elements/${key}`, value })
    ),
    ...stateLines,
  ].join('\n')
}

const RUNNING = { $state: '/run/status', eq: 'running' }
const FAILED = { $state: '/run/status', eq: 'error' }
const DONE = { $state: '/run/status', eq: 'done' }

const CRUD_TABLE = recipe(
  'Recipe 1, CRUD table: a page_header, one tab, then a toolbar and a live record table with Edit and Delete on every row, a create drawer, an edit drawer prefilled from the clicked row, and a delete confirmation (A2UI payloads/standup-log.json and expenses-demo.json). Use for to-do lists, tasks, tickets, requests, expenses, orders, inventory, leads and any record list with create, update and delete. Endpoint names list/create/update/delete are samples: rewrite them to the listed endpoints. When only one execute curl exists, Refresh calls that curl and create/edit/delete stay only if that workflow actually performs them:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['header', 'pages'],
    },
    pages: {
      type: 'tab_group',
      props: {
        options: [{ value: 'tasks', label: 'Tasks', icon: 'clipboard-list' }],
        value: { $bindState: '/ui/page' },
      },
      children: ['tasks'],
    },
    tasks: {
      type: 'columns',
      props: { items: [] },
      children: ['toolbar', 'failed', 'loading', 'entries', 'edit-drawer', 'delete-confirm'],
    },
    header: {
      type: 'page_header',
      props: {
        title: 'Team Tasks',
        subtitle: 'Everything the team is working on.',
        icon: 'clipboard-list',
      },
    },
    toolbar: {
      type: 'columns',
      props: { items: [], layout: 'row', justify: 'between', align: 'center', gap: '0.75rem' },
      children: ['search', 'toolbar-right'],
    },
    search: {
      type: 'form_input',
      props: {
        type: 'search',
        name: 'search',
        placeholder: 'Search tasks',
        value: { $bindState: '/filters/search' },
      },
    },
    refresh: {
      type: 'ripple_button',
      props: { label: 'Refresh', icon: 'refresh-cw', variant: 'secondary' },
      on: {
        press: {
          action: 'runEndpoint',
          params: { endpoint: 'list', target: '/data/entries' },
        },
      },
    },
    'toolbar-right': {
      type: 'columns',
      props: { items: [], layout: 'row', align: 'center', gap: '0.5rem' },
      children: ['refresh', 'filter', 'create-drawer'],
    },
    filter: {
      type: 'modal',
      props: {
        title: 'Filter',
        presentation: 'popover',
        trigger_label: 'Filter',
        trigger_icon: 'sliders-horizontal',
        trigger_variant: 'secondary',
      },
      children: ['status-filter'],
    },
    'status-filter': {
      type: 'form_select',
      props: {
        label: 'Status',
        name: 'status',
        options: ['All', 'To do', 'In progress', 'Done'],
        value: { $bindState: '/filters/status' },
      },
    },
    'create-drawer': {
      type: 'modal',
      props: {
        title: 'New task',
        presentation: 'drawer',
        trigger_label: 'New task',
        trigger_icon: 'plus',
        open: { $bindState: '/ui/createOpen' },
      },
      children: ['new-title', 'new-owner', 'new-status', 'create'],
    },
    'new-title': {
      type: 'form_input',
      props: {
        label: 'Title',
        name: 'title',
        placeholder: 'What needs doing?',
        value: { $bindState: '/form/title' },
      },
    },
    'new-owner': {
      type: 'form_input',
      props: {
        label: 'Owner',
        name: 'owner',
        placeholder: 'Who owns it?',
        value: { $bindState: '/form/owner' },
      },
    },
    'new-status': {
      type: 'form_select',
      props: {
        label: 'Status',
        name: 'status',
        options: ['To do', 'In progress', 'Done'],
        value: { $bindState: '/form/status' },
      },
    },
    create: {
      type: 'ripple_button',
      props: { label: 'Create task', full_width: true },
      on: {
        press: [
          { action: 'runEndpoint', params: { endpoint: 'create' } },
          {
            action: 'runEndpoint',
            params: { endpoint: 'list', target: '/data/entries' },
          },
          {
            action: 'setState',
            params: { statePath: '/ui/createOpen', value: false },
          },
        ],
      },
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
    loading: {
      type: 'loading_skeleton',
      props: { lines: 3 },
      visible: RUNNING,
    },
    entries: {
      type: 'data_table_sortable',
      props: {
        columns: [
          { key: 'title', label: 'Title' },
          { key: 'owner', label: 'Owner' },
          { key: 'status', label: 'Status' },
          { key: 'due_date', label: 'Due Date', type: 'date' },
        ],
        rows: { $state: '/data/entries' },
        selection: { $bindState: '/selection/entry' },
        row_actions: [
          { id: 'edit', label: 'Edit', icon: 'pencil' },
          { id: 'delete', label: 'Delete', icon: 'trash-2', tone: 'danger' },
        ],
        empty_text: 'No tasks yet. Create one with New task.',
      },
      on: {
        edit: {
          action: 'setState',
          params: { statePath: '/ui/editOpen', value: true },
        },
        delete: {
          action: 'setState',
          params: { statePath: '/ui/deleteOpen', value: true },
        },
      },
      watch: {
        '/filters/search': {
          action: 'runEndpoint',
          params: {
            endpoint: 'list',
            target: '/data/entries',
            input: {
              search: { $state: '/filters/search' },
              status: { $state: '/filters/status' },
            },
          },
        },
        '/filters/status': {
          action: 'runEndpoint',
          params: {
            endpoint: 'list',
            target: '/data/entries',
            input: {
              search: { $state: '/filters/search' },
              status: { $state: '/filters/status' },
            },
          },
        },
      },
    },
    'edit-drawer': {
      type: 'modal',
      props: {
        title: 'Edit task',
        presentation: 'drawer',
        trigger: false,
        open: { $bindState: '/ui/editOpen' },
      },
      children: ['edit-title', 'edit-owner', 'edit-status', 'save'],
    },
    'edit-title': {
      type: 'form_input',
      props: {
        label: 'Title',
        name: 'title',
        value: { $bindState: '/selection/entry/title' },
      },
    },
    'edit-owner': {
      type: 'form_input',
      props: {
        label: 'Owner',
        name: 'owner',
        value: { $bindState: '/selection/entry/owner' },
      },
    },
    'edit-status': {
      type: 'form_select',
      props: {
        label: 'Status',
        name: 'status',
        options: ['To do', 'In progress', 'Done'],
        value: { $bindState: '/selection/entry/status' },
      },
    },
    save: {
      type: 'ripple_button',
      props: { label: 'Save changes', full_width: true },
      on: {
        press: [
          {
            action: 'runEndpoint',
            params: {
              endpoint: 'update',
              input: {
                id: { $state: '/selection/entry/id' },
                title: { $state: '/selection/entry/title' },
                owner: { $state: '/selection/entry/owner' },
                status: { $state: '/selection/entry/status' },
              },
            },
          },
          {
            action: 'runEndpoint',
            params: { endpoint: 'list', target: '/data/entries' },
          },
          {
            action: 'setState',
            params: { statePath: '/ui/editOpen', value: false },
          },
        ],
      },
    },
    'delete-confirm': {
      type: 'modal',
      props: {
        title: 'Delete this task?',
        description: 'This removes it for everyone.',
        trigger: false,
        open: { $bindState: '/ui/deleteOpen' },
        confirm_label: 'Delete',
        close_label: 'Cancel',
      },
      children: ['delete-name'],
      on: {
        press: [
          {
            action: 'runEndpoint',
            params: {
              endpoint: 'delete',
              input: { id: { $state: '/selection/entry/id' } },
            },
          },
          {
            action: 'runEndpoint',
            params: { endpoint: 'list', target: '/data/entries' },
          },
        ],
      },
    },
    'delete-name': {
      type: 'text_block',
      props: { text: { $state: '/selection/entry/title' } },
    },
  }
)

const INCIDENT_ROOM = recipe(
  'Recipe 2, operations room: headline counts, a notify form and the live record table (A2UI payloads/incident-log.json). Use for incident, support, status and monitoring dashboards. Endpoint names summary/list/notify are samples: rewrite them to the listed endpoints. When only one execute curl exists, every call uses that curl:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['hero', 'counts', 'refresh', 'loading', 'comms', 'incidents'],
    },
    hero: {
      type: 'gradient_hero',
      props: {
        title: 'Major Incident Response',
        subtitle: 'Live status for every open incident.',
        badge: 'WAR ROOM',
      },
    },
    counts: {
      type: 'metric_row',
      props: {
        cols: 3,
        metrics: [
          { label: 'Active', value: { $state: '/data/summary/active' } },
          { label: 'Claimed', value: { $state: '/data/summary/claimed' } },
          { label: 'Resolved', value: { $state: '/data/summary/resolved' } },
        ],
      },
    },
    refresh: {
      type: 'ripple_button',
      props: { label: 'Refresh', icon: 'refresh-cw' },
      on: {
        press: [
          {
            action: 'runEndpoint',
            params: { endpoint: 'summary', target: '/data/summary' },
          },
          {
            action: 'runEndpoint',
            params: { endpoint: 'list', target: '/data/incidents' },
          },
        ],
      },
    },
    loading: {
      type: 'loading_skeleton',
      props: { lines: 2 },
      visible: RUNNING,
    },
    comms: {
      type: 'glass_card',
      props: { title: 'Stakeholder comms' },
      children: ['to', 'message', 'sent', 'failed', 'send'],
    },
    to: {
      type: 'form_input',
      props: {
        label: 'To (email)',
        name: 'to',
        type: 'email',
        placeholder: 'ops-leads@example.com',
        value: { $bindState: '/form/to' },
      },
    },
    message: {
      type: 'form_textarea',
      props: {
        label: 'Update message',
        name: 'message',
        rows: 3,
        value: { $bindState: '/form/message' },
      },
    },
    sent: {
      type: 'inline_feedback_message',
      props: { type: 'success', message: 'Update sent.' },
      visible: DONE,
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
    send: {
      type: 'ripple_button',
      props: { label: 'Send stakeholder email' },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'notify' } } },
    },
    incidents: {
      type: 'data_table_sortable',
      props: {
        headers: ['id', 'title', 'severity', 'status', 'owner'],
        rows: { $state: '/data/incidents' },
      },
    },
  }
)

const BUDGET_WIZARD = recipe(
  'Recipe 4, two-step wizard: pick a record, then confirm and submit (A2UI payloads/budget-wizard.json). Use for requests, approvals, bookings and any flow with a choose step and a confirm step. Endpoint names list/submit are samples: rewrite them to the listed endpoints. When only one execute curl exists, list and submit both call that curl:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['heading', 'progress', 'step-pick', 'step-confirm'],
    },
    heading: { type: 'heading', props: { text: 'Budget Request' } },
    progress: {
      type: 'stepper',
      props: {
        steps: [{ label: 'Choose a budget line' }, { label: 'Confirm and submit' }],
        active_index: { $state: '/ui/step' },
      },
    },
    'step-pick': {
      type: 'color_section',
      props: { blocks: [], style: 'tint' },
      visible: { $state: '/ui/step', neq: 1 },
      children: ['search', 'lines', 'next'],
    },
    search: {
      type: 'form_input',
      props: {
        label: 'Search budget lines',
        name: 'search',
        placeholder: 'e.g. Travel',
        value: { $bindState: '/filters/search' },
      },
    },
    lines: {
      type: 'data_table_sortable',
      props: {
        headers: ['code', 'name', 'remaining'],
        rows: { $state: '/data/lines' },
      },
      watch: {
        '/filters/search': {
          action: 'runEndpoint',
          params: {
            endpoint: 'list',
            target: '/data/lines',
            input: { search: { $state: '/filters/search' } },
          },
        },
      },
    },
    next: {
      type: 'ripple_button',
      props: { label: 'Next', icon: 'arrow-right' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 1 },
        },
      },
    },
    'step-confirm': {
      type: 'color_section',
      props: { blocks: [], style: 'tint' },
      visible: { $state: '/ui/step', eq: 1 },
      children: ['line-code', 'amount', 'confirm', 'failed', 'submit', 'back'],
    },
    'line-code': {
      type: 'form_input',
      props: {
        label: 'Budget line code',
        name: 'code',
        value: { $bindState: '/form/code' },
      },
    },
    amount: {
      type: 'form_input',
      props: {
        label: 'Amount (£)',
        name: 'amount',
        type: 'number',
        placeholder: '125.50',
        value: { $bindState: '/form/amount' },
      },
    },
    confirm: {
      type: 'toggle_switch',
      props: {
        label: 'I confirm the details above are correct',
        value: { $bindState: '/form/confirmed' },
      },
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
    submit: {
      type: 'ripple_button',
      props: { label: 'Submit request', full_width: true },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'submit' } } },
    },
    back: {
      type: 'ripple_button',
      props: { label: 'Back', icon: 'arrow-left' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 0 },
        },
      },
    },
  }
)

const REPORT_BRIEF = recipe(
  'Recipe 6, run-then-report: inputs start one run, then a hero, takeaways, a table and a callout show its output (A2UI payloads/feature-priorities.json). Use for research, audits, analyses and any workflow that returns a report:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['header', 'inputs', 'loading', 'failed', 'report'],
    },
    header: {
      type: 'page_header',
      props: {
        title: 'Feature priorities',
        subtitle: 'Compare two products and rank the gaps.',
      },
    },
    inputs: {
      type: 'glass_card',
      props: { title: 'Inputs' },
      children: ['product', 'competitor', 'run'],
    },
    product: {
      type: 'form_input',
      props: {
        label: 'Your product',
        name: 'product',
        placeholder: 'A2UI',
        value: { $bindState: '/form/product' },
      },
    },
    competitor: {
      type: 'form_input',
      props: {
        label: 'Competitor',
        name: 'competitor',
        placeholder: 'Astryx',
        value: { $bindState: '/form/competitor' },
      },
    },
    run: {
      type: 'ripple_button',
      props: { label: 'Run analysis', full_width: true },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'analyze' } } },
    },
    loading: {
      type: 'loading_skeleton',
      props: { lines: 4 },
      visible: RUNNING,
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
    report: {
      type: 'columns',
      props: { items: [] },
      visible: DONE,
      children: ['hero', 'takeaways', 'gaps', 'note'],
    },
    hero: {
      type: 'gradient_hero',
      props: {
        title: {
          $computed: 'pick',
          args: { source: { $state: '/run/output' }, path: 'title' },
        },
        subtitle: {
          $computed: 'pick',
          args: { source: { $state: '/run/output' }, path: 'summary' },
        },
      },
    },
    takeaways: {
      type: 'key_takeaways',
      props: {
        points: {
          $computed: 'pick',
          args: { source: { $state: '/run/output' }, path: 'takeaways' },
        },
      },
    },
    gaps: {
      type: 'data_table_sortable',
      props: {
        headers: ['feature', 'gap', 'priority'],
        rows: {
          $computed: 'pick',
          args: { source: { $state: '/run/output' }, path: 'gaps' },
        },
      },
    },
    note: {
      type: 'callout',
      props: {
        kind: 'info',
        title: 'Recommendation',
        text: {
          $computed: 'pick',
          args: { source: { $state: '/run/output' }, path: 'recommendation' },
        },
      },
    },
  }
)

const MASTER_DETAIL_DOCUMENT = recipe(
  'Recipe 8, assistant chat on one page (AI assistant / ChatGPT / copilot): a page_header, then a tab_group bound to /ui/page. The Chats tab uses columns with layout "sidebar-left" (no fixed height): the left pane (chat-sidebar) holds the search + New chat row and conversation_list; the right pane (thread) holds chat_header, chat_sequence style "document", any optional form inputs in a cols: 2 grid (never layout "row"), and chat_composer. Conversations and messages live under /ui. The thread is filtered by /ui/activeConversation. chat_sequence live is /run/live/content and thinking is /run/live/thinking. Composer attach is on, status is /run/status, and stop calls stopRun. New chat is startChat. Delete chat is deleteChat. When an endpoint exists, drop the sample replies. Composer send pushes the user turn, runs the endpoint into /data/result, and clears the draft and attachments. A watch on /data/result/content appends the assistant turn, so a failed run does not repeat the previous reply. Rename the input key to the endpoint field.',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['header', 'pages'],
    },
    header: {
      type: 'page_header',
      props: { title: 'Assistant', subtitle: 'Ask anything', icon: 'sparkles' },
    },
    pages: {
      type: 'tab_group',
      props: {
        options: [{ value: 'chats', label: 'Chats', icon: 'message-square' }],
        value: { $bindState: '/ui/page' },
      },
      children: ['chats'],
    },
    chats: {
      type: 'columns',
      props: { items: [], layout: 'sidebar-left', gap: '1.25rem' },
      children: ['chat-sidebar', 'thread'],
    },
    'chat-sidebar': {
      type: 'columns',
      props: { items: [], gap: '0.75rem' },
      children: ['chat-bar', 'history-list'],
    },
    'chat-bar': {
      type: 'columns',
      props: {
        items: [],
        layout: 'row',
        justify: 'between',
        align: 'center',
        gap: '0.75rem',
      },
      children: ['sidebar-search', 'chat-bar-actions'],
    },
    'chat-bar-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', align: 'center', gap: '0.5rem' },
      children: ['new-chat-btn', 'delete-chat-btn'],
    },
    'new-chat-btn': {
      type: 'ripple_button',
      props: { label: 'New chat', icon: 'plus', variant: 'secondary' },
      on: { press: { action: 'startChat' } },
    },
    'delete-chat-btn': {
      type: 'ripple_button',
      props: { label: 'Delete', icon: 'trash-2', variant: 'secondary' },
      on: { press: { action: 'deleteChat' } },
    },
    'sidebar-search': {
      type: 'form_input',
      props: {
        name: 'search',
        placeholder: 'Search history',
        value: { $bindState: '/filters/search' },
      },
    },
    'history-list': {
      type: 'conversation_list',
      props: {
        framed: false,
        compact: true,
        hide_avatar: true,
        empty_text: 'No matching chats',
        value: { $bindState: '/ui/activeConversation' },
        items: {
          $computed: 'filterRows',
          args: {
            rows: { $state: '/ui/conversations' },
            search: { $state: '/filters/search' },
            searchFields: ['name', 'last_message'],
          },
        },
      },
    },
    'thread-header': {
      type: 'chat_header',
      props: {
        hide_avatar: true,
        kind: 'assistant',
        name: {
          $computed: 'findRow',
          args: {
            rows: { $state: '/ui/conversations' },
            where: { id: { $state: '/ui/activeConversation' } },
            field: 'name',
            fallback: 'New conversation',
          },
        },
        subtitle: {
          $computed: 'findRow',
          args: {
            rows: { $state: '/ui/conversations' },
            where: { id: { $state: '/ui/activeConversation' } },
            field: 'subtitle',
            fallback: '',
          },
        },
      },
    },
    thread: {
      type: 'columns',
      props: { items: [], gap: '0.75rem' },
      children: ['thread-header', 'thread-messages', 'thread-composer'],
    },
    'thread-loading': {
      type: 'loading_skeleton',
      props: { lines: 3 },
      visible: RUNNING,
    },
    'thread-error': {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
    'thread-messages': {
      type: 'chat_sequence',
      props: {
        style: 'document',
        live: { $state: '/run/live/content' },
        thinking: { $state: '/run/live/thinking' },
        status: { $state: '/run/status' },
        messages: {
          $computed: 'filterRows',
          args: {
            rows: { $state: '/ui/messages' },
            where: { conversationId: { $state: '/ui/activeConversation' } },
          },
        },
      },
      watch: {
        '/data/result/content': {
          action: 'pushState',
          params: {
            statePath: '/ui/messages',
            value: {
              id: { $id: 'msg' },
              conversationId: { $state: '/ui/activeConversation' },
              role: 'assistant',
              sender: 'Assistant',
              text: { $state: '/data/result/content' },
            },
          },
        },
      },
    },
    'thread-composer': {
      type: 'chat_composer',
      props: {
        placeholder: 'Ask anything…',
        model: 'Claude Sonnet',
        attach: true,
        value: { $bindState: '/ui/draft' },
        attachments: { $bindState: '/ui/attachments' },
        status: { $state: '/run/status' },
      },
      on: {
        stop: { action: 'stopRun' },
        send: [
          {
            action: 'pushState',
            params: {
              statePath: '/ui/messages',
              value: {
                id: { $id: 'msg' },
                conversationId: { $state: '/ui/activeConversation' },
                role: 'user',
                sender: 'You',
                text: { $state: '/ui/draft' },
                time: 'Just now',
              },
            },
          },
          {
            action: 'runEndpoint',
            params: {
              target: '/data/result',
              input: { prompt: { $state: '/ui/draft' } },
            },
          },
          {
            action: 'setState',
            params: { statePath: '/ui/draft', value: '' },
          },
          {
            action: 'setState',
            params: { statePath: '/ui/attachments', value: [] },
          },
        ],
      },
    },
  },
  {
    ui: {
      page: 'chats',
      activeConversation: 'chat-1',
      draft: '',
      attachments: [],
      conversations: [
        {
          id: 'chat-1',
          name: 'React Server Components guide',
          subtitle: 'Today · Claude Sonnet',
          last_message: 'Here is how RSC streaming works…',
          group: 'Today',
        },
        {
          id: 'chat-2',
          name: 'SQL query indexing review',
          subtitle: 'Yesterday · Claude Sonnet',
          last_message: 'Add a composite index on (tenant_id, created_at).',
          group: 'Yesterday',
        },
      ],
      messages: [
        {
          id: 'm-1',
          conversationId: 'chat-1',
          role: 'user',
          sender: 'You',
          text: 'Explain when to use React Server Components vs Client Components.',
        },
        {
          id: 'm-2',
          conversationId: 'chat-1',
          role: 'assistant',
          sender: 'Assistant',
          text: '### Default to Server Components\n\nKeep data fetching, secret access, and heavy formatting on the server so zero client bundle is shipped.\n\n- **Server Components:** DB queries, auth checks, static markup\n- **Client Components:** `useState`, event handlers, browser APIs\n\n```tsx\nexport default async function Page() {\n  const rows = await loadRows();\n  return <DataView rows={rows} />;\n}\n```',
          meta: { model: 'Claude Sonnet', tokens: 184, latency_ms: 920 },
        },
        {
          id: 'm-3',
          conversationId: 'chat-2',
          role: 'user',
          sender: 'You',
          text: 'Why is my filtered orders query doing a sequential scan?',
        },
        {
          id: 'm-4',
          conversationId: 'chat-2',
          role: 'assistant',
          sender: 'Assistant',
          text: 'Create a composite B-tree index matching your equality filter first and sort column second:\n\n```sql\nCREATE INDEX CONCURRENTLY idx_orders_tenant_created\n  ON orders (tenant_id, created_at DESC);\n```',
          meta: { model: 'Claude Sonnet', tokens: 126, latency_ms: 680 },
        },
      ],
    },
    filters: { search: '' },
  }
)

export type RecipeMeta = {
  id: string
  shape: string
  intents: string[]
  antiIntents?: string[]
  recipe: string
}

/** Five product screens. Anything else is built from catalog atoms. */
export const A2UI_RECIPE_META: readonly RecipeMeta[] = [
  {
    id: 'report-brief',
    shape: 'run-then-report',
    intents: [
      'report',
      'brief',
      'research',
      'audit',
      'analysis',
      'analyzer',
      'summary',
      'takeaways',
    ],
    recipe: REPORT_BRIEF,
  },
  {
    id: 'master-detail-document',
    shape: 'master-detail-document',
    intents: [
      'chatgpt',
      'claude',
      'ai assistant',
      'ai chat',
      'copilot',
      'llm',
      'prompt',
      'assistant',
      'chatbot',
      'ask ai',
      'chat history',
      'ai conversation',
    ],
    antiIntents: [
      'whatsapp',
      'slack',
      'discord',
      'sms',
      'direct messages',
      'group chat',
      'contacts',
      'team inbox',
    ],
    recipe: MASTER_DETAIL_DOCUMENT,
  },
  {
    id: 'crud-table',
    shape: 'crud-table',
    intents: [
      'standup',
      'todo',
      'to-do',
      'task',
      'tasks',
      'ticket',
      'tickets',
      'log',
      'entry',
      'requests',
      'list',
      'crud',
      'expense',
      'expenses',
      'ledger',
      'order',
      'orders',
      'inventory',
      'crm',
      'leads',
      'table',
      'search',
      'filter',
      'csv',
      'tracker',
      'edit',
      'delete',
      'update',
    ],
    recipe: CRUD_TABLE,
  },
  {
    id: 'budget-wizard',
    shape: 'wizard',
    intents: [
      'wizard',
      'step',
      'steps',
      'approval',
      'approvals',
      'booking',
      'bookings',
      'onboarding',
      'confirm',
      'multi-step',
      'multistep',
    ],
    recipe: BUDGET_WIZARD,
  },
  {
    id: 'incident-room',
    shape: 'ops-dashboard',
    intents: [
      'incident',
      'status',
      'monitoring',
      'ops',
      'operations',
      'dashboard',
      'metrics',
      'alerts',
      'kpi',
      'analytics',
    ],
    recipe: INCIDENT_ROOM,
  },
]

/** App recipes for the five product screens: run-once, chat, records, multi-step, and ops room. */
export const A2UI_RECIPES = A2UI_RECIPE_META.map((entry) => entry.recipe)
