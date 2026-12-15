import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  lens_grid: {
    target: 'deployment_mode',
    columns: 2,
    selected: 'edge',
    options: [
      {
        value: 'edge',
        label: 'Edge runtime',
        caption: 'Sub-20ms cold starts across 35 global regions.',
      },
      {
        value: 'serverless',
        label: 'Serverless',
        caption: 'Auto-scaling Node.js functions with full native APIs.',
      },
      {
        value: 'container',
        label: 'Containers',
        caption: 'Long-running workloads with custom Docker images.',
      },
      {
        value: 'static',
        label: 'Static export',
        caption: 'Pre-rendered HTML served directly from CDN cache.',
      },
    ],
  },
  lesson_nav: {
    module_label: 'Module 3 · Agent Architectures',
    current_title: 'Tool Calling and Structured Outputs',
    prev_title: 'Prompt Chaining Patterns',
    prev_url: 'https://docs.example.com/course/prompt-chaining',
    next_title: 'Multi-Agent Routing',
    next_url: 'https://docs.example.com/course/multi-agent-routing',
    show_completion: true,
  },
  light_type: {
    text: 'AURORA\nLIGHT',
    font: 'display',
    weight: 'black',
    colors: ['#38bdf8', '#818cf8', '#f472b6'],
    background: '#070a12',
    height: 260,
    density: 'normal',
    speed: 'normal',
    trail: 'normal',
    glow: true,
  },
  link_button: {
    label: 'Read the API Reference',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API',
    same_tab: false,
  },
  linkedin_post_image: {
    mode: 'conviction_card',
    accent: '#7c3aed',
    quote: 'Fast feedback loops beat perfect upfront architecture every single time.',
    attribution: 'Engineering Notes · Q4 2026',
  },
  liquid_button: {
    text: 'Launch Workspace',
    color: '#6366f1',
  },
  live_aggregator: {
    title: 'Preferred Database Engine (n = 412)',
    show_values: true,
    items: [
      { label: 'PostgreSQL', value: 218, color: '#38bdf8' },
      { label: 'SQLite / LibSQL', value: 104, color: '#818cf8' },
      { label: 'ClickHouse', value: 56, color: '#34d399' },
      { label: 'DuckDB', value: 34, color: '#f472b6' },
    ],
  },
  live_clock: {
    label: 'Tokyo Operations',
    format: '24h',
    timezone: 'Asia/Tokyo',
  },
  live_demo_embed: {
    title: 'Interactive CSS Grid Sandbox',
    url: 'https://codepen.io/team/codepen/embed/PNaGbb',
  },
  live_edit: {
    accent: '#6366f1',
    placeholder:
      '{ "type": "lozenge", "items": [{ "text": "Shipped", "appearance": "success" }, { "text": "In Review", "appearance": "inprogress" }] }',
  },
  live_metric: {
    start: 0,
    value: 99.98,
    decimals: 2,
    suffix: '%',
    label: '30-day API uptime',
    duration: 1.4,
  },
  live_vote: {
    question: 'Which release cadence works best for your team?',
    accent: '#6366f1',
    options: [
      { label: 'Continuous deploy', value: 'continuous', votes: 42 },
      { label: 'Weekly train', value: 'weekly', votes: 29 },
      { label: 'Bi-weekly sprint', value: 'biweekly', votes: 14 },
      { label: 'Monthly milestone', value: 'monthly', votes: 7 },
    ],
  },
  living_type: {
    text: 'LIVING\nTYPE',
    font: 'sans',
    weight: 'black',
    colors: ['#38bdf8', '#a78bfa', '#f472b6'],
    background: '#070a12',
    height: 220,
    motion: 'normal',
    speed: 'normal',
  },
  llm_comparison_table: {
    prompt: 'Summarize why write-ahead logging matters in one sentence.',
    show_meta: true,
    models: [
      {
        name: 'Claude Sonnet',
        output:
          'Write-ahead logging records changes to an append-only log before updating data pages, ensuring crash recovery and durability with sequential disk I/O.',
        latency_ms: 410,
        tokens: 28,
        cost_usd: 0.0004,
      },
      {
        name: 'GPT-4o',
        output:
          'WAL guarantees atomicity and durability by persisting every mutation sequentially to a log prior to modifying the main database files.',
        latency_ms: 365,
        tokens: 24,
        cost_usd: 0.0003,
      },
      {
        name: 'Gemini Pro',
        output:
          'By writing intentions to disk sequentially before applying them in place, WAL prevents corruption on power loss and speeds up commits.',
        latency_ms: 330,
        tokens: 26,
        cost_usd: 0.0002,
      },
    ],
  },
  loading_dots: {
    label: 'Synthesizing benchmark results…',
    size: 'md',
    align: 'flex-start',
  },
  loading_skeleton: {
    shape: 'card',
    lines: 4,
    has_image: true,
  },
  log_output: {
    logs: [
      '2026-12-03T14:01:12Z INFO  Starting production build (node 22.11.0)',
      '2026-12-03T14:01:14Z INFO  Compiled 148 modules in 1.82s',
      '2026-12-03T14:01:15Z WARN  Chunk vendor.js exceeds 250 kB budget (268 kB)',
      '2026-12-03T14:01:16Z INFO  Running static route verification...',
      '2026-12-03T14:01:17Z OK    Deployment ready at https://app.example.com',
    ].join('\n'),
  },
  lottie_animation: {
    src_url: 'https://assets.lottiefiles.com/packages/lf20_touohxv0.json',
    loop: true,
    caption: 'Checkout confirmation trophy animation',
    fallback_image_url:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
  },
  lozenge: {
    items: [
      { text: 'Done', appearance: 'success' },
      { text: 'In Progress', appearance: 'inprogress' },
      { text: 'Moved', appearance: 'moved' },
      { text: 'New', appearance: 'new' },
      { text: 'Removed', appearance: 'removed' },
      { text: 'Backlog', appearance: 'default' },
    ],
  },
}
