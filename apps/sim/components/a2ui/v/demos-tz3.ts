import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  variant_selector: {
    name: 'compute-tier',
    label: 'Select compute tier',
    default_value: 'pro',
    items: [
      { value: 'starter', title: 'Starter', description: '2 vCPU · 4 GB RAM' },
      { value: 'pro', title: 'Pro', description: '8 vCPU · 16 GB RAM' },
      { value: 'scale', title: 'Scale', description: '32 vCPU · 64 GB RAM' },
    ],
  },
  venn_diagram: {
    title: 'Platform capabilities',
    set_a_name: 'Frontend',
    set_b_name: 'Backend',
    set_c_name: 'Data',
    set_a_exclusive: ['Design tokens', 'SSR routing'],
    set_b_exclusive: ['Rate limiting', 'Webhooks'],
    set_c_exclusive: ['Feature store', 'ETL jobs'],
    intersection: ['Auth sessions', 'OpenAPI types'],
    intersection_ac: ['Client telemetry'],
    intersection_bc: ['Event streams'],
    intersection_abc: ['Observability'],
  },
  version_badge: {
    version: '2.4.0',
    status: 'beta',
  },
  versus_block: {
    entity_a_name: 'PostgreSQL',
    entity_a_description: 'ACID relational database with rich indexing and JSONB support.',
    entity_a_image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=320&q=80',
    entity_b_name: 'Redis',
    entity_b_description: 'In-memory key-value store built for sub-millisecond reads and pub/sub.',
    entity_b_image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=320&q=80',
    comparison_points: [
      { label: 'Typical latency', a: '1–5 ms', b: '< 0.5 ms' },
      { label: 'Primary use', a: 'System of record', b: 'Caching & queues' },
      { label: 'Query model', a: 'Full SQL + joins', b: 'Key & data structures' },
    ],
  },
  video_card: {
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=640&q=80',
    title: 'Architecture Walkthrough: Streaming UI Components',
    description: 'A 6-minute tour of how declarative schemas render into native React components.',
    alt_text: 'Studio monitor showing video editing timeline',
  },
  video_checkpoint: {
    youtube_id: 'dQw4w9WgXcQ',
    title: 'Distributed Systems Basics',
    checkpoints: [
      {
        at_seconds: 45,
        question: 'Which property does a quorum write guarantee when W + R > N?',
        options: ['Zero latency', 'Read-your-writes consistency', 'Unlimited throughput'],
        correct: 1,
        explanation:
          'Overlapping read and write quorums ensure at least one replica holds the latest write.',
      },
      {
        at_seconds: 120,
        question: 'Why use exponential backoff with jitter on retries?',
        options: ['To prevent thundering herds', 'To reduce payload size', 'To bypass TLS'],
        correct: 0,
        explanation:
          'Jitter spreads retry attempts across time so recovering services are not overwhelmed.',
      },
    ],
  },
  video_pair: {
    caption: 'Compare baseline vs. optimized render pipelines side by side.',
    left: {
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      label: 'Before: Unbatched updates',
    },
    right: {
      url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      label: 'After: Concurrent transitions',
    },
  },
  video_thumbnail: {
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=640&q=80',
    alt_text: 'Camera operator filming keynote presentation',
    title: 'Keynote Replay: Aurora 3.0 Release',
  },
  voronoi: {
    title: 'Service depot catchment zones',
    x_label: 'East–West (km)',
    y_label: 'North–South (km)',
    unit: 'orders/day',
    sites: [
      { x: 12, y: 18, label: 'North Hub', group: 'Express', value: 420 },
      { x: 38, y: 24, label: 'Harbor', group: 'Standard', value: 310 },
      { x: 65, y: 15, label: 'Eastgate', group: 'Express', value: 510 },
      { x: 24, y: 52, label: 'Midtown', group: 'Express', value: 640 },
      { x: 54, y: 48, label: 'Riverfront', group: 'Standard', value: 290 },
      { x: 78, y: 56, label: 'Airport', group: 'Priority', value: 475 },
      { x: 18, y: 82, label: 'Westside', group: 'Standard', value: 230 },
      { x: 62, y: 84, label: 'South Park', group: 'Priority', value: 385 },
    ],
  },
  vote_button_group: {
    title: 'Next quarter priority',
    style: 'pill',
    allow_multi: false,
    options: [
      { label: 'Offline mode', value: 'offline', votes: 42 },
      { label: 'Keyboard shortcuts', value: 'shortcuts', selected: true, votes: 68 },
      { label: 'Custom themes', value: 'themes', votes: 29 },
    ],
  },
}
