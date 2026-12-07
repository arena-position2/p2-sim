import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  dark_divider: {
    colour: '#818cf8',
    margin: '24px',
    height: '2px',
  },
  dark_feature_grid: {
    columns: 3,
    accent: '#818cf8',
    features: [
      {
        icon: 'zap',
        title: 'Sub-100ms renders',
        description: 'Streams layouts directly to the viewport with zero layout shift.',
        colour: '#818cf8',
      },
      {
        icon: 'shield',
        title: 'Strict sandboxing',
        description: 'Sanitizes URLs, styles, and markdown before anything mounts.',
        colour: '#34d399',
      },
      {
        icon: 'sparkles',
        title: 'Adaptive themes',
        description: 'Matches light and dark Aurora surfaces out of the box.',
        colour: '#f472b6',
      },
    ],
  },
  dark_hero: {
    badge: 'Release 2.4',
    heading: 'Ship interactive interfaces in seconds',
    subtext:
      'Compose rich, accessible components from structured payloads without writing glue code.',
    cta_label: 'Explore components',
    cta_url: 'https://example.com/docs',
    align: 'center',
  },
  data_grid: {
    title: 'Production Services',
    selectable: true,
    pagination: { per_page: 3 },
    columns: [
      { header: 'Service', key: 'service', type: 'string', sortable: true },
      { header: 'Region', key: 'region', type: 'tag', sortable: true },
      { header: 'Latency (ms)', key: 'latency', type: 'number', sortable: true },
      { header: 'Status', key: 'status', type: 'status', sortable: true },
    ],
    rows: [
      { service: 'auth-gateway', region: 'us-east', latency: 18, status: 'active' },
      { service: 'billing-worker', region: 'eu-west', latency: 42, status: 'active' },
      { service: 'search-indexer', region: 'us-west', latency: 129, status: 'warning' },
      { service: 'webhook-relay', region: 'ap-south', latency: 215, status: 'error' },
    ],
  },
  data_source: {
    name: 'metrics_feed',
    url: 'https://api.example.com/v1/metrics',
    format: 'json',
    path: 'data.items',
    refresh: 30,
    cache: 60,
  },
  data_table_sortable: {
    headers: ['Title', 'Assignee', 'Due Date', 'Status'],
    rows: [
      {
        id: 't1',
        title: 'Ship onboarding flow',
        assignee: 'Priya',
        dueDate: '2026-12-12',
        status: 'In progress',
      },
      {
        id: 't2',
        title: 'Fix webhook retries',
        assignee: 'Marcus',
        dueDate: '2026-12-09',
        status: 'Todo',
      },
      {
        id: 't3',
        title: 'Write release notes',
        assignee: 'Lena',
        dueDate: '2026-12-15',
        status: 'Done',
      },
    ],
    selectable: true,
    row_actions: [
      { id: 'edit', label: 'Edit', icon: 'pencil' },
      { id: 'delete', label: 'Delete', icon: 'trash-2', tone: 'danger' },
    ],
  },
  deadline_ticker: {
    label: 'Q2 Launch Freeze',
    target_date: '2027-06-15T18:00:00Z',
  },
  decision_tree: {
    title: 'Incident Triage Playbook',
    nodes: [
      {
        text: 'Are customer-facing requests failing?',
        children: [
          {
            text: 'Yes — Error rate above 5%?',
            children: [
              { text: 'Page on-call SRE and open SEV-1 bridge' },
              { text: 'Roll back last deployment and monitor' },
            ],
          },
          {
            text: 'No — Background jobs only',
            children: [{ text: 'Pause non-critical queues and file SEV-3 ticket' }],
          },
        ],
      },
    ],
  },
  deprecation_notice: {
    alternative: 'useDeploymentShape()',
    removal_version: 'v4.0.0',
  },
  depth_stack: {
    cards: [
      {
        title: '1. Capture intent',
        text: 'Describe the outcome in plain language or attach a data payload.',
      },
      {
        title: '2. Validate contract',
        text: 'Every field is coerced and checked against the schema at runtime.',
      },
      {
        title: '3. Render natively',
        text: 'Interactive React components mount directly in the Aurora surface.',
      },
      {
        title: '4. Emit actions',
        text: 'User clicks, selections, and edits flow back through typed events.',
      },
    ],
  },
  diagram: {
    url: 'https://picsum.photos/seed/architecture-diagram/960/540',
    caption: 'Event-driven ingestion pipeline across regional edge workers',
  },
  difficulty_badge: {
    level: 'intermediate',
  },
  display_quote: {
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
    attribution: 'John Maeda',
    colour: '#818cf8',
    align: 'center',
  },
  doc_ai_summary: {
    title: 'Q3 Reliability Review',
    doc_id: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs',
    model: 'gemini-2.5-pro',
    prompt: 'Summarize the top three reliability milestones and open action items.',
    show_meta: true,
  },
  document_link: {
    document_url: 'https://example.com/reports/q3-security-audit.pdf',
    label: 'Q3 Security Audit Report',
    icon_type: 'file-text',
  },
  domain_picker: {
    target: 'allowed_domains',
    default_option: { label: 'From workspace profile' },
    default_domains: 'acme.com, acme.io',
    free_entry: { placeholder: 'Or enter a custom domain…' },
  },
  donut_stat: {
    value: 84,
    max_value: 100,
    label: 'Sprint completion',
    unit: '%',
    color: '#6366f1',
    size: '152px',
  },
  dot_grid_background: {
    variant: 'dots',
    title: 'Design System Blueprint',
    body: 'Use subtle dot or grid textures to frame diagrams, callouts, and interactive canvases.',
    spacing: 22,
    dot_size: 1.5,
  },
  drive_file_card: {
    name: 'FY26 Operating Plan.xlsx',
    mime: 'application/vnd.google-apps.spreadsheet',
    url: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/edit',
    description: 'Quarterly headcount, infrastructure forecast, and margin targets.',
  },
}
