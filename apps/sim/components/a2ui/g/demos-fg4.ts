import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  glass_card: {
    title: 'Latency budget',
    content:
      'Edge cache hits serve in **14 ms** p95 while origin fallbacks stay under **120 ms** across all three regions.',
    blur: 18,
    padding: '24px',
    radius: '16px',
  },
  glitch_text: {
    text: 'SIGNAL_LOCKED // 99.98%',
    size: '2rem',
  },
  globe_3d: {
    size: 300,
    color: '#6366f1',
    theme: 'earth',
    lines: 10,
    speed: 0.006,
    dots: [
      { lat: 37.77, lon: -122.42, label: 'SFO', color: '#38bdf8' },
      { lat: 51.51, lon: -0.13, label: 'LON', color: '#a78bfa' },
      { lat: 35.68, lon: 139.65, label: 'NRT', color: '#34d399' },
    ],
    arcs: [
      { from: [37.77, -122.42], to: [51.51, -0.13], color: '#38bdf8' },
      { from: [51.51, -0.13], to: [35.68, 139.65], color: '#34d399' },
    ],
  },
  glossary_inline: {
    term: 'Idempotency key',
    definition: 'A client-generated token ensuring a retried API request executes at most once.',
  },
  glossary_term: {
    term: 'Backpressure',
    definition:
      'A flow-control mechanism where a slow consumer signals an upstream producer to pause or slow emission.',
    link_text: 'Read architecture notes',
    link_url: 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Concepts',
  },
  glow_button: {
    label: 'Deploy to production',
    state: 'ready',
    color_ready: '#38bdf8',
    color_fired: '#34d399',
    size: 'md',
    description: 'Zero-downtime rolling deploy across 12 replicas',
  },
  glowing_stat: {
    value: '99.98',
    suffix: '%',
    label: 'Global availability',
    colour: '#22d3ee',
    glow: true,
  },
  gmail_inbox: {
    title: 'Priority Inbox',
    accent: '#6366f1',
    items: [
      {
        from: 'Maya Lin <maya@acme.dev>',
        subject: 'Q4 architecture review notes',
        snippet:
          'Attached the updated latency benchmarks and regional failover checklist for Friday.',
        date: '10m ago',
        unread: true,
      },
      {
        from: 'GitHub <noreply@github.com>',
        subject: '[arena-v3] PR #412 merged into main',
        snippet: 'All 18 checks passed. Preview deployment is live on staging.',
        date: '1h ago',
        unread: true,
      },
      {
        from: 'Devon Brooks <devon@acme.dev>',
        subject: 'Design tokens handoff',
        snippet: 'Updated the Aurora glass elevation variables and dark-mode contrast ratios.',
        date: 'Yesterday',
        unread: false,
      },
    ],
  },
  gmail_summary: {
    query: 'is:unread label:engineering',
    max_results: 5,
    items: [
      {
        from: 'PagerDuty <alerts@pagerduty.com>',
        subject: '[Resolved] EU-West worker queue depth',
        date: 'Today',
        snippet: 'Auto-scaler added 4 instances; queue drained in 92 seconds.',
      },
      {
        from: 'Priya Nair <priya@acme.dev>',
        subject: 'Release 2.14 cut window',
        date: 'Yesterday',
        snippet: 'Freezing main at 16:00 UTC unless any blockers surface.',
      },
    ],
  },
  gmail_unread_count: {
    title: 'Unread by Label',
    accent: '#ea4335',
    labels: ['INBOX', 'Engineering', 'Alerts', 'Billing'],
    counts: { INBOX: 14, Engineering: 5, Alerts: 0, Billing: 2 },
  },
  google_icon: {
    name: 'rocket_launch',
    size: '28px',
    color: '#6366f1',
    label: 'Launch ready',
    inline: true,
  },
  gradient_border_card: {
    title: 'Aurora Compute Tier',
    content:
      'Dedicated **NVMe scratch volumes** with sub-second cold starts and automatic regional failover.',
    colours: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'],
    angle: 135,
    padding: '24px',
    radius: '16px',
  },
  gradient_heading: {
    text: 'Ship faster with composable surfaces',
    size: '2.25rem',
    weight: 900,
    align: 'left',
  },
  gradient_hero: {
    badge: 'Release 3.2',
    title: 'Real-time intelligence, rendered natively',
    subtitle:
      'Stream structured responses directly into interactive Aurora components with zero boilerplate.',
    accent: '#4f46e5',
    accent2: '#8b5cf6',
    align: 'left',
    cta_label: 'Explore docs',
    cta_url: 'https://example.com/docs',
  },
  gradient_mesh_live: {
    eyebrow: 'Live Telemetry',
    title: 'Ambient mesh canvas',
    body: 'Soft value-noise blobs drift continuously and respond to pointer movement while honouring reduced motion.',
    align: 'left',
    colors: ['#38bdf8', '#818cf8', '#f472b6'],
    background: '#070a12',
    density: 'normal',
    motion: 'normal',
    speed: 'normal',
    height: 320,
    interactive: true,
  },
  gradient_text: {
    text: 'Fluid gradient typography',
    from: '#4f46e5',
    via: '#a855f7',
    to: '#06b6d4',
    size: '2rem',
    weight: '800',
    duration: 4,
  },
}
