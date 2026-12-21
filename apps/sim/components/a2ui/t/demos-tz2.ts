import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  text_highlight: {
    text: 'Ship **interactive** interfaces directly from **structured** agent output with zero boilerplate.',
    size: '1.15rem',
    weight: 600,
    align: 'left',
  },
  text_reveal_mask: {
    text: 'Intelligence, rendered natively.',
    size: '2rem',
    delay: 0.15,
  },
  theme_toggle: {
    initial: 'dark',
    label_dark: 'Dark mode',
    label_light: 'Light mode',
  },
  tilt_card: {
    title: 'Aurora Spatial Surface',
    content:
      'Move your pointer across this card to experience **3D perspective tilt** and a cursor-tracking radial glare.',
    max_tilt: 14,
    glare: true,
    padding: '24px',
  },
  time_estimate: {
    minutes: 7,
  },
  toast_notification: {
    title: 'Deployment promoted',
    message: 'Release **v2.14.0** is now live across all edge regions.',
    variant: 'success',
  },
  toggle_switch: {
    label: 'Enable automatic failover',
    is_checked: true,
    name: 'auto_failover',
  },
  token_budget_meter: {
    label: 'Context window',
    model: 'claude-sonnet-4-6',
    used: 148500,
    total: 200000,
    warn_at: 70,
    critical_at: 90,
    animate: false,
  },
  tool_call_card: {
    tool_name: 'query_metrics',
    status: 'success',
    latency_ms: 184,
    args: '{"service":"checkout-api","window":"1h","percentile":"p99"}',
    result: '{"p99_ms":142,"error_rate":0.002,"samples":18420}',
  },
  tool_tile: {
    icon: 'folder',
    label: 'Knowledge Base',
    count: 42,
    badge: 'NEW',
    variant: 'indigo',
  },
  tooltip: {
    trigger_text: 'p99 latency',
    tooltip_content:
      '99% of requests completed faster than this threshold over the selected window.',
  },
  tooltip_glossary: {
    text: 'Hover or focus any term to inspect its definition.',
    terms: [
      {
        term: 'SLO',
        definition: 'Service Level Objective — the target reliability threshold for a service.',
      },
      {
        term: 'Error Budget',
        definition: 'The allowable unreliability remaining before feature freezes apply.',
      },
      {
        term: 'Canary',
        definition: 'A small traffic slice that validates a new build before full rollout.',
      },
      {
        term: 'Backpressure',
        definition: 'Flow control that slows producers when downstream consumers saturate.',
      },
    ],
  },
  tree_view: {
    title: 'Platform Services',
    nodes: [
      {
        label: 'edge-gateway',
        expanded: true,
        meta: '3 pods',
        children: [
          { label: 'rate-limiter', meta: '12ms' },
          { label: 'auth-verifier', meta: '4ms' },
        ],
      },
      {
        label: 'core-api',
        expanded: true,
        meta: '6 pods',
        children: [
          { label: 'orders-service', meta: '28ms' },
          { label: 'billing-worker', meta: '45ms' },
        ],
      },
      { label: 'telemetry-sink', meta: '2 pods' },
    ],
  },
  treemap: {
    title: 'Monthly Cloud Spend ($k)',
    items: [
      { category: 'Compute', name: 'API Clusters', value: 42 },
      { category: 'Compute', name: 'GPU Inference', value: 36 },
      { category: 'Compute', name: 'Batch Workers', value: 18 },
      { category: 'Storage', name: 'Primary Postgres', value: 24 },
      { category: 'Storage', name: 'Object Store', value: 15 },
      { category: 'Network', name: 'CDN Egress', value: 19 },
      { category: 'Network', name: 'Load Balancers', value: 9 },
      { category: 'Observability', name: 'Logs & Traces', value: 14 },
    ],
  },
  trend_indicator: {
    trend_direction: 'up',
    label: '+18.4% conversion',
    context: 'vs prior 30 days',
  },
  two_tone_card: {
    title: 'Q4 Reliability Review',
    subtitle: 'Summary of uptime, latency, and incident response targets',
    icon: 'shield',
    header_theme: 'dark',
    blocks: [
      {
        type: 'trend_indicator',
        trend_direction: 'up',
        label: '99.98% uptime',
        context: 'exceeds 99.95% SLO',
      },
    ],
  },
  type_scale: {
    base: 16,
    ratio: 'major_third',
    steps_up: 5,
    steps_down: 1,
    sample: 'Design systems scale with math',
    voice: 'display',
    show_code: true,
  },
}
