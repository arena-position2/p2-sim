import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  columns: {
    cols: 3,
    gap: '1rem',
    align: 'stretch',
    items: [
      {
        blocks: [
          {
            type: 'stat_card',
            label: 'Active users',
            value: '24,810',
            delta: '+12.4%',
            is_up: true,
          },
        ],
      },
      {
        blocks: [
          {
            type: 'stat_card',
            label: 'Median latency',
            value: '42 ms',
            delta: '-8.1%',
            is_up: true,
          },
        ],
      },
      {
        blocks: [
          { type: 'stat_card', label: 'Error rate', value: '0.08%', delta: '-0.03%', is_up: true },
        ],
      },
    ],
  },

  combobox: {
    label: 'Deployment region',
    name: 'region',
    placeholder: 'Search AWS regions…',
    selected: 'us-east-1',
    rules: ['required'],
    options: [
      { value: 'us-east-1', label: 'US East (N. Virginia)', description: '12 ms' },
      { value: 'us-west-2', label: 'US West (Oregon)', description: '48 ms' },
      { value: 'eu-west-1', label: 'Europe (Ireland)', description: '84 ms' },
      { value: 'eu-central-1', label: 'Europe (Frankfurt)', description: '92 ms' },
      { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)', description: '138 ms' },
    ],
  },

  command_palette: {
    commands: [
      {
        label: 'New workflow',
        description: 'Create a blank automation canvas',
        shortcut: '⌘N',
        category: 'Workspace',
      },
      {
        label: 'Deploy to production',
        description: 'Promote staging build to live',
        shortcut: '⌘⇧D',
        category: 'Workspace',
      },
      {
        label: 'Search logs',
        description: 'Filter recent execution traces',
        shortcut: '⌘L',
        category: 'Observability',
      },
      {
        label: 'Inspect latency percentiles',
        description: 'Open p50 / p95 / p99 breakdown',
        shortcut: 'G L',
        category: 'Observability',
      },
      {
        label: 'Toggle dark mode',
        description: 'Switch Aurora surface theme',
        shortcut: '⌘J',
        category: 'Preferences',
      },
    ],
  },

  command_step: {
    label: 'Step 2 — Run database migrations',
    command: 'bun run db:migrate --env staging',
    hint: 'Verify that all pending Drizzle migrations apply cleanly before restarting workers.',
  },

  comparison_grid: {
    products: [{ name: 'Starter' }, { name: 'Pro' }, { name: 'Enterprise' }],
    features: [
      { name: 'Unlimited workflows', values: [true, true, true] },
      { name: 'Team workspaces', values: [false, true, true] },
      { name: 'SSO & SAML 2.0', values: [false, false, true] },
      { name: 'Log retention', values: ['7 days', '30 days', '1 year'] },
      { name: 'Dedicated egress IPs', values: [false, false, true] },
    ],
  },

  comparison_morph: {
    title: 'Prompt refinement impact',
    before: {
      label: 'Before (vague)',
      text: 'Summarize this quarterly report and mention anything important about revenue or customers.',
    },
    after: {
      label: 'After (structured)',
      text: 'Extract **ARR growth**, **net dollar retention**, and the **top 3 enterprise wins** as a 4-bullet executive brief under 120 words.',
    },
  },

  completion_gate: {
    requires: 'module-2-auth-setup',
    label: 'Production rollout locked',
    message:
      'Finish the OAuth credentials check in Module 2 to unlock the live deployment checklist.',
  },

  concept_ladder: {
    eyebrow: 'Systems architecture',
    title: 'How consistent hashing scales caches',
    dek: "Adding a node shouldn't invalidate 90% of your keys.",
    hook: 'Naive `hash(key) % N` breaks every time `N` changes. Consistent hashing places both keys and servers on the same ring so resizing only moves `1/N` of the keys.',
    model:
      'Think of a clock face where servers are pins stuck around the rim, and every key walks clockwise until it hits the first pin.',
    model_note: 'When you add a new pin, only the keys immediately behind it switch owners.',
    rungs: [
      {
        badge: '1',
        kind: 'depth',
        title: 'Mapping keys and nodes to a ring',
        body: 'Hash every server ID and every cache key into the same 32-bit space `[0, 2^32 - 1]`. Wrap the ends together to form a circle.',
        takeaway: 'Lookup is a single binary search for the first node hash >= key hash.',
      },
      {
        badge: '2',
        kind: 'depth',
        title: 'Virtual nodes smooth out skew',
        body: 'With only 4 physical servers, random hashes leave uneven arcs. Give each server 100–200 virtual tokens (`nodeA#0`, `nodeA#1`, ...) to balance load within ~5%.',
      },
      {
        badge: 'EX',
        kind: 'example',
        title: 'Adding a 5th node to a 4-node ring',
        body: 'In a 4-node cluster holding 1M keys, inserting node 5 moves roughly 200K keys instead of ~800K under modulo hashing.',
        code: "ring.add('cache-05', { vnodes: 150 });\nconst owner = ring.get('session:48291'); // -> 'cache-05'",
        code_caption: 'Only keys whose clockwise successor becomes cache-05 are remapped.',
      },
    ],
    closing_note: 'Used by Dynamo, Cassandra, and CDN edge routers worldwide.',
  },

  concept_rung: {
    badge: '2',
    kind: 'depth',
    title: 'Backpressure in streaming pipelines',
    body: 'When a producer emits chunks faster than a consumer can process them, unbounded queues grow until the process runs out of memory.\n\nBackpressure propagates a slow-down signal upstream so memory stays bounded.',
    code: "for await (const chunk of readable) {\n  if (!writable.write(chunk)) await once(writable, 'drain');\n}",
    code_caption: 'Pausing on write() returning false keeps buffer usage flat.',
    takeaway: 'Never buffer unboundedly; signal upstream when the high-water mark is reached.',
  },

  confetti_burst: {
    trigger: 'button',
    label: 'Launch release!',
    count: 72,
    duration: 2000,
    colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#38bdf8'],
    accent: '#6366f1',
  },

  confetti_trigger: {
    trigger: 'Complete onboarding',
    label: "You're all set — welcome aboard!",
  },

  confidence_bar: {
    label: 'Intent classification',
    items: [
      { label: 'Billing inquiry', value: 0.91 },
      { label: 'Plan upgrade', value: 0.58 },
      { label: 'Account cancellation', value: 0.14 },
    ],
  },

  content_tabs: {
    default_index: 0,
    tabs: [
      {
        label: 'Overview',
        blocks: [
          {
            type: 'stat_card',
            label: 'Monthly recurring revenue',
            value: '$148,200',
            delta: '+18.6%',
            is_up: true,
          },
        ],
      },
      {
        label: 'Milestones',
        blocks: [
          {
            type: 'timeline',
            title: 'Q4 rollout',
            events: [
              { date: 'Oct 12', title: 'Private beta', body: 'Onboarded 25 design partners.' },
              { date: 'Nov 18', title: 'General availability', body: 'Opened self-serve billing.' },
            ],
          },
        ],
      },
    ],
  },

  contour_plot: {
    title: 'Server rack thermal map',
    x_label: 'Rack column',
    y_label: 'Rack row',
    value_label: 'Temperature',
    unit: '°C',
    thresholds: 6,
    grid: {
      width: 6,
      height: 5,
      values: [
        24, 26, 29, 30, 27, 24, 26, 31, 37, 38, 32, 26, 28, 35, 44, 46, 36, 28, 25, 30, 36, 37, 31,
        25, 22, 25, 28, 28, 25, 22,
      ],
    },
  },

  contrast_audit: {
    show_fix: true,
    pairs: [
      { fg: '#0f172a', bg: '#ffffff', label: 'Body copy' },
      { fg: '#6366f1', bg: '#ffffff', label: 'Primary link' },
      { fg: '#94a3b8', bg: '#ffffff', label: 'Muted placeholder' },
      { fg: '#e2e8f0', bg: '#0f172a', label: 'Dark surface text' },
    ],
  },

  contributor_list: {
    title: 'Core maintainers',
    contributors: [
      { name: 'Elena Vance', role: 'Runtime & Execution Engine', contributions: 312 },
      { name: 'Marcus Chen', role: 'Design System & Accessibility', contributions: 248 },
      { name: 'Priya Nair', role: 'Data Visualizations', contributions: 184 },
      { name: 'Jonas Lindqvist', role: 'TypeScript SDK & Tooling', contributions: 141 },
    ],
  },

  conversation_snippet: {
    user_label: 'Engineer',
    user: 'Why is our p99 checkout latency spiking every hour on the hour?',
    ai_label: 'Copilot',
    response:
      'Two cron jobs (`sync-invoices` and `rollup-usage`) both fire at `:00` and acquire table locks on `billing_events`. Staggering them by 15 minutes and adding a partial index on `(workspace_id, created_at)` eliminates the spike.',
  },

  conversion_funnel: {
    title: 'Self-serve signup funnel',
    steps: [
      { stage: 'Landing visits', value: 18400 },
      { stage: 'Started signup', value: 6250 },
      { stage: 'Workspace created', value: 3920 },
      { stage: 'First workflow run', value: 2140 },
      { stage: 'Paid conversion', value: 680 },
    ],
  },
}
