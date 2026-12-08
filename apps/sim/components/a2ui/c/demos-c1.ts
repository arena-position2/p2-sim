import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  calibration_plot: {
    title: 'Classifier confidence calibration',
    x_label: 'Predicted probability',
    y_label: 'Observed accuracy',
    series: [
      {
        label: 'v2.4 Calibrated',
        color: '#22c55e',
        points: [
          { predicted: 0.1, observed: 0.12, n: 85, ci_low: 0.06, ci_high: 0.19 },
          { predicted: 0.3, observed: 0.28, n: 120, ci_low: 0.2, ci_high: 0.36 },
          { predicted: 0.5, observed: 0.52, n: 140, ci_low: 0.44, ci_high: 0.6 },
          { predicted: 0.7, observed: 0.68, n: 180, ci_low: 0.61, ci_high: 0.75 },
          { predicted: 0.9, observed: 0.89, n: 220, ci_low: 0.84, ci_high: 0.93 },
        ],
      },
      {
        label: 'v2.1 Raw',
        color: '#f59e0b',
        points: [
          { predicted: 0.1, observed: 0.18, n: 70 },
          { predicted: 0.3, observed: 0.39, n: 95 },
          { predicted: 0.5, observed: 0.46, n: 110 },
          { predicted: 0.7, observed: 0.58, n: 150 },
          { predicted: 0.9, observed: 0.76, n: 210 },
        ],
      },
    ],
  },
  call_mood_board: {
    title: 'Enterprise renewal call — Mood & Themes',
    moods: [
      { mood: 'Collaborative', intensity: 84, color: '#10b981' },
      { mood: 'Curious', intensity: 68, color: '#38bdf8' },
      { mood: 'Cautious', intensity: 42, color: '#f59e0b' },
    ],
    themes: [
      { term: 'SSO Rollout', weight: 92, sentiment: 'positive' },
      { term: 'Seat Pricing', weight: 78, sentiment: 'concern' },
      { term: 'SLA Uptime', weight: 65, sentiment: 'positive' },
      { term: 'Data Residency', weight: 58, sentiment: 'neutral' },
    ],
    summary:
      'Strong champion alignment on technical capabilities; commercial sign-off hinges on tiered seat pricing for Q3 expansion.',
  },
  callout: {
    kind: 'tip',
    title: 'Zero-downtime rollout',
    text: 'Enable shadow traffic for 15 minutes before shifting production writes to the new cluster.',
  },
  candlestick_chart: {
    title: 'ACME Corp — Daily Price',
    y_label: 'Price',
    unit: 'USD',
    dates: [
      '2026-05-04',
      '2026-05-05',
      '2026-05-06',
      '2026-05-07',
      '2026-05-08',
      '2026-05-11',
      '2026-05-12',
      '2026-05-13',
    ],
    open: [142.0, 145.2, 148.5, 146.1, 149.0, 151.4, 154.0, 152.5],
    high: [146.4, 149.8, 149.2, 150.5, 152.2, 155.1, 155.8, 157.4],
    low: [140.8, 144.0, 145.3, 145.2, 147.8, 150.6, 151.2, 151.9],
    close: [145.5, 148.9, 146.2, 149.4, 151.0, 154.2, 152.3, 156.8],
    volume: [1240000, 1580000, 1120000, 1430000, 1390000, 1710000, 1290000, 1890000],
  },
  capability_checklist: {
    title: 'Model Capability Matrix',
    capability_names: ['Vision', 'Tool Use', 'Streaming', 'JSON Mode'],
    items: [
      { label: 'Aurora Pro', capabilities: [true, true, true, true] },
      { label: 'Aurora Fast', capabilities: [true, true, true, 'partial'] },
      { label: 'Aurora Mini', capabilities: [false, true, true, true] },
    ],
  },
  card_stack: {
    cards: [
      {
        title: '1. Capture intent',
        body: 'Extract structured goals and constraints from the user prompt.',
        accent: '#6366f1',
      },
      {
        title: '2. Ground with data',
        body: 'Query live workspace metrics and verify citations before drafting.',
        accent: '#10b981',
      },
      {
        title: '3. Compose UI',
        body: 'Render interactive native atoms tailored to the decision at hand.',
        accent: '#f59e0b',
      },
    ],
  },
  carousel: {
    caption: 'Workspace architecture highlights',
    slides: [
      {
        url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80',
        label: 'Real-time Telemetry',
        subtitle: 'Track latency, throughput, and error budgets across regions.',
      },
      {
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80',
        label: 'Edge Compute Mesh',
        subtitle: 'Sub-30ms inference routing with automatic regional failover.',
      },
      {
        url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80',
        label: 'Executive Insights',
        subtitle: 'Automated weekly rollups delivered straight to stakeholders.',
      },
    ],
  },
  case_study_card: {
    title: 'Scaling Checkout Throughput for Peak Flash Sales',
    situation:
      'A global retail platform experiences 40x traffic spikes during 10-minute product drops. Their monolithic checkout service hits database lock contention at 1,200 orders/sec.',
    data_points: [
      { label: 'Peak Load', value: '12,000 req/s', note: '10-minute drop window' },
      { label: 'Current Limit', value: '1,200 ord/s', note: 'Postgres row lock ceiling' },
      { label: 'Target p99', value: '< 350 ms', note: 'Cart to payment confirmation' },
    ],
    questions: [
      'How would you decouple inventory reservation from payment settlement?',
      'Which consistency guarantees are required to prevent overselling?',
    ],
    model_answer:
      'Use atomic Redis Lua counters for short-lived inventory holds (5-minute TTL) fronted by an idempotent queue, then persist confirmed orders asynchronously to Postgres in batched transactions.',
  },
  caution_block: {
    message:
      'Rotating the signing secret immediately invalidates all active webhook tokens. Update downstream consumers before applying.',
  },
  certification_card: {
    course: 'Distributed Systems Architecture',
    issuer: 'Arena Engineering Academy',
    earner: 'Jordan Rivera',
    date: 'May 14, 2026',
  },
  changed_mind: {
    before: 'Every dashboard needs a custom chart library from scratch',
    after: 'Composable typed atoms ship ten times faster and stay consistent',
    since: 'since shipping 200+ production views on a single contract',
    accent: '#38bdf8',
  },
  changelog_entry: {
    version: '2.4.0',
    date: '2026-05-18',
    changes: [
      { type: 'added', text: 'Interactive candlestick and calibration plot visualizations.' },
      { type: 'fixed', text: 'Resolved keyboard navigation focus ring on carousel controls.' },
      { type: 'changed', text: 'Improved dark-theme contrast for callout and caution blocks.' },
    ],
  },
  chartjs_bar: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      { label: 'North America', data: [124, 148, 162, 195] },
      { label: 'EMEA', data: [88, 102, 118, 141] },
    ],
    mode: 'group',
    show_values: true,
  },
}
