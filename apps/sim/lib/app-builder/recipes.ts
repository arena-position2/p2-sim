/**
 * App recipes ported from the A2UI catalog repo's wired surfaces (payloads/*.json, MIT), written as json-render
 * JSONL patches over A2UI atoms only. A2UI's wiring maps onto json-render like this: a ValueStore with
 * onChange is a `$bindState` on `/form`, a sheet query is `runEndpoint` with a `target` under `/data`, an
 * action's isPending / isError / isSuccess is a `visible` on `/run/status`, and a StepNavigator is `/ui/step`.
 * Each recipe passes readSpecIssues as written. Copy the closest one, rename endpoints, fields and state keys to
 * the PRD & APIs, and drop any part the PRD does not ask for. Always keep the tabbed shell: a header, then one
 * tab_group. Do not copy a sidebar, master-detail, or split layout; stack that content on the active tab.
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
  'Recipe 1, CRUD table: a page_header, one tab, then a toolbar and a live record table with Edit and Delete on every row, a create drawer, an edit drawer prefilled from the clicked row, and a delete confirmation (A2UI payloads/standup-log.json and expenses-demo.json). Use for to-do lists, tasks, tickets, requests, expenses, orders, inventory, leads and any record list with create, update and delete:',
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
  'Recipe 2, operations room: headline counts, a notify form and the live record table (A2UI payloads/incident-log.json). Use for incident, support, status and monitoring dashboards:',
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

const ORDER_CALCULATOR = recipe(
  'Recipe 3, calculator: sliders feed one endpoint and the result shows as formatted text (A2UI payloads/order-calculator.json). Use for quotes, pricing, estimates and any single-run tool with numeric inputs:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['heading', 'quantity', 'price', 'quote', 'loading', 'total', 'failed'],
    },
    heading: { type: 'heading', props: { text: 'Order Calculator' } },
    quantity: {
      type: 'form_slider',
      props: {
        label: 'Quantity',
        name: 'quantity',
        min: 1,
        max: 20,
        step: 1,
        value: { $bindState: '/form/quantity' },
      },
    },
    price: {
      type: 'form_slider',
      props: {
        label: 'Unit price (£)',
        name: 'unitPrice',
        min: 25,
        max: 250,
        step: 25,
        value: { $bindState: '/form/unitPrice' },
      },
    },
    quote: {
      type: 'ripple_button',
      props: { label: 'Get quote', full_width: true },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'quote' } } },
    },
    loading: {
      type: 'loading_skeleton',
      props: { lines: 1 },
      visible: RUNNING,
    },
    total: {
      type: 'inline_feedback_message',
      props: {
        type: 'success',
        message: {
          $computed: 'formatCurrency',
          args: {
            value: {
              $computed: 'pick',
              args: { source: { $state: '/run/output' }, path: 'total' },
            },
            currency: 'GBP',
          },
        },
      },
      visible: DONE,
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
  }
)

const BUDGET_WIZARD = recipe(
  'Recipe 4, two-step wizard: pick a record, then confirm and submit (A2UI payloads/budget-wizard.json). Use for requests, approvals, bookings and any flow with a choose step and a confirm step:',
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

const PLAN_BUILDER = recipe(
  'Recipe 5, option builder: toggles for add-ons and a priced summary (A2UI payloads/booking-plan-wired-demo.json). Use for plans, configurators, settings and preference screens:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['heading', 'base', 'storage', 'support', 'seats', 'price', 'summary', 'failed'],
    },
    heading: { type: 'heading', props: { text: 'Build your plan' } },
    base: {
      type: 'text_block',
      props: { text: 'Base plan, €20/mo, always included.' },
    },
    storage: {
      type: 'toggle_switch',
      props: {
        label: '+50GB storage (+€5/mo)',
        value: { $bindState: '/form/storage' },
      },
    },
    support: {
      type: 'toggle_switch',
      props: {
        label: 'Priority support (+€8/mo)',
        value: { $bindState: '/form/prioritySupport' },
      },
    },
    seats: {
      type: 'toggle_switch',
      props: {
        label: '3 extra team seats (+€15/mo)',
        value: { $bindState: '/form/extraSeats' },
      },
    },
    price: {
      type: 'ripple_button',
      props: { label: 'Price my plan' },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'price' } } },
    },
    summary: {
      type: 'inline_feedback_message',
      props: {
        type: 'success',
        message: {
          $computed: 'formatCurrency',
          args: {
            value: {
              $computed: 'pick',
              args: { source: { $state: '/run/output' }, path: 'monthlyTotal' },
            },
            currency: 'EUR',
          },
        },
      },
      visible: DONE,
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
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

function goPage(page: string) {
  return { action: 'setState', params: { statePath: '/ui/page', value: page } }
}

function shopProduct(props: Record<string, unknown>): Element {
  return {
    type: 'product_card',
    props,
    on: {
      select: goPage('product'),
      press: goPage('cart'),
    },
  }
}

const SHOP_STOREFRONT = recipe(
  'Recipe 7, ecommerce shop storefront: browse products, filter a catalog, manage a cart, apply a coupon, and check out with dummy data. Use for shops, carts, product pages, checkout, coupons, and wishlists:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['header', 'pages'],
    },
    header: {
      type: 'store_header',
      props: {
        brand: 'ShopSphere',
        value: { $bindState: '/ui/page' },
        query: { $bindState: '/form/query' },
        cart_count: 2,
        home_page: 'home',
        cart_page: 'cart',
        account_page: 'account',
        links: [
          { label: 'Home', value: 'home', icon: 'house' },
          { label: 'Products', value: 'products', icon: 'layout-grid' },
          { label: 'Orders', value: 'orders', icon: 'package' },
          { label: 'Wishlist', value: 'wishlist', icon: 'heart' },
        ],
      },
    },
    pages: {
      type: 'tab_group',
      props: {
        options: [
          { value: 'home', label: 'Home', icon: 'house' },
          { value: 'products', label: 'Products', icon: 'layout-grid' },
          { value: 'product', label: 'Product', icon: 'package' },
          { value: 'cart', label: 'Cart', icon: 'shopping-cart' },
          { value: 'checkout', label: 'Checkout', icon: 'credit-card' },
          { value: 'account', label: 'Account', icon: 'user' },
          { value: 'orders', label: 'Orders', icon: 'package' },
          { value: 'wishlist', label: 'Wishlist', icon: 'heart' },
        ],
        value: { $bindState: '/ui/page' },
      },
      children: [
        'page-home',
        'page-products',
        'page-product',
        'page-cart',
        'page-checkout',
        'page-account',
        'page-orders',
        'page-wishlist',
      ],
    },
    'page-home': {
      type: 'columns',
      props: { items: [] },
      children: [
        'hero',
        'categories',
        'trending-label',
        'trending',
        'coupon-label',
        'coupons',
        'footer',
      ],
    },
    hero: {
      type: 'store_hero',
      props: {
        badge: 'Sale up to 50% off',
        title: 'Discover amazing products',
        body: 'Shop electronics, fashion, home, beauty, and sports. Free shipping on orders above ₹999. Use WELCOME10 for 10% off your first order.',
        primary_label: 'Shop Now',
        primary_icon: 'arrow-right',
        secondary_label: 'View Deals',
        secondary_icon: 'tag',
        stats: [
          { value: '500+', label: 'Products' },
          { value: '100+', label: 'Brands' },
          { value: '50K+', label: 'Happy customers' },
          { value: '5', label: 'Categories' },
        ],
      },
      on: { press: goPage('products'), select: goPage('products') },
    },
    categories: {
      type: 'columns',
      props: { items: [], cols: 5, gap: '1rem' },
      children: ['cat-electronics', 'cat-fashion', 'cat-home', 'cat-beauty', 'cat-sports'],
    },
    'cat-electronics': {
      type: 'category_tile',
      props: {
        icon: 'headphones',
        label: 'Electronics',
        count: '8',
        category: 'electronics',
        current: { $state: '/ui/category' },
      },
      on: {
        press: [
          goPage('products'),
          {
            action: 'setState',
            params: { statePath: '/ui/category', value: 'electronics' },
          },
        ],
      },
    },
    'cat-fashion': {
      type: 'category_tile',
      props: {
        icon: 'shirt',
        label: 'Fashion',
        count: '6',
        category: 'fashion',
        current: { $state: '/ui/category' },
      },
      on: {
        press: [
          goPage('products'),
          {
            action: 'setState',
            params: { statePath: '/ui/category', value: 'fashion' },
          },
        ],
      },
    },
    'cat-home': {
      type: 'category_tile',
      props: {
        icon: 'house',
        label: 'Home & Kitchen',
        count: '5',
        category: 'home',
        current: { $state: '/ui/category' },
      },
      on: {
        press: [
          goPage('products'),
          {
            action: 'setState',
            params: { statePath: '/ui/category', value: 'home' },
          },
        ],
      },
    },
    'cat-beauty': {
      type: 'category_tile',
      props: {
        icon: 'sparkles',
        label: 'Beauty',
        count: '4',
        category: 'beauty',
        current: { $state: '/ui/category' },
      },
      on: {
        press: [
          goPage('products'),
          {
            action: 'setState',
            params: { statePath: '/ui/category', value: 'beauty' },
          },
        ],
      },
    },
    'cat-sports': {
      type: 'category_tile',
      props: {
        icon: 'dumbbell',
        label: 'Sports & Fitness',
        count: '4',
        category: 'sports',
        current: { $state: '/ui/category' },
      },
      on: {
        press: [
          goPage('products'),
          {
            action: 'setState',
            params: { statePath: '/ui/category', value: 'sports' },
          },
        ],
      },
    },
    'trending-label': { type: 'heading', props: { text: 'Trending products' } },
    trending: {
      type: 'columns',
      props: { items: [], cols: 4, gap: '1rem' },
      children: ['trend-1', 'trend-2', 'trend-3', 'trend-4'],
    },
    'trend-1': shopProduct({
      title: 'Wireless Noise Cancelling Headphones',
      brand: 'SoundMax',
      price: '₹3,499',
      compare_at_price: '₹4,999',
      discount: '30% off',
      rating: 4.5,
      review_count: 128,
      image_url: 'https://picsum.photos/id/160/800/600',
    }),
    'trend-2': shopProduct({
      title: 'Aluminum Laptop Stand',
      brand: 'Deskline',
      price: '₹1,499',
      compare_at_price: '₹1,999',
      discount: '25% off',
      rating: 4.2,
      review_count: 86,
      image_url: 'https://picsum.photos/id/180/800/600',
    }),
    'trend-3': shopProduct({
      title: 'Everyday Running Shoes',
      brand: 'Fleet',
      price: '₹2,799',
      compare_at_price: '₹3,999',
      discount: '30% off',
      rating: 4.6,
      review_count: 210,
      image_url: 'https://picsum.photos/id/201/800/600',
    }),
    'trend-4': shopProduct({
      title: 'Ceramic Cookware Set',
      brand: 'Hearth',
      price: '₹4,299',
      compare_at_price: '₹5,499',
      discount: '22% off',
      rating: 4.4,
      review_count: 64,
      image_url: 'https://picsum.photos/id/225/800/600',
    }),
    'coupon-label': { type: 'heading', props: { text: 'Coupons and offers' } },
    coupons: {
      type: 'columns',
      props: { items: [], cols: 4, gap: '1rem' },
      children: ['coupon-welcome', 'coupon-save', 'coupon-shop', 'coupon-ship'],
    },
    'coupon-welcome': {
      type: 'coupon_card',
      props: {
        code: 'WELCOME10',
        discount: '10% off',
        minimum: 'Min ₹500',
        maximum: 'Max ₹500',
      },
    },
    'coupon-save': {
      type: 'coupon_card',
      props: {
        code: 'SAVE200',
        discount: '₹200 off',
        minimum: 'Min ₹1,000',
        maximum: 'Max ₹200',
      },
    },
    'coupon-shop': {
      type: 'coupon_card',
      props: {
        code: 'SHOP15',
        discount: '15% off',
        minimum: 'Min ₹2,000',
        maximum: 'Max ₹1,000',
      },
    },
    'coupon-ship': {
      type: 'coupon_card',
      props: {
        code: 'FREESHIP',
        discount: 'Free shipping',
        minimum: 'No minimum',
        maximum: 'Shipping waived',
      },
    },
    footer: {
      type: 'site_footer',
      props: {
        brand: 'ShopSphere',
        note: 'A dummy storefront. Prices, stock, and delivery dates are sample data.',
        value: { $bindState: '/ui/page' },
        columns: [
          {
            title: 'About',
            links: [
              { label: 'About Us', page: 'home' },
              { label: 'Careers', page: 'home' },
            ],
          },
          {
            title: 'Contact',
            links: [
              { label: 'Help center', page: 'account' },
              { label: 'Email us', page: 'account' },
            ],
          },
          {
            title: 'FAQ',
            links: [
              { label: 'Shipping', page: 'home' },
              { label: 'Returns', page: 'orders' },
            ],
          },
          {
            title: 'Policies',
            links: [
              { label: 'Privacy', page: 'home' },
              { label: 'Terms', page: 'home' },
            ],
          },
        ],
      },
    },
    'page-products': {
      type: 'columns',
      props: { items: [] },
      children: ['listing', 'listing-pager'],
    },
    listing: {
      type: 'columns',
      props: { items: [], gap: '1rem' },
      children: ['filters', 'product-grid'],
    },
    filters: {
      type: 'columns',
      props: { items: [] },
      children: [
        'filter-category',
        'filter-brand',
        'filter-price',
        'filter-rating',
        'clear-filters',
      ],
    },
    'filter-category': {
      type: 'form_select',
      props: {
        label: 'Category',
        name: 'category',
        placeholder: 'All categories',
        value: { $bindState: '/filters/category' },
        options: [
          { value: 'electronics', label: 'Electronics' },
          { value: 'fashion', label: 'Fashion' },
          { value: 'home', label: 'Home & Kitchen' },
          { value: 'beauty', label: 'Beauty' },
          { value: 'sports', label: 'Sports & Fitness' },
        ],
      },
    },
    'filter-brand': {
      type: 'form_select',
      props: {
        label: 'Brand',
        name: 'brand',
        placeholder: 'All brands',
        value: { $bindState: '/filters/brand' },
        options: [
          { value: 'soundmax', label: 'SoundMax' },
          { value: 'deskline', label: 'Deskline' },
          { value: 'fleet', label: 'Fleet' },
        ],
      },
    },
    'filter-price': {
      type: 'form_slider',
      props: {
        label: 'Max price',
        name: 'price',
        min: 0,
        max: 10000,
        step: 500,
        value: { $bindState: '/filters/price' },
      },
    },
    'filter-rating': {
      type: 'form_slider',
      props: {
        label: 'Minimum rating',
        name: 'rating',
        min: 0,
        max: 5,
        step: 0.5,
        value: { $bindState: '/filters/rating' },
      },
    },
    'clear-filters': {
      type: 'ripple_button',
      props: { label: 'Clear filters', icon: 'x', variant: 'secondary' },
      on: {
        press: [
          {
            action: 'setState',
            params: { statePath: '/filters/category', value: '' },
          },
          {
            action: 'setState',
            params: { statePath: '/filters/brand', value: '' },
          },
          {
            action: 'setState',
            params: { statePath: '/filters/rating', value: 0 },
          },
          {
            action: 'setState',
            params: { statePath: '/filters/price', value: 10000 },
          },
        ],
      },
    },
    'product-grid': {
      type: 'columns',
      props: { items: [], cols: 3, gap: '1rem' },
      repeat: { statePath: '/data/products', key: 'id' },
      visible: {
        $and: [
          {
            $or: [
              { $state: '/filters/category', not: true },
              { $item: 'category', eq: { $state: '/filters/category' } },
            ],
          },
          {
            $or: [
              { $state: '/filters/brand', not: true },
              { $item: 'brand_id', eq: { $state: '/filters/brand' } },
            ],
          },
          { $item: 'price_value', lte: { $state: '/filters/price' } },
          { $item: 'rating', gte: { $state: '/filters/rating' } },
        ],
      },
      children: ['listed-product'],
    },
    'listed-product': {
      type: 'product_card',
      props: {
        title: { $item: 'title' },
        brand: { $item: 'brand' },
        price: { $item: 'price' },
        compare_at_price: { $item: 'compare_at_price' },
        discount: { $item: 'discount' },
        rating: { $item: 'rating' },
        review_count: { $item: 'review_count' },
        image_url: { $item: 'image_url' },
      },
      on: { select: goPage('product'), press: goPage('cart') },
    },
    'listing-pager': {
      type: 'pagination',
      props: { current_page: 1, total_pages: 3 },
    },
    'page-product': {
      type: 'columns',
      props: { items: [] },
      children: ['detail-back', 'detail'],
    },
    'detail-back': {
      type: 'ripple_button',
      props: {
        label: 'Back to products',
        icon: 'arrow-left',
        variant: 'secondary',
      },
      on: { press: goPage('products') },
    },
    detail: {
      type: 'columns',
      props: { items: [], gap: '1rem' },
      children: ['gallery', 'detail-info'],
    },
    gallery: {
      type: 'carousel',
      props: {
        caption: 'Wireless Noise Cancelling Headphones',
        slides: [
          { url: 'https://picsum.photos/id/160/800/600', label: 'Front' },
          { url: 'https://picsum.photos/id/180/800/600', label: 'Side' },
        ],
      },
    },
    'detail-info': {
      type: 'columns',
      props: { items: [] },
      children: [
        'detail-title',
        'detail-rating',
        'detail-price',
        'detail-variants',
        'detail-qty',
        'detail-actions',
        'detail-specs',
        'review-1',
        'review-2',
      ],
    },
    'detail-title': {
      type: 'heading',
      props: { text: 'Wireless Noise Cancelling Headphones' },
    },
    'detail-rating': {
      type: 'rating_stars',
      props: { rating: 4.5, max_rating: 5, label: '128 reviews' },
    },
    'detail-price': {
      type: 'text_block',
      props: {
        text: '₹3,499  ·  was ₹4,999  ·  30% off  ·  In stock, delivery by Friday',
      },
    },
    'detail-variants': {
      type: 'variant_selector',
      props: {
        name: 'color',
        label: 'Color',
        value: { $bindState: '/form/color' },
        items: [
          { value: 'black', title: 'Black' },
          { value: 'white', title: 'White' },
        ],
      },
    },
    'detail-qty': {
      type: 'quantity_stepper',
      props: {
        label: 'Quantity',
        value: { $bindState: '/form/qty' },
        min: 1,
        max: 20,
      },
    },
    'detail-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', gap: '0.75rem' },
      children: ['detail-add', 'detail-buy'],
    },
    'detail-add': {
      type: 'ripple_button',
      props: {
        label: 'Add to Cart',
        icon: 'shopping-cart',
        variant: 'primary',
      },
      on: { press: goPage('cart') },
    },
    'detail-buy': {
      type: 'ripple_button',
      props: { label: 'Buy Now', icon: 'credit-card', variant: 'secondary' },
      on: { press: goPage('checkout') },
    },
    'detail-specs': {
      type: 'product_spec_table',
      props: {
        product_name: 'Specifications',
        specs: [
          { label: 'Brand', value: 'SoundMax' },
          { label: 'Battery', value: '30 hours' },
          { label: 'Connectivity', value: 'Bluetooth 5.3' },
        ],
      },
    },
    'review-1': {
      type: 'review_callout',
      props: {
        author_name: 'Asha P.',
        rating: 5,
        max_rating: 5,
        product_name: 'Headphones',
        review_text: 'Silence on the commute and the battery lasts the week.',
      },
    },
    'review-2': {
      type: 'review_callout',
      props: {
        author_name: 'Rohan K.',
        rating: 4,
        max_rating: 5,
        product_name: 'Headphones',
        review_text: 'Comfortable for long calls. The case is a little bulky.',
      },
    },
    'page-cart': {
      type: 'columns',
      props: { items: [] },
      children: ['cart-layout'],
    },
    'cart-layout': {
      type: 'columns',
      props: { items: [], gap: '1rem' },
      children: ['cart-lines', 'cart-side'],
    },
    'cart-lines': {
      type: 'columns',
      props: { items: [] },
      children: ['line-1', 'line-2'],
    },
    'line-1': {
      type: 'cart_line',
      props: {
        title: 'Wireless Noise Cancelling Headphones',
        variant: 'Black',
        unit_price: '₹3,499',
        quantity: 1,
        max: 20,
        line_total: '₹3,499',
        image_url: 'https://picsum.photos/id/160/200/200',
      },
    },
    'line-2': {
      type: 'cart_line',
      props: {
        title: 'Aluminum Laptop Stand',
        variant: 'Silver',
        unit_price: '₹1,499',
        quantity: 1,
        max: 12,
        line_total: '₹1,499',
        image_url: 'https://picsum.photos/id/180/200/200',
      },
    },
    'cart-side': {
      type: 'columns',
      props: { items: [] },
      children: ['cart-summary', 'coupon-code', 'coupon-apply', 'coupon-applied', 'cart-actions'],
    },
    'cart-summary': {
      type: 'price_summary',
      props: {
        title: 'Cart summary',
        rows: [
          { label: 'Items', value: '2' },
          { label: 'Subtotal', value: '₹4,998' },
          { label: 'Product discounts', value: '−₹1,000' },
          { label: 'Coupon', value: '₹0' },
          { label: 'Shipping', value: '₹49' },
          { label: 'Tax', value: '₹250' },
        ],
        total_label: 'Payable',
        total: '₹4,297',
      },
    },
    'coupon-code': {
      type: 'form_input',
      props: {
        label: 'Coupon code',
        name: 'coupon',
        placeholder: 'WELCOME10',
        value: { $bindState: '/form/coupon' },
      },
    },
    'coupon-apply': {
      type: 'ripple_button',
      props: { label: 'Apply coupon', icon: 'tag', variant: 'secondary' },
      on: {
        press: {
          action: 'setState',
          params: {
            statePath: '/ui/appliedCoupon',
            value: { $state: '/form/coupon' },
          },
        },
      },
    },
    'coupon-applied': {
      type: 'inline_feedback_message',
      props: {
        type: 'success',
        message: { $template: 'Coupon \u0024{/ui/appliedCoupon} applied' },
      },
      visible: { $state: '/ui/appliedCoupon' },
    },
    'cart-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', gap: '0.75rem' },
      children: ['continue-shop', 'go-checkout'],
    },
    'continue-shop': {
      type: 'ripple_button',
      props: {
        label: 'Continue shopping',
        icon: 'arrow-left',
        variant: 'secondary',
      },
      on: { press: goPage('products') },
    },
    'go-checkout': {
      type: 'ripple_button',
      props: { label: 'Checkout', icon: 'arrow-right', variant: 'primary' },
      on: { press: goPage('checkout') },
    },
    'page-checkout': {
      type: 'columns',
      props: { items: [] },
      children: ['checkout-steps', 'step-address', 'step-payment', 'step-review', 'step-done'],
    },
    'checkout-steps': {
      type: 'stepper',
      props: {
        steps: [
          { label: 'Delivery address' },
          { label: 'Payment' },
          { label: 'Review' },
          { label: 'Confirmation' },
        ],
        active_index: { $state: '/ui/step' },
      },
    },
    'step-address': {
      type: 'columns',
      props: { items: [] },
      visible: {
        $or: [
          { $state: '/ui/step', not: true },
          { $state: '/ui/step', eq: 0 },
        ],
      },
      children: ['addr-grid', 'addr-next'],
    },
    'addr-grid': {
      type: 'columns',
      props: { items: [], cols: 2, gap: '1rem' },
      children: [
        'addr-name',
        'addr-mobile',
        'addr-email',
        'addr-line',
        'addr-city',
        'addr-state',
        'addr-pin',
      ],
    },
    'addr-name': {
      type: 'form_input',
      props: {
        label: 'Full name',
        name: 'name',
        rules: ['required'],
        value: { $bindState: '/form/name' },
      },
    },
    'addr-mobile': {
      type: 'form_input',
      props: {
        label: 'Mobile',
        name: 'mobile',
        rules: ['required'],
        value: { $bindState: '/form/mobile' },
      },
    },
    'addr-email': {
      type: 'form_input',
      props: {
        label: 'Email',
        name: 'email',
        type: 'email',
        rules: ['required'],
        value: { $bindState: '/form/email' },
      },
    },
    'addr-line': {
      type: 'form_input',
      props: {
        label: 'Address',
        name: 'line1',
        rules: ['required'],
        value: { $bindState: '/form/line1' },
      },
    },
    'addr-city': {
      type: 'form_input',
      props: {
        label: 'City',
        name: 'city',
        rules: ['required'],
        value: { $bindState: '/form/city' },
      },
    },
    'addr-state': {
      type: 'form_input',
      props: {
        label: 'State',
        name: 'state',
        rules: ['required'],
        value: { $bindState: '/form/state' },
      },
    },
    'addr-pin': {
      type: 'form_input',
      props: {
        label: 'PIN code',
        name: 'pin',
        rules: ['required'],
        value: { $bindState: '/form/pin' },
      },
    },
    'addr-next': {
      type: 'ripple_button',
      props: {
        label: 'Continue to payment',
        icon: 'arrow-right',
        variant: 'primary',
      },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 1 },
        },
      },
    },
    'step-payment': {
      type: 'columns',
      props: { items: [] },
      visible: { $state: '/ui/step', eq: 1 },
      children: ['pay-method', 'pay-actions'],
    },
    'pay-method': {
      type: 'form_radio_group',
      props: {
        label: 'Payment method',
        name: 'payment',
        value: { $bindState: '/form/payment' },
        options: [
          {
            value: 'upi',
            label: 'UPI',
            description: 'Simulated. No payment details are collected.',
          },
          {
            value: 'card',
            label: 'Credit or debit card',
            description: 'Simulated. No card number is stored.',
          },
          { value: 'cod', label: 'Cash on delivery' },
        ],
      },
    },
    'pay-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', gap: '0.75rem' },
      children: ['pay-back', 'pay-next'],
    },
    'pay-back': {
      type: 'ripple_button',
      props: { label: 'Back', icon: 'arrow-left', variant: 'secondary' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 0 },
        },
      },
    },
    'pay-next': {
      type: 'ripple_button',
      props: { label: 'Review order', icon: 'arrow-right', variant: 'primary' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 2 },
        },
      },
    },
    'step-review': {
      type: 'columns',
      props: { items: [] },
      visible: { $state: '/ui/step', eq: 2 },
      children: ['review-summary', 'review-actions'],
    },
    'review-summary': {
      type: 'price_summary',
      props: {
        title: 'Review',
        rows: [
          { label: 'Headphones × 1', value: '₹3,499' },
          { label: 'Laptop stand × 1', value: '₹1,499' },
          { label: 'Shipping', value: '₹49' },
          { label: 'Tax', value: '₹250' },
          { label: 'Payment', value: 'UPI (simulated)' },
        ],
        total_label: 'Payable',
        total: '₹4,297',
      },
    },
    'review-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', gap: '0.75rem' },
      children: ['review-back', 'place-order'],
    },
    'review-back': {
      type: 'ripple_button',
      props: { label: 'Back', icon: 'arrow-left', variant: 'secondary' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 1 },
        },
      },
    },
    'place-order': {
      type: 'ripple_button',
      props: { label: 'Place order', icon: 'check', variant: 'primary' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/step', value: 3 },
        },
      },
    },
    'step-done': {
      type: 'columns',
      props: { items: [] },
      visible: { $state: '/ui/step', eq: 3 },
      children: ['confirm-card', 'confirm-actions'],
    },
    'confirm-card': {
      type: 'order_status_card',
      props: {
        order_number: 'ORD-2048',
        date: '3 Dec 2026',
        status: 'Order Placed',
        customer: 'Delivery by Friday',
        total: '₹4,297',
        items: [
          {
            name: 'Wireless Noise Cancelling Headphones',
            qty: 1,
            price: '₹3,499',
          },
          { name: 'Aluminum Laptop Stand', qty: 1, price: '₹1,499' },
        ],
      },
    },
    'confirm-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', gap: '0.75rem' },
      children: ['confirm-continue', 'confirm-orders'],
    },
    'confirm-continue': {
      type: 'ripple_button',
      props: { label: 'Continue shopping', variant: 'secondary' },
      on: { press: goPage('home') },
    },
    'confirm-orders': {
      type: 'ripple_button',
      props: { label: 'View order', icon: 'package', variant: 'primary' },
      on: { press: goPage('orders') },
    },
    'page-account': {
      type: 'columns',
      props: { items: [] },
      children: ['profile', 'account-orders'],
    },
    profile: {
      type: 'user_profile_card',
      props: {
        name: 'Maya Shah',
        email: 'maya.shah@example.com',
        subtitle: 'Dummy signed-in customer',
      },
    },
    'account-orders': {
      type: 'ripple_button',
      props: { label: 'My orders', icon: 'package', variant: 'secondary' },
      on: { press: goPage('orders') },
    },
    'page-orders': {
      type: 'columns',
      props: { items: [] },
      children: ['order-1', 'order-2', 'orders-empty'],
    },
    'order-1': {
      type: 'order_status_card',
      props: {
        order_number: 'ORD-1980',
        date: '12 Nov 2026',
        status: 'Out for delivery',
        customer: 'UPI',
        total: '₹2,799',
        items: [{ name: 'Everyday Running Shoes', qty: 1, price: '₹2,799' }],
      },
    },
    'order-2': {
      type: 'order_status_card',
      props: {
        order_number: 'ORD-1872',
        date: '2 Oct 2026',
        status: 'Delivered',
        customer: 'Cash on delivery',
        total: '₹649',
        items: [{ name: 'Vitamin C Serum', qty: 1, price: '₹649' }],
      },
    },
    'orders-empty': {
      type: 'empty_state',
      props: {
        icon: 'package',
        title: 'No older orders',
        description: 'Orders you place in this shop show up here.',
        action_label: 'Continue shopping',
      },
      on: { press: goPage('home') },
    },
    'page-wishlist': {
      type: 'columns',
      props: { items: [] },
      children: ['wish-grid'],
    },
    'wish-grid': {
      type: 'columns',
      props: { items: [], cols: 4, gap: '1rem' },
      children: ['wish-1', 'wish-2'],
    },
    'wish-1': shopProduct({
      title: 'Portable Bluetooth Speaker',
      brand: 'SoundMax',
      price: '₹1,899',
      compare_at_price: '₹2,499',
      discount: '24% off',
      rating: 4.4,
      review_count: 73,
      wished: true,
      image_url: 'https://picsum.photos/id/326/800/600',
    }),
    'wish-2': shopProduct({
      title: 'Brass Desk Lamp',
      brand: 'Hearth',
      price: '₹2,199',
      compare_at_price: '₹2,799',
      discount: '21% off',
      rating: 4.8,
      review_count: 41,
      wished: true,
      image_url: 'https://picsum.photos/id/338/800/600',
    }),
  },
  {
    filters: { category: '', brand: '', price: 10000, rating: 0 },
    data: {
      products: [
        {
          id: 'p1',
          title: 'Noise-Cancelling Headphones',
          brand: 'SoundMax',
          brand_id: 'soundmax',
          category: 'electronics',
          price: '₹4,999',
          price_value: 4999,
          compare_at_price: '₹6,999',
          discount: '29% off',
          rating: 4.6,
          review_count: 812,
          image_url: 'https://picsum.photos/id/1/800/600',
        },
        {
          id: 'p2',
          title: 'Standing Desk Lamp',
          brand: 'Deskline',
          brand_id: 'deskline',
          category: 'home',
          price: '₹1,899',
          price_value: 1899,
          compare_at_price: '₹2,499',
          discount: '24% off',
          rating: 4.2,
          review_count: 133,
          image_url: 'https://picsum.photos/id/96/800/600',
        },
        {
          id: 'p3',
          title: 'Running Shoes',
          brand: 'Fleet',
          brand_id: 'fleet',
          category: 'sports',
          price: '₹3,499',
          price_value: 3499,
          compare_at_price: '₹4,299',
          discount: '19% off',
          rating: 4.4,
          review_count: 421,
          image_url: 'https://picsum.photos/id/21/800/600',
        },
        {
          id: 'p4',
          title: 'Vitamin C Serum',
          brand: 'Glow',
          brand_id: 'glow',
          category: 'beauty',
          price: '₹649',
          price_value: 649,
          compare_at_price: '₹899',
          discount: '28% off',
          rating: 4.7,
          review_count: 340,
          image_url: 'https://picsum.photos/id/250/800/600',
        },
        {
          id: 'p5',
          title: 'Studio Yoga Mat',
          brand: 'Flex',
          brand_id: 'flex',
          category: 'sports',
          price: '₹999',
          price_value: 999,
          compare_at_price: '₹1,299',
          discount: '23% off',
          rating: 4.3,
          review_count: 97,
          image_url: 'https://picsum.photos/id/292/800/600',
        },
        {
          id: 'p6',
          title: 'Cotton Oxford Shirt',
          brand: 'North',
          brand_id: 'north',
          category: 'fashion',
          price: '₹1,299',
          price_value: 1299,
          compare_at_price: '₹1,799',
          discount: '28% off',
          rating: 4.1,
          review_count: 54,
          image_url: 'https://picsum.photos/id/312/800/600',
        },
      ],
    },
  }
)

const MULTI_PAGE_AGENT = recipe(
  'Recipe 10, multi-page workspace: top nav switches between Submit, Results and Policies pages via /ui/page, and clicking Analyze navigates straight to Results. Use for multi-view apps with a form, rich results, and reference docs:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['header', 'pages'],
    },
    header: {
      type: 'page_header',
      props: {
        title: 'Support Resolver',
        subtitle: 'Analyze complaints, check policies, and draft responses.',
        tag: 'Agent',
        icon: 'headphones',
      },
    },
    pages: {
      type: 'tab_group',
      props: {
        options: [
          { value: 'submit', label: 'Submit', icon: 'file-plus' },
          { value: 'results', label: 'Analysis Results', icon: 'bar-chart-3' },
          { value: 'policies', label: 'Policies', icon: 'shield' },
        ],
        value: { $bindState: '/ui/page' },
      },
      children: ['page-submit', 'page-results', 'page-policies'],
    },
    'page-submit': {
      type: 'glass_card',
      props: { title: 'Submit Complaint' },
      children: ['submit-meta', 'description', 'submit-actions'],
    },
    'submit-meta': {
      type: 'columns',
      props: { items: [], cols: 2, gap: '1rem' },
      children: ['customer-name', 'order-id'],
    },
    'customer-name': {
      type: 'form_input',
      props: {
        label: 'Customer Name',
        name: 'customerName',
        rules: ['required'],
        value: { $bindState: '/form/customerName' },
      },
    },
    'order-id': {
      type: 'form_input',
      props: {
        label: 'Order ID',
        name: 'orderId',
        rules: ['required'],
        value: { $bindState: '/form/orderId' },
      },
    },
    description: {
      type: 'form_textarea',
      props: {
        label: 'Complaint Description',
        name: 'description',
        rows: 4,
        value: { $bindState: '/form/description' },
      },
    },
    'submit-actions': {
      type: 'columns',
      props: { items: [], layout: 'row', justify: 'end', gap: '0.75rem' },
      children: ['view-policies-btn', 'analyze-btn'],
    },
    'view-policies-btn': {
      type: 'ripple_button',
      props: { label: 'View Policies', icon: 'shield', variant: 'secondary' },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/page', value: 'policies' },
        },
      },
    },
    'analyze-btn': {
      type: 'ripple_button',
      props: { label: 'Analyze Complaint', icon: 'search', variant: 'primary' },
      on: {
        press: [
          { action: 'runEndpoint', params: { endpoint: 'analyze' } },
          {
            action: 'setState',
            params: { statePath: '/ui/page', value: 'results' },
          },
        ],
      },
    },
    'page-results': {
      type: 'columns',
      props: { items: [] },
      children: ['results-bar', 'loading', 'failed', 'results-metrics', 'results-note'],
    },
    'results-bar': {
      type: 'columns',
      props: {
        items: [],
        layout: 'row',
        justify: 'between',
        align: 'center',
        gap: '0.75rem',
      },
      children: ['back-btn', 'reanalyze-btn'],
    },
    'back-btn': {
      type: 'ripple_button',
      props: {
        label: 'New Complaint',
        icon: 'arrow-left',
        variant: 'secondary',
      },
      on: {
        press: {
          action: 'setState',
          params: { statePath: '/ui/page', value: 'submit' },
        },
      },
    },
    'reanalyze-btn': {
      type: 'ripple_button',
      props: { label: 'Re-analyze', icon: 'refresh-cw', variant: 'primary' },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'analyze' } } },
    },
    loading: {
      type: 'loading_skeleton',
      props: { lines: 3 },
      visible: RUNNING,
    },
    failed: {
      type: 'inline_feedback_message',
      props: { type: 'error', message: { $state: '/run/error' } },
      visible: FAILED,
    },
    'results-metrics': {
      type: 'metric_row',
      props: {
        cols: 3,
        metrics: [
          {
            label: 'Sentiment',
            value: {
              $computed: 'pick',
              args: { source: { $state: '/run/output' }, path: 'sentiment' },
            },
          },
          {
            label: 'Priority',
            value: {
              $computed: 'pick',
              args: { source: { $state: '/run/output' }, path: 'priority' },
            },
          },
          {
            label: 'Resolution',
            value: {
              $computed: 'pick',
              args: { source: { $state: '/run/output' }, path: 'resolution' },
            },
          },
        ],
      },
    },
    'results-note': {
      type: 'callout',
      props: {
        kind: 'info',
        title: 'Recommended Action',
        text: {
          $computed: 'pick',
          args: { source: { $state: '/run/output' }, path: 'recommendation' },
        },
      },
    },
    'page-policies': {
      type: 'columns',
      props: { items: [], cols: 2, gap: '1rem' },
      children: ['refund-policy', 'replacement-policy'],
    },
    'refund-policy': {
      type: 'callout',
      props: {
        kind: 'info',
        title: 'Refund Policy',
        text: 'Refunds are allowed within 7 days of delivery.',
      },
    },
    'replacement-policy': {
      type: 'callout',
      props: {
        kind: 'success',
        title: 'Replacement Policy',
        text: 'Damaged items qualify for immediate replacement within 7 days.',
      },
    },
  }
)

const MASTER_DETAIL_DOCUMENT = recipe(
  'Recipe 8, assistant chat on one page (AI assistant / ChatGPT / copilot): a page_header, then a tab_group bound to /ui/page. The Chats tab uses columns with layout "sidebar-left" (no fixed height): the left pane (chat-sidebar) holds the search + New chat row and conversation_list; the right pane (thread) holds chat_header, chat_sequence style "document", any optional form inputs in a cols: 2 grid (never layout "row"), and chat_composer. Conversations and messages live under /ui. The thread is filtered by /ui/activeConversation. When an endpoint exists, drop the sample replies. Composer send pushes the user turn, runs the endpoint into /data/result, and clears the draft. A watch on /data/result/content appends the assistant turn, so a failed run does not repeat the previous reply. Rename the input key to the endpoint field.',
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
      children: ['sidebar-search', 'new-chat-btn'],
    },
    'new-chat-btn': {
      type: 'ripple_button',
      props: { label: 'New chat', icon: 'plus', variant: 'secondary' },
      on: {
        press: [
          {
            action: 'pushState',
            params: {
              statePath: '/ui/conversations',
              value: {
                id: { $id: 'chat' },
                name: 'New conversation',
                subtitle: 'Today',
                last_message: 'Start a new prompt…',
                group: 'Today',
              },
            },
          },
        ],
      },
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
        value: { $bindState: '/ui/draft' },
      },
      on: {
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
        ],
      },
    },
  },
  {
    ui: {
      page: 'chats',
      activeConversation: 'chat-1',
      draft: '',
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

const MASTER_DETAIL_INBOX = recipe(
  'Recipe 9, messaging on one page (WhatsApp / Slack / team chat): a page_header, then a tab_group bound to /ui/page. Chats, Contacts, Groups, and Settings are tabs, never columns. The Chats tab stacks search, chip_group filters (All/Direct/Groups/Archived), a conversation_list, then the open thread (chat_header, chat_sequence style "bubbles", chat_composer). No sidebar and no fixed height:',
  {
    page: {
      type: 'columns',
      props: { items: [] },
      children: ['header', 'pages'],
    },
    header: {
      type: 'page_header',
      props: {
        title: 'Messages',
        subtitle: 'Chats, contacts, and settings',
        icon: 'message-circle',
      },
    },
    pages: {
      type: 'tab_group',
      props: {
        options: [
          { value: 'chats', label: 'Chats', icon: 'message-square' },
          { value: 'contacts', label: 'Contacts', icon: 'users' },
        ],
        value: { $bindState: '/ui/page' },
      },
      children: ['chats', 'contacts'],
    },
    chats: {
      type: 'columns',
      props: { items: [], gap: '1rem' },
      children: [
        'inbox-search',
        'inbox-filters',
        'inbox-list',
        'thread-header',
        'thread-messages',
        'thread-composer',
      ],
    },
    contacts: {
      type: 'columns',
      props: { items: [], gap: '1rem' },
      children: ['contacts-title'],
    },
    'contacts-title': {
      type: 'heading',
      props: { text: 'Contacts', level: 3 },
    },
    'inbox-search': {
      type: 'form_input',
      props: {
        name: 'search',
        placeholder: 'Search conversations',
        value: { $bindState: '/filters/search' },
      },
    },
    'inbox-filters': {
      type: 'chip_group',
      props: {
        layout: 'scroll',
        value: { $bindState: '/filters/kind' },
        chips: [
          { value: '', label: 'All', active: true },
          { value: 'direct', label: 'Direct' },
          { value: 'group', label: 'Groups' },
          { value: 'archived', label: 'Archived' },
        ],
      },
    },
    'inbox-list': {
      type: 'conversation_list',
      props: {
        framed: false,
        empty_text: 'No matching conversations',
        value: { $bindState: '/ui/activeConversation' },
        items: {
          $computed: 'filterRows',
          args: {
            rows: { $state: '/data/conversations' },
            where: { kind: { $state: '/filters/kind' } },
            search: { $state: '/filters/search' },
            searchFields: ['name', 'last_message'],
          },
        },
      },
    },
    'thread-header': {
      type: 'chat_header',
      props: {
        name: {
          $computed: 'findRow',
          args: {
            rows: { $state: '/data/conversations' },
            where: { id: { $state: '/ui/activeConversation' } },
            field: 'name',
            fallback: 'Select a conversation',
          },
        },
        subtitle: {
          $computed: 'findRow',
          args: {
            rows: { $state: '/data/conversations' },
            where: { id: { $state: '/ui/activeConversation' } },
            field: 'subtitle',
            fallback: '',
          },
        },
        status: {
          $computed: 'findRow',
          args: {
            rows: { $state: '/data/conversations' },
            where: { id: { $state: '/ui/activeConversation' } },
            field: 'status',
            fallback: 'offline',
          },
        },
        kind: {
          $computed: 'findRow',
          args: {
            rows: { $state: '/data/conversations' },
            where: { id: { $state: '/ui/activeConversation' } },
            field: 'kind',
            fallback: 'direct',
          },
        },
      },
    },
    'thread-messages': {
      type: 'chat_sequence',
      props: {
        style: 'bubbles',
        messages: {
          $computed: 'filterRows',
          args: {
            rows: { $state: '/data/messages' },
            where: { conversationId: { $state: '/ui/activeConversation' } },
          },
        },
      },
    },
    'thread-composer': {
      type: 'chat_composer',
      props: {
        placeholder: 'Type a message',
        value: { $bindState: '/ui/draft' },
      },
      on: {
        send: [
          {
            action: 'pushState',
            params: {
              statePath: '/data/messages',
              value: {
                id: { $id: 'msg' },
                conversationId: { $state: '/ui/activeConversation' },
                role: 'user',
                sender: 'Alex Morgan',
                text: { $state: '/ui/draft' },
                time: 'Just now',
                day: 'Today',
                status: 'sent',
              },
              clearStatePath: '/ui/draft',
            },
          },
        ],
      },
    },
  },
  {
    ui: { page: 'chats', activeConversation: 'conv-1', draft: '' },
    filters: { search: '', kind: '' },
    data: {
      conversations: [
        {
          id: 'conv-1',
          name: 'Sarah Wilson',
          subtitle: 'Online · Active now',
          last_message: 'Are you free for a quick call today?',
          time: '2m',
          unread: 2,
          status: 'online',
          kind: 'direct',
          pinned: true,
        },
        {
          id: 'conv-2',
          name: 'Product Team',
          subtitle: '5 members · 3 online',
          last_message: 'Roadmap is ready for Q3 review.',
          time: '15m',
          unread: 0,
          status: 'online',
          kind: 'group',
        },
        {
          id: 'conv-3',
          name: 'Q2 Launch Archive',
          subtitle: 'Archived channel',
          last_message: 'Retrospective notes posted.',
          time: '2w',
          unread: 0,
          status: 'offline',
          kind: 'archived',
        },
      ],
      messages: [
        {
          id: 'm-1',
          conversationId: 'conv-1',
          role: 'other',
          sender: 'Sarah Wilson',
          text: 'Hey! Are you free for a quick call today?',
          time: '10:02 AM',
          day: 'Today',
        },
        {
          id: 'm-2',
          conversationId: 'conv-1',
          role: 'user',
          sender: 'Alex Morgan',
          text: 'Sure, anytime after 3 PM works for me.',
          time: '10:05 AM',
          day: 'Today',
          status: 'read',
          reactions: { '👍': 1 },
        },
        {
          id: 'm-3',
          conversationId: 'conv-2',
          role: 'system',
          sender: 'System',
          text: 'Alex Morgan created the group Product Team',
          day: 'Yesterday',
        },
        {
          id: 'm-4',
          conversationId: 'conv-2',
          role: 'other',
          sender: 'Emily Davis',
          text: 'Roadmap is ready for Q3 review.',
          time: '9:15 AM',
          day: 'Today',
        },
      ],
    },
  }
)

export type RecipeMeta = {
  id: string
  shape: string
  intents: string[]
  antiIntents?: string[]
  recipe: string
}

/** Structured recipe catalog for shape- and intent-based selection. */
export const A2UI_RECIPE_META: readonly RecipeMeta[] = [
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
  {
    id: 'order-calculator',
    shape: 'calculator',
    intents: [
      'calculator',
      'quote',
      'quotes',
      'pricing',
      'estimate',
      'estimates',
      'slider',
      'compute',
    ],
    recipe: ORDER_CALCULATOR,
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
    ],
    recipe: BUDGET_WIZARD,
  },
  {
    id: 'plan-builder',
    shape: 'configurator',
    intents: [
      'plan',
      'plans',
      'configurator',
      'settings',
      'preferences',
      'add-ons',
      'toggle',
      'subscription',
    ],
    recipe: PLAN_BUILDER,
  },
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
    id: 'shop-storefront',
    shape: 'storefront',
    intents: [
      'shop',
      'store',
      'storefront',
      'ecommerce',
      'cart',
      'checkout',
      'product',
      'products',
      'catalog',
      'coupon',
      'wishlist',
    ],
    recipe: SHOP_STOREFRONT,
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
    id: 'master-detail-inbox',
    shape: 'master-detail-inbox',
    intents: [
      'whatsapp',
      'slack',
      'discord',
      'messaging',
      'messenger',
      'direct messages',
      'dm',
      'dms',
      'team chat',
      'group chat',
      'channels',
      'contacts',
      'inbox',
      'unread',
      'conversations',
    ],
    antiIntents: ['chatgpt', 'claude', 'ai assistant', 'copilot', 'llm', 'prompt'],
    recipe: MASTER_DETAIL_INBOX,
  },
  {
    id: 'multi-page-agent',
    shape: 'multi-page',
    intents: [
      'multi-page',
      'multiple pages',
      'tabs',
      'sections',
      'dashboard',
      'workspace',
      'policies',
      'resolver',
      'workflow',
      'portal',
    ],
    recipe: MULTI_PAGE_AGENT,
  },
]

/** App recipes: CRUD tables, ops rooms, calculators, wizards, option builders, reports, storefronts, master-detail workspaces, and multi-page workspaces. */
export const A2UI_RECIPES = A2UI_RECIPE_META.map((entry) => entry.recipe)
