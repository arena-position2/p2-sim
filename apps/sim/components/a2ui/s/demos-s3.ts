import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  sortable_list: {
    label: 'Q3 Launch Priorities',
    items: [
      { id: 'auth', label: 'SSO & SAML enforcement', order: 1, group: 'Security', note: 'P0' },
      {
        id: 'billing',
        label: 'Usage-based invoice exports',
        order: 2,
        group: 'Revenue',
        note: 'P1',
      },
      { id: 'search', label: 'Semantic workspace search', order: 3, group: 'Core', note: 'P1' },
      { id: 'mobile', label: 'Offline draft sync', order: 4, group: 'Mobile', note: 'P2' },
    ],
  },
  source_citation: {
    heading: 'Retrieved Sources',
    sources: [
      {
        number: 1,
        title: 'Attention Is All You Need',
        url: 'https://arxiv.org/abs/1706.03762',
        author: 'Vaswani et al.',
        date: '2017',
        excerpt:
          'We propose a new simple network architecture, the Transformer, based solely on attention mechanisms.',
      },
      {
        number: 2,
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        url: 'https://arxiv.org/abs/2005.11401',
        author: 'Lewis et al.',
        date: '2020',
        excerpt:
          'RAG models combine pre-trained parametric and non-parametric memory for language generation.',
      },
    ],
  },
  spaced_repetition_card: {
    card_id: 'cap-theorem',
    front: 'What trade-off does the CAP theorem describe for distributed data stores?',
    back: 'During a network partition (P), a distributed system must choose between Consistency (C) and Availability (A).',
    accent: '#a78bfa',
  },
  spacer: {
    height: '32px',
  },
  sparkline: {
    data: [18, 22, 19, 27, 31, 29, 38, 44, 41, 52],
    color: '#34d399',
    line_width: 2,
    height: '36px',
    width: '160px',
  },
  speed_counter: {
    label: 'Page loaded in',
    sub: 'Measured from navigation start',
    accent: '#818cf8',
  },
  spinner: {
    size: 'md',
    color: '#818cf8',
  },
  split_pane: {
    left: {
      bg: '#6366f1',
      blocks: [
        { type: 'heading', text: 'Before caching' },
        {
          type: 'body',
          text: 'Every request hit the primary database, averaging **340 ms** p95 latency.',
        },
      ],
    },
    right: {
      bg: '#10b981',
      blocks: [
        { type: 'heading', text: 'After edge cache' },
        {
          type: 'body',
          text: '94% of reads serve from memory in **18 ms** p95 with automatic invalidation.',
        },
      ],
    },
  },
  split_reveal: {
    title: 'Release 4.2 Highlights',
    text: 'Zero-downtime schema migrations, streaming SQL results, and instant workspace snapshots are now live.',
    color: '#6366f1',
    delay: 0.15,
  },
  split_stat: {
    value: '99.98',
    suffix: '%',
    heading: 'Global API availability',
    body: 'Measured across four active-active regions over the trailing twelve months with automated failover.',
    colour: '#38bdf8',
    flip: false,
  },
  spotlight_card: {
    accent: '#818cf8',
    content:
      '**Adaptive Routing** — Requests automatically shift to the lowest-latency healthy region without manual failover.',
  },
  spotlight_cursor: {
    radius: 150,
    darkness: 0.78,
    colour: '#050811',
    soft_edge: 60,
  },
  spring_nodes: {
    nodes: [
      { id: 'web', label: 'Web App' },
      { id: 'api', label: 'API Gateway' },
      { id: 'auth', label: 'Auth' },
      { id: 'db', label: 'Postgres' },
      { id: 'cache', label: 'Redis' },
      { id: 'queue', label: 'Worker' },
    ],
    edges: [
      { a: 'web', b: 'api', label: 'HTTPS' },
      { a: 'api', b: 'auth' },
      { a: 'api', b: 'db' },
      { a: 'api', b: 'cache' },
      { a: 'api', b: 'queue' },
      { a: 'queue', b: 'db' },
    ],
    colour: '#818cf8',
    height: 340,
    interactive: true,
  },
  sprint_board: {
    sprint_name: 'Sprint 24 — Checkout Reliability',
    columns: [
      {
        name: 'To Do',
        items: [
          {
            key: 'PAY-412',
            summary: 'Retry webhook signature check on key rotation',
            type: 'task',
            priority: 'high',
            assignee: 'Maya',
          },
          {
            key: 'PAY-418',
            summary: 'Add idempotency key header to refund endpoint',
            type: 'story',
            priority: 'medium',
            assignee: 'Devon',
          },
        ],
      },
      {
        name: 'In Progress',
        items: [
          {
            key: 'PAY-409',
            summary: 'Fix double-charge race when 3DS redirects twice',
            type: 'bug',
            priority: 'highest',
            assignee: 'Sam',
            labels: ['payments'],
          },
        ],
      },
      {
        name: 'Done',
        items: [
          {
            key: 'PAY-398',
            summary: 'Emit structured latency metrics per processor',
            type: 'task',
            priority: 'low',
            assignee: 'Priya',
          },
        ],
      },
    ],
  },
  stack_layer: {
    badge: 'Layer 02',
    name: 'Transport',
    field: 'JSON-RPC 2.0 over stdio / Streamable HTTP',
    note: 'Frames every request and server-initiated notification without coupling to the application payload.',
    examples: ['stdio', 'Streamable HTTP', 'SSE'],
    status: 'present',
  },
  stacked_area: {
    title: 'Monthly Active Workloads by Tier',
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    series: [
      { label: 'Enterprise', data: [120, 145, 168, 192, 225, 260], color: '#818cf8' },
      { label: 'Pro', data: [210, 235, 250, 275, 290, 320], color: '#34d399' },
      { label: 'Starter', data: [160, 170, 175, 185, 195, 210], color: '#38bdf8' },
    ],
    layout: 'area',
    offset: 'none',
  },
  stagger_list: {
    direction: 'up',
    stagger: 0.08,
    items: [
      {
        icon: 'shield',
        text: 'Zero-trust service identity',
        sub: 'Short-lived mTLS certificates rotated every 15 minutes.',
      },
      {
        icon: 'zap',
        text: 'Sub-50ms edge routing',
        sub: 'Anycast ingress with regional read replicas.',
      },
      {
        icon: 'sparkles',
        text: 'Automated rollback',
        sub: 'Canary error spikes revert deployments in under 30 seconds.',
      },
    ],
  },
  stance: {
    claim: 'Small, composable tools outperform monolithic agents on production reliability.',
    confidence: 0.84,
    because:
      'Narrow tool contracts make retries, auditing, and deterministic evaluation straightforward.',
    unless:
      'end-to-end tool-use benchmarks show multi-step failure rates dropping below 0.5% without guardrails.',
    voice: 'display',
    theme: 'dark',
    accent: '#38bdf8',
    interactive: true,
  },
  star_rating_display: {
    rating: 4.7,
    max_rating: 5,
    review_count: 1284,
  },
  star_rating_input: {
    name: 'experience_rating',
    label: 'How smooth was the onboarding flow?',
    max_stars: 5,
    initial_rating: 4,
  },
}
