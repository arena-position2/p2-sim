import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  animated_counter: {
    duration: 1.8,
    counters: [
      { value: 14820, label: 'Active workflows', suffix: '+', color: '#38bdf8' },
      { value: 99.98, label: 'Uptime SLA', suffix: '%', color: '#34d399' },
      { value: 42, label: 'Median latency', suffix: 'ms', color: '#818cf8' },
    ],
  },
  annotated_code: {
    language: 'typescript',
    caption: 'Streaming response with AbortSignal cleanup',
    code: [
      'export async function streamSummary(url: string, signal: AbortSignal) {',
      '  const res = await fetch(url, { signal });',
      '  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);',
      '  const reader = res.body.getReader();',
      '  return reader;',
      '}',
    ].join('\n'),
    annotations: [
      {
        line: 2,
        text: "Pass the caller's `AbortSignal` so navigating away cancels the in-flight request.",
      },
      { line: 3, text: 'Guard both `res.ok` and `res.body` before acquiring a stream reader.' },
      { line: 4, text: 'Lock the readable stream to incrementally decode UTF-8 chunks.' },
    ],
  },
  annotation_highlight: {
    text: 'Every request enters the API gateway, passes through rate limiting, and resolves against the read replica before falling back to the primary ledger.',
    notes: [
      {
        term: 'API gateway',
        explanation: 'Terminates TLS, validates JWT signatures, and attaches a correlation ID.',
        color: '#38bdf8',
      },
      {
        term: 'rate limiting',
        explanation:
          'Token-bucket quota enforced per workspace key to protect downstream services.',
        color: '#f59e0b',
      },
      {
        term: 'read replica',
        explanation: 'Low-latency regional replica serving 94% of dashboard queries.',
        color: '#34d399',
      },
    ],
  },
  api_param_table: {
    parameters: [
      {
        name: 'workspace_id',
        type: 'string',
        required: true,
        default: '—',
        description: 'Canonical workspace UUID.',
      },
      {
        name: 'limit',
        type: 'integer',
        required: false,
        default: '25',
        description: 'Maximum records returned per page (1–100).',
      },
      {
        name: 'cursor',
        type: 'string',
        required: false,
        default: '—',
        description: 'Opaque pagination token from the previous response.',
      },
      {
        name: 'include_archived',
        type: 'boolean',
        required: false,
        default: 'false',
        description: 'Include soft-deleted items in the result set.',
      },
    ],
  },
  api_reference: {
    name: '/v2/workflows/{id}/runs',
    kind: 'endpoint',
    method: 'POST',
    description: 'Starts an asynchronous workflow execution with the supplied JSON input payload.',
    deprecated: false,
    parameters: [
      { name: 'id', type: 'string', required: true, description: 'Target workflow identifier.' },
      {
        name: 'input',
        type: 'object',
        required: false,
        default: '{}',
        description: 'Key-value payload passed to the entry block.',
      },
      {
        name: 'timeout_ms',
        type: 'number',
        required: false,
        default: '30000',
        description: 'Maximum execution time before cancellation.',
      },
    ],
    returns: '`202 Accepted` — returns `{ run_id, status, created_at }`.',
    example: {
      label: 'cURL example',
      language: 'bash',
      code: 'curl -X POST https://api.example.com/v2/workflows/wf_123/runs \\\n  -H "Authorization: Bearer $TOKEN" \\\n  -d \'{"input":{"region":"eu-west"}}\'',
    },
  },
  arc_diagram: {
    title: 'Service communication graph',
    order: 'group',
    unit: 'req/s',
    nodes: [
      { id: 'edge', label: 'Edge Proxy', group: 'Ingress' },
      { id: 'auth', label: 'Auth', group: 'Core' },
      { id: 'api', label: 'API Server', group: 'Core' },
      { id: 'worker', label: 'Worker', group: 'Compute' },
      { id: 'queue', label: 'Job Queue', group: 'Compute' },
      { id: 'db', label: 'Postgres', group: 'Data' },
      { id: 'cache', label: 'Redis', group: 'Data' },
    ],
    links: [
      { source: 'edge', target: 'auth', value: 420 },
      { source: 'edge', target: 'api', value: 680 },
      { source: 'api', target: 'auth', value: 310 },
      { source: 'api', target: 'cache', value: 540 },
      { source: 'api', target: 'db', value: 290 },
      { source: 'api', target: 'queue', value: 180 },
      { source: 'queue', target: 'worker', value: 180 },
      { source: 'worker', target: 'db', value: 220 },
    ],
  },
  article_hero: {
    title: 'Designing Resilient Streaming Pipelines',
    subtitle: 'Engineering Deep Dive',
    image_url:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  },
  article_series_nav: {
    series_id: 'distributed-systems-handbook',
    current_part: 2,
  },
  atom_anatomy: {
    label: 'stat_card',
    accent: '#6366f1',
    schema: {
      type: 'stat_card',
      label: 'Monthly Recurring Revenue',
      value: '$128,400',
      delta: '+14.2%',
      is_up: true,
    },
  },
  audio_link: {
    audio_url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3',
    label: 'Listen to Episode 12 (18 min)',
    icon_type: 'headphones',
  },
  audio_player: {
    audio_url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3',
    title: 'Q4 Architecture Review — Audio Summary',
    autoplay: false,
    loop: false,
  },
  aurora_background: {
    title: 'Introducing Aurora Runtime 2.0',
    body: 'Zero-cold-start execution with streaming observability and deterministic replay across every region.',
    colors: ['#38bdf8', '#818cf8', '#34d399'],
    speed: 'slow',
    opacity: 0.55,
    background: '#0a0f1d',
  },
  author_bio_card: {
    name: 'Elena Rostova',
    avatar_url:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    bio: 'Principal systems engineer focused on distributed storage, query planners, and developer tooling.',
    links: {
      GitHub: 'https://github.com/example',
      Website: 'https://example.com',
    },
  },
  avatar_group: {
    avatars: [
      { name: 'Alice Chen', src: 'https://picsum.photos/seed/alice/96/96' },
      { name: 'Marcus Vance', src: 'https://picsum.photos/seed/marcus/96/96' },
      { name: 'Priya Nair', src: 'https://picsum.photos/seed/priya/96/96' },
      { name: "Liam O'Connor" },
    ],
    total_count: 11,
    label: '11 contributors on this release',
  },
}
