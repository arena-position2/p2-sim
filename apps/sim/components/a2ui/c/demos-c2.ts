import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  chat_sequence: {
    messages: [
      { role: 'user', name: 'Maya', text: 'Can we cut API p99 latency under 120ms before Friday?' },
      {
        role: 'assistant',
        name: 'Ops Copilot',
        text: 'Yes. Moving the session lookup to Redis and enabling HTTP/2 keep-alive saves ~65ms at p99.',
      },
      {
        role: 'user',
        name: 'Maya',
        text: 'Great—open a canary rollout for 10% of EU traffic first.',
      },
      {
        role: 'assistant',
        name: 'Ops Copilot',
        text: 'Canary **eu-west-1 (10%)** is live. Current p99 is **94ms** with 0 error spikes.',
      },
    ],
  },

  checklist_interactive: {
    items: [
      { label: 'Verify database migration is backward-compatible', checked: true },
      { label: 'Run load test at 2x peak traffic', checked: true },
      { label: 'Confirm alerting thresholds in staging', checked: false },
      { label: 'Publish changelog and notify customer success', checked: false },
    ],
  },

  chip_group: {
    label: 'Filter by topic',
    layout: 'wrap',
    chips: [
      { label: 'All Releases', active: true },
      { label: 'Performance', color: '#6366f1' },
      { label: 'Security', color: '#10b981' },
      { label: 'Design System', color: '#ec4899' },
      { label: 'API v3', color: '#f59e0b' },
    ],
  },

  choicebox_group: {
    label: 'Choose deployment tier',
    name: 'deployment_tier',
    multiple: false,
    submit_label: 'Continue',
    items: [
      {
        value: 'starter',
        title: 'Starter',
        description: 'Single region, automatic TLS, up to 100k requests/day.',
        icon: 'rocket',
      },
      {
        value: 'scale',
        title: 'Scale',
        description: 'Multi-region edge routing, read replicas, 99.95% SLA.',
        icon: 'zap',
      },
      {
        value: 'enterprise',
        title: 'Enterprise',
        description: 'Dedicated VPC, custom egress IPs, SOC2 audit logs.',
        icon: 'shield',
      },
    ],
  },

  chord_diagram: {
    title: 'Cross-region traffic flows',
    unit: 'GB/s',
    groups: ['North America', 'Europe', 'Asia-Pacific', 'Latin America'],
    matrix: [
      [18, 42, 31, 14],
      [39, 12, 27, 8],
      [28, 22, 16, 5],
      [19, 9, 4, 6],
    ],
  },

  choropleth_map: {
    title: 'Renewable electricity share by US state',
    region_set: 'us-states',
    projection: 'albers-usa',
    unit: '%',
    legend_title: 'Renewable share (%)',
    steps: 5,
    values: [
      { id: 'WA', value: 78 },
      { id: 'OR', value: 69 },
      { id: 'CA', value: 54 },
      { id: 'ID', value: 74 },
      { id: 'SD', value: 82 },
      { id: 'IA', value: 64 },
      { id: 'KS', value: 49 },
      { id: 'TX', value: 31 },
      { id: 'CO', value: 38 },
      { id: 'MN', value: 35 },
      { id: 'NY', value: 32 },
      { id: 'ME', value: 66 },
      { id: 'VT', value: 95 },
      { id: 'FL', value: 11 },
      { id: 'GA', value: 14 },
      { id: 'OH', value: 8 },
      { id: 'IL', value: 16 },
      { id: 'NV', value: 39 },
      { id: 'AZ', value: 19 },
      { id: 'NM', value: 43 },
    ],
  },

  circle_pack: {
    title: 'Cloud spend by domain',
    unit: 'k USD',
    items: [
      { path: ['Compute'], name: 'Inference GPU', value: 48 },
      { path: ['Compute'], name: 'API Workers', value: 22 },
      { path: ['Compute'], name: 'Batch ETL', value: 14 },
      { path: ['Storage'], name: 'Object Store', value: 19 },
      { path: ['Storage'], name: 'Postgres Primary', value: 16 },
      { path: ['Storage'], name: 'Redis Cache', value: 9 },
      { path: ['Network'], name: 'CDN Egress', value: 15 },
      { path: ['Network'], name: 'Cross-AZ', value: 7 },
    ],
  },

  cli_command: {
    command: 'bunx drizzle-kit migrate && bun run build',
  },

  clipart: {
    asset: 'rocket-launch',
    variant: 'orbital',
    time: 'dusk',
    scale: 1,
    label: 'Scheduled release window',
    alt: 'Rocket launch illustration',
  },

  closing: {
    text: 'Next week we will publish the full latency breakdown and open-source the benchmark harness.',
    tags: ['engineering', 'performance', 'architecture'],
  },

  code: {
    language: 'typescript',
    content: `export function clamp(n: number, min: number, max: number): number {\n  return Math.min(max, Math.max(min, n));\n}`,
  },

  code_block: {
    language: 'json',
    content: `{\n  "service": "edge-router",\n  "region": "eu-west-1",\n  "p99Ms": 94,\n  "canary": true\n}`,
  },

  code_diff: {
    label: 'src/cache/session.ts',
    language: 'typescript',
    show_line_numbers: true,
    old_code: `export async function getSession(id: string) {\n  const row = await db.query.sessions.findFirst({ where: eq(sessions.id, id) });\n  return row ?? null;\n}`,
    new_code: `export async function getSession(id: string) {\n  const cached = await redis.get(\`sess:\${id}\`);\n  if (cached) return JSON.parse(cached);\n  const row = await db.query.sessions.findFirst({ where: eq(sessions.id, id) });\n  if (row) await redis.set(\`sess:\${id}\`, JSON.stringify(row), { ex: 300 });\n  return row ?? null;\n}`,
  },

  code_snippet_pair: {
    language: 'typescript',
    left_label: 'Sequential fetch',
    left_code: `const user = await fetchUser(id);\nconst prefs = await fetchPrefs(id);\nreturn { user, prefs };`,
    right_label: 'Parallel fetch',
    right_code: `const [user, prefs] = await Promise.all([\n  fetchUser(id),\n  fetchPrefs(id),\n]);\nreturn { user, prefs };`,
  },

  cohort_progress_board: {
    course_id: 'ai-systems-2026',
    title: 'Spring Cohort Progress',
    modules: [
      { id: 'm1', label: 'Foundations' },
      { id: 'm2', label: 'Retrieval' },
      { id: 'm3', label: 'Evals' },
      { id: 'm4', label: 'Deployment' },
    ],
    items: [
      {
        email: 'alice@acme.io',
        progress: {
          'done:m1': true,
          'done:m2': true,
          'done:m3': true,
          'done:m4': true,
          'score:q1': 96,
          'score:q2': 92,
        },
        updated_at: '2026-06-20',
      },
      {
        email: 'benjamin@acme.io',
        progress: {
          'done:m1': true,
          'done:m2': true,
          'done:m3': true,
          'score:q1': 88,
          'score:q2': 84,
        },
        updated_at: '2026-06-19',
      },
      {
        email: 'claire@acme.io',
        progress: { 'done:m1': true, 'done:m2': true, 'score:q1': 74 },
        updated_at: '2026-06-18',
      },
      {
        email: 'diego@acme.io',
        progress: { 'done:m1': true, 'score:q1': 65 },
        updated_at: '2026-06-15',
      },
    ],
  },

  cohort_retention: {
    title: 'Monthly customer retention',
    periods: ['Month 0', 'Month 1', 'Month 2', 'Month 3', 'Month 4'],
    cohorts: [
      { cohort_name: 'Jan 2026', original_size: 1420, retention_rates: [100, 86, 78, 72, 69] },
      { cohort_name: 'Feb 2026', original_size: 1680, retention_rates: [100, 88, 81, 75] },
      { cohort_name: 'Mar 2026', original_size: 1910, retention_rates: [100, 90, 83] },
      { cohort_name: 'Apr 2026', original_size: 2150, retention_rates: [100, 91] },
      { cohort_name: 'May 2026', original_size: 2390, retention_rates: [100] },
    ],
  },

  collapsible_panel: {
    toggle_label: 'How latency budgets are calculated',
    initial_state: 'collapsed',
    content:
      'Each request budget is measured from edge ingress to first byte, excluding cold-start probes. Services exceeding **p99 > 150ms** for 5 consecutive minutes trigger automatic canary rollback.',
  },

  color_swatch_grid: {
    colors: [
      { name: 'Indigo 500', hex: '#6366f1' },
      { name: 'Sky 500', hex: '#0ea5e9' },
      { name: 'Emerald 500', hex: '#10b981' },
      { name: 'Amber 500', hex: '#f59e0b' },
      { name: 'Rose 500', hex: '#f43f5e' },
      { name: 'Slate 900', hex: '#0f172a' },
    ],
  },
}
