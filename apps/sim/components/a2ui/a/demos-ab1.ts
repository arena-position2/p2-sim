import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  abbr_tooltip: {
    text: 'SLO',
    title: 'Service Level Objective — target reliability threshold agreed with stakeholders.',
  },
  accordion_item: {
    header: 'How are workspace API keys scoped?',
    content:
      'Each key is bound to a single workspace and inherits the role of its creator. Rotate keys anytime without downtime using overlapping expiry windows.',
  },
  achievement_badge: {
    title: 'Zero-Downtime Shipper',
    description: 'Completed 10 consecutive production deployments with zero rollbacks.',
    icon: '🚀',
    unlocked_at: '2026-11-18',
    color: '#f59e0b',
    size: 'card',
  },
  action_items: {
    title: 'Post-Incident Action Items',
    items: [
      {
        action: 'Add circuit breaker on billing webhook consumer',
        owner: 'Maya Lin',
        due: 'Dec 6',
        status: 'in_progress',
      },
      {
        action: 'Backfill missing idempotency keys in EU cluster',
        owner: 'Devon Park',
        due: 'Dec 5',
        status: 'done',
      },
      {
        action: 'Document failover runbook for primary Redis shard',
        owner: 'Samira Rao',
        due: 'Dec 9',
        status: 'open',
      },
    ],
  },
  action_required_card: {
    title: 'Approve Q4 Production Budget Transfer',
    description:
      'Compute spend in `us-east-1` reached 92% of the monthly cap. Approve the reserve allocation to avoid throttling.',
    action_label: 'Review & Approve',
    action_url: 'https://example.com/approvals/q4-budget',
    icon: 'shield',
  },
  actual_vs_estimate: {
    label: 'Kitchen Renovation Cost',
    actual: 4280,
    estimate: 1950,
    unit: '€',
    show_total: true,
    actual_label: 'Spent so far',
    estimate_label: 'Still to come',
    total_label: 'Committed',
    caption: 'Cabinetry and plumbing are invoiced; tiling and electrical finish remain estimated.',
    accent: '#0f766e',
  },
  adsb_feed: {
    name: 'lfbo-tma',
    lat_min: 43.1,
    lat_max: 44.2,
    lon_min: 0.7,
    lon_max: 2.0,
    refresh: 15,
    filter_ground: true,
    cache: 15,
  },
  agenda_block: {
    title: 'Design Systems Summit — Day 1',
    date: 'Dec 10, 2026',
    accent: '#6366f1',
    slots: [
      {
        time: '09:00',
        title: 'Opening Keynote: Adaptive Surfaces',
        speaker: 'Elena Vance',
        location: 'Main Hall',
        type: 'keynote',
      },
      { time: '10:15', title: 'Coffee & Networking', location: 'Atrium', type: 'break' },
      {
        time: '10:45',
        title: 'Building Accessible Token Pipelines',
        speaker: 'Marcus Chen',
        location: 'Studio B',
        type: 'workshop',
        description: 'Hands-on lab migrating legacy CSS variables to multi-theme tokens.',
      },
      {
        time: '12:15',
        title: 'Panel: AI-Generated UI Guardrails',
        speaker: 'Priya Nair & Guests',
        location: 'Main Hall',
        type: 'panel',
      },
    ],
  },
  agent_sketchpad: {
    label: 'Coastal Lighthouse Sketch',
    viewBox: '0 0 400 200',
    strokes: [
      {
        label: 'horizon',
        element: '<line x1="20" y1="160" x2="380" y2="160" stroke="#64748b" stroke-width="2" />',
      },
      {
        label: 'tower',
        element:
          '<polygon points="180,160 190,60 210,60 220,160" fill="#e2e8f0" stroke="#334155" stroke-width="2" />',
      },
      {
        label: 'lantern',
        element:
          '<rect x="188" y="42" width="24" height="18" rx="3" fill="#fbbf24" stroke="#334155" stroke-width="2" />',
      },
      {
        label: 'beam',
        element:
          '<path d="M212,51 L340,28 M212,51 L340,74" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" />',
      },
    ],
  },
  ai_build_trace: {
    model: 'gemini-2.5-pro',
    prompt_tokens: 14820,
    thinking_tokens: 3420,
    output_tokens: 2610,
    total_tokens: 20850,
  },
  airspace_command_deck: {
    chyron_title: 'LFBO TMA · APPROACH',
    chyron_subtitle: 'Toulouse Blagnac Sector North · RWY 32L/32R Active',
    ticker_text: 'AFR6129 CLEARED ILS 32L · EZY4218 DESCEND FL045 · LFBO QNH 1018',
    panel_type: 'supervisor',
    panel_title: 'TMA TRAFFIC',
    lockedCallsign: 'AFR6129',
    zoom: 35,
    height: 440,
  },
  alert_banner: {
    text: 'Scheduled database maintenance begins Saturday at **02:00 UTC**. Read-only mode lasts ~10 minutes.',
    variant: 'warning',
    action_label: 'Status Page',
    action_url: 'https://example.com/status',
  },
  ambient_gradient: {
    title: 'Aurora Adaptive Workspace',
    text: 'Composable surfaces that respond to live data, theme context, and user intent without manual layout plumbing.',
  },
  anchor_list: {
    anchors: [
      { label: 'Architecture Overview', url: '#architecture', target_id: 'architecture' },
      { label: 'Security & Sandbox Rules', url: '#security', target_id: 'security' },
      { label: 'Performance Benchmarks', url: '#benchmarks', target_id: 'benchmarks' },
      { label: 'Migration Checklist', url: '#migration', target_id: 'migration' },
    ],
  },
  animated_beam: {
    from_label: 'Ingest API',
    to_label: 'Vector Index',
    label: 'Streaming Pipeline',
    body: 'Documents are chunked, embedded, and upserted within 180ms p95.',
    active: true,
    color: '#38bdf8',
    speed: 'normal',
    curved: true,
  },
  animated_border: {
    from: '#6366f1',
    via: '#0ea5e9',
    to: '#ec4899',
    speed: 4,
    padding: '20px',
    radius: '16px',
    content:
      '**Featured Release:** Streaming tool execution with live partial outputs is now enabled for all workspaces.',
  },
  animated_border_card: {
    title: 'Pro Plan Unlocked',
    body: 'Your workspace now includes **unlimited workflows**, custom egress gateways, and 90-day audit retention.',
    accent: '#38bdf8',
    accent2: '#818cf8',
    speed: 'normal',
    border_width: 2,
  },
}
