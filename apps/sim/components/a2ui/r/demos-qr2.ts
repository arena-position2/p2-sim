import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  reflection_prompt: {
    prompt: 'Which bottleneck in your current workflow would save the most time if automated?',
    prompt_id: 'workflow-bottleneck',
    placeholder: 'Describe the step, how often it happens, and what slows it down…',
    accent: '#6366f1',
  },
  related_posts_grid: {
    posts: [
      {
        topic: 'Architecture',
        title: 'Designing Event-Driven Pipelines with Backpressure',
        url: 'https://example.com/posts/event-driven-backpressure',
      },
      {
        topic: 'Performance',
        title: 'Cutting Cold Start Latency by 60% in Edge Workers',
        url: 'https://example.com/posts/edge-cold-starts',
      },
      {
        topic: 'Observability',
        title: 'Structured Traces vs. Metrics: Choosing the Right Signal',
        url: 'https://example.com/posts/traces-vs-metrics',
      },
    ],
  },
  release_notes: {
    title: 'v2.4.0 — Spring Release',
    added: [
      'Streaming tool outputs directly into workflow execution logs.',
      'Keyboard shortcuts for quick node insertion and canvas zoom.',
    ],
    fixed: [
      'Resolved duplicate webhook deliveries after transient 502 retries.',
      'Fixed dark-mode contrast on nested table headers.',
    ],
    changed: ['Default retry backoff now uses capped exponential jitter.'],
  },
  renderer_stats: {
    stats: [
      { value: '420+', label: 'Native Atoms' },
      { value: '12ms', label: 'Median Render' },
      { value: '99.9%', label: 'Schema Coverage' },
      { value: '0', label: 'Unsafe HTML Sinks' },
    ],
    sub: 'Measured across production workspace renders in Q4',
    accent: '#6366f1',
  },
  repo_links: {
    links: [
      { label: 'Core SDK', url: 'https://github.com/a2uicatalog/a2ui' },
      { label: 'Schema Registry', url: 'https://github.com/a2uicatalog/schemas' },
      { label: 'Starter Templates', url: 'https://github.com/a2uicatalog/templates' },
    ],
  },
  resources_list: {
    items: [
      {
        title: 'Q4 Architecture Brief',
        size: '2.4 MB',
        type: 'pdf',
        url: 'https://example.com/files/q4-brief.pdf',
      },
      {
        title: 'Benchmark Dataset',
        size: '840 KB',
        type: 'csv',
        url: 'https://example.com/files/benchmarks.csv',
      },
      {
        title: 'OpenAPI Specification',
        size: '118 KB',
        type: 'yaml',
        url: 'https://example.com/files/openapi.yaml',
      },
      {
        title: 'Migration Scripts Bundle',
        size: '3.1 MB',
        type: 'zip',
        url: 'https://example.com/files/migrations.zip',
      },
    ],
  },
  reveal: {
    animation: 'stagger',
    duration: 500,
    delay: 60,
    stagger_delay: 120,
    blocks: [
      { type: 'heading', text: 'Staggered Section Reveal', level: 3 },
      {
        type: 'body',
        text: 'Each nested block enters smoothly in sequence when scrolled into view.',
      },
      {
        type: 'stat_card',
        label: 'Activation Lift',
        value: '+28%',
        delta: '+4.2% MoM',
        is_up: true,
      },
    ],
  },
  reveal_line: {
    text: 'Ship Interfaces at the Speed of Thought',
    duration: 850,
    delay: 150,
    weight: 800,
  },
  reveal_on_scroll: {
    title: 'Built for Progressive Disclosure',
    body: 'Key takeaways glide into place as the reader reaches them, keeping long reports scannable without overwhelming the viewport.',
    direction: 'up',
    duration: 0.7,
    accent: '#6366f1',
  },
  review_callout: {
    product_name: 'Aurora Workspace',
    rating: 5,
    max_rating: 5,
    review_text:
      'Cut our weekly reporting cycle from half a day to fifteen minutes. The interactive briefs actually get read by leadership.',
    author_name: 'Elena Rostova',
  },
  ripple_button: {
    label: 'Launch Interactive Demo',
    icon: 'rocket',
    accent: '#6366f1',
    size: 'md',
    align: 'center',
  },
  risk_flag: {
    title: 'Launch Readiness Risks',
    risks: [
      {
        level: 'critical',
        title: 'Database connection pool saturation',
        description: 'Peak traffic replay exceeded 85% of available primary connections.',
        mitigation: 'Enable PgBouncer transaction pooling before general availability.',
      },
      {
        level: 'high',
        title: 'Third-party webhook rate ceiling',
        description: 'Partner API throttles bursts above 250 req/min.',
        mitigation: 'Route outbound notifications through the queued worker pool.',
      },
      {
        level: 'medium',
        title: 'Legacy CSV export timeout',
        description: 'Workspaces with >100k rows hit the 30s synchronous gateway limit.',
        mitigation: 'Move large exports to asynchronous signed-URL delivery.',
      },
      {
        level: 'low',
        title: 'Safari 16 font-weight fallback',
        description: 'Variable display heading renders slightly bolder on older Safari.',
        mitigation: 'Pin static woff2 weights in the next typography refresh.',
      },
    ],
  },
  roadmap_card: {
    title: '2026 Platform Roadmap',
    periods: [
      {
        label: 'Q1 2026',
        items: [
          { text: 'Native A2UI atom runtime', status: 'done' },
          { text: 'Audit log export API', status: 'done' },
        ],
      },
      {
        label: 'Q2 2026',
        items: [
          { text: 'Multi-region read replicas', status: 'in-progress' },
          { text: 'Granular RBAC policies', status: 'done' },
        ],
      },
      {
        label: 'Q3 2026',
        items: [
          { text: 'Real-time collaborative editing', status: 'planned' },
          { text: 'Custom plugin marketplace', status: 'planned' },
        ],
      },
      {
        label: 'Q4 2026',
        items: [{ text: 'On-premise air-gapped runner', status: 'deferred' }],
      },
    ],
  },
  rubric_card: {
    title: 'Technical Design Review Rubric',
    levels: ['Beginning', 'Developing', 'Proficient', 'Exemplary'],
    accent: '#6366f1',
    criteria: [
      {
        criterion: 'Problem Framing',
        descriptors: [
          'Goals are vague or missing constraints.',
          'States goals but omits non-goals.',
          'Clear goals, non-goals, and user impact.',
          'Quantified goals with clear trade-off matrix.',
        ],
      },
      {
        criterion: 'Reliability & Failure Modes',
        descriptors: [
          'Happy path only.',
          'Lists basic error states.',
          'Covers retries, timeouts, and rollback plan.',
          'Full blast-radius analysis with load targets.',
        ],
      },
      {
        criterion: 'Observability',
        descriptors: [
          'No metrics or alerts defined.',
          'Basic request logging only.',
          'Key SLIs, dashboards, and alert thresholds.',
          'End-to-end traces tied to runbooks.',
        ],
      },
    ],
  },
}
