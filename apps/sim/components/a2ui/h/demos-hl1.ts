import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  halftone_wave: {
    eyebrow: 'Generative Field',
    title: 'Signal propagation at the edge',
    body: 'Move your pointer across the canvas to swell nearby halftone dots.',
    wave: 'ripple',
    focus: 'right',
    accent: '#6366f1',
    height: 280,
  },
  heatmap: {
    data: [
      [14, 22, 35, 18],
      [28, 46, 61, 33],
      [19, 31, 48, 25],
    ],
    labels_x: ['Mon', 'Tue', 'Wed', 'Thu'],
    labels_y: ['API', 'Worker', 'Edge'],
    scale: 'Viridis',
    unit: 'ms',
    show_values: true,
    show_colorbar: true,
  },
  heatmap_calendar: {
    title: 'Deployment Activity',
    months: 3,
    unit: 'deploys',
    data: [
      { date: '2026-10-05', count: 2 },
      { date: '2026-10-12', count: 5 },
      { date: '2026-10-19', count: 3 },
      { date: '2026-10-27', count: 7 },
      { date: '2026-11-03', count: 4 },
      { date: '2026-11-10', count: 9 },
      { date: '2026-11-18', count: 6 },
      { date: '2026-11-24', count: 11 },
      { date: '2026-12-01', count: 8 },
      { date: '2026-12-03', count: 12 },
    ],
  },
  highlight_box: {
    icon: 'sparkles',
    title: 'Zero-downtime rollout enabled',
    text: 'Traffic shifts gradually across regions with automatic rollback if error rates exceed **0.5%**.',
    accent: '#6366f1',
    style: 'gradient',
  },
  highlight_sweep: {
    text: 'Latency dropped by 42% after moving edge caching closer to users.',
    color: '#fef08a',
    delay: 0.25,
    size: '1.125rem',
  },
  highlighted_text: {
    text: 'Each worker isolates tenant credentials inside a short-lived execution sandbox.',
    annotation: 'Key security invariant',
    color: '#fef08a',
    annotation_color: '#fbbf24',
  },
  hint_reveal: {
    label: 'Show hint',
    hint: 'Try normalizing the input timestamps to **UTC** before grouping into daily buckets.',
    accent: '#6366f1',
  },
  histogram: {
    title: 'API Response Latency',
    x_label: 'Duration',
    unit: 'ms',
    values: [
      42, 48, 51, 55, 58, 60, 62, 64, 65, 67, 68, 70, 72, 74, 75, 78, 80, 82, 85, 88, 92, 95, 102,
      110, 118, 125, 134, 148,
    ],
  },
  histogram2d: {
    title: 'Request Size vs. Latency',
    x_label: 'Payload (KB)',
    y_label: 'Latency (ms)',
    scale: 'YlGnBu',
    x: [
      12, 18, 22, 25, 29, 31, 35, 38, 42, 45, 48, 52, 55, 60, 64, 68, 72, 75, 80, 84, 88, 92, 96,
      104,
    ],
    y: [
      40, 48, 52, 58, 60, 65, 72, 70, 78, 85, 88, 94, 98, 105, 110, 118, 122, 130, 138, 142, 150,
      158, 165, 178,
    ],
  },
  hover_card: {
    trigger_element: 'Edge Runtime v4',
    card_title: 'Global Edge Runtime',
    card_content: 'Executes lightweight workflows in **35+ regions** with sub-20ms cold starts.',
    card_image_url:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop',
  },
  http_request_block: {
    method: 'POST',
    url: 'https://api.example.com/v2/workflows/run',
    headers: {
      Authorization: 'Bearer sk_live_demo_token',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ workflowId: 'wf_onboarding', dryRun: false, priority: 'high' }),
  },
  hub: {
    header: {
      url: 'https://docs.example.com/q4-architecture',
      author: 'Platform Team',
      published: 'Dec 2026',
    },
    subjects: [
      {
        id: 'overview',
        label: 'Overview',
        color: '#6366f1',
        slides: [
          {
            id: 's1',
            label: 'Highlights',
            blocks: [
              {
                type: 'highlight_box',
                icon: 'rocket_launch',
                title: 'Q4 Platform Milestone',
                text: 'Sub-100ms p95 execution latency across all primary regions.',
              },
            ],
          },
          {
            id: 's2',
            label: 'Checklist',
            blocks: [
              {
                type: 'icon_checklist',
                title: 'Launch Readiness',
                items: [
                  { text: 'Multi-region failover verified', icon: 'check_circle' },
                  { text: 'Audit logs streaming to SIEM', icon: 'security' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'metrics',
        label: 'Metrics',
        color: '#10b981',
        slides: [
          {
            id: 'm1',
            label: 'KPIs',
            blocks: [
              {
                type: 'icon_stat_row',
                stats: [
                  { icon: 'speed', value: '99.98%', label: 'Uptime' },
                  { icon: 'bolt', value: '64ms', label: 'p95 Latency' },
                  { icon: 'groups', value: '14.2K', label: 'Active Teams' },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
}
