import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  image_with_caption: {
    image_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80',
    alt_text: 'Earth from orbit showing city lights across continents at night',
    caption: 'Global edge regions illuminated across three continents — 42 PoPs active in Q4.',
    link_url: 'https://unsplash.com/photos/photo-1451187580459-43490279c0fa',
  },
  incident_log: {
    title: 'Last 7 days — Incident log',
    stamp: '13 – 19 Jul',
    week: [
      { label: 'Mon', count: 0, severity: 'none' },
      { label: 'Tue', count: 1, severity: 'low' },
      { label: 'Wed', count: 0, severity: 'none' },
      { label: 'Thu', count: 2, severity: 'medium' },
      { label: 'Fri', count: 0, severity: 'none' },
      { label: 'Sat', count: 0, severity: 'none' },
      { label: 'Sun', count: 1, severity: 'high' },
    ],
    incidents: [
      {
        service: 'Webhook Dispatcher',
        summary: 'Elevated delivery latency in eu-west-1 following queue shard rebalance',
        severity: 'high',
        duration: '42m',
        when: 'Sun 19',
        ongoing: true,
      },
      {
        service: 'Search Indexer',
        summary: 'Delayed incremental re-indexing for newly uploaded documents',
        severity: 'medium',
        duration: '1h 15m',
        when: 'Thu 16',
        ongoing: false,
      },
      {
        service: 'Billing Portal',
        summary: 'Intermittent 502 responses on PDF invoice downloads',
        severity: 'low',
        duration: '18m',
        when: 'Tue 14',
        ongoing: false,
      },
    ],
  },
  inline_alert: {
    variant: 'warning',
    message: 'API key rotates in 3 days',
    detail: 'Update production secrets before Friday 00:00 UTC to avoid webhook rejections.',
  },
  inline_code: {
    text: 'bunx vitest run src/components/a2ui/atoms.test.tsx',
  },
  intro: {
    series_label: 'Part 1: Streaming Event Pipelines',
    series_url: 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API',
    continuation:
      'we designed backpressure-aware consumers. Here we add idempotent retries and dead-letter queues.',
    note: 'Benchmarks below were captured on a 4-node cluster with synthetic traffic.',
  },
  inventory_table: {
    title: 'Warehouse stock — Q3 hardware',
    items: [
      {
        sku: 'HW-KB-01',
        product: 'Mechanical Keyboard 75%',
        available: 48,
        committed: 12,
        location: 'Oakland A2',
        threshold: 15,
      },
      {
        sku: 'HW-MN-27',
        product: '27-inch 4K IPS Monitor',
        available: 6,
        committed: 9,
        location: 'Oakland B4',
        threshold: 10,
      },
      {
        sku: 'HW-DK-04',
        product: 'Thunderbolt 4 Dock',
        available: 0,
        committed: 5,
        location: 'Austin C1',
        threshold: 8,
      },
      {
        sku: 'HW-MS-02',
        product: 'Ergonomic Wireless Mouse',
        available: 92,
        committed: 18,
        location: 'Austin A1',
        threshold: 20,
      },
    ],
  },
  isometric_mesh: {
    grid: 16,
    height_scale: 1.2,
    colour_low: '#1e1b4b',
    colour_high: '#818cf8',
    bg: '#0d1117',
    height: 340,
    auto_rotate: true,
  },
}
