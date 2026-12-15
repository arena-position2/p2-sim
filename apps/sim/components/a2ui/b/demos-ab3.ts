import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  badge_showcase: {
    title: 'Course Achievements',
    columns: 4,
    badges: [
      {
        id: 'first-run',
        label: 'First Build',
        icon: '🚀',
        description: 'Shipped your first workflow',
      },
      { id: 'speedster', label: 'Sub-100ms', icon: '⚡', description: 'Optimized p95 latency' },
      { id: 'guardian', label: 'Zero Errors', icon: '🛡️', description: '7 days without alerts' },
      {
        id: 'architect',
        label: 'Scale Master',
        icon: '🏗️',
        description: 'Deploy to 3 regions',
        locked: true,
      },
    ],
  },
  before_after: {
    language: 'typescript',
    before_label: 'Before (nested callbacks)',
    after_label: 'After (async / await)',
    before:
      'fetchUser(id, (err, user) => {\n  if (err) return handle(err);\n  fetchOrders(user.id, (e, orders) => {\n    render(orders);\n  });\n});',
    after:
      'const user = await fetchUser(id);\nconst orders = await fetchOrders(user.id);\nrender(orders);',
    caption: 'Flattening async flows improves readability and error propagation.',
  },
  before_after_stack: {
    before_label: 'Legacy setup',
    after_label: 'Unified runtime',
    items: [
      'Provision VMs',
      'Configure reverse proxy',
      'Manage TLS certs',
      'Wire CI/CD scripts',
      'Patch OS weekly',
    ],
    result: 'One deploy command',
    delay: 0.35,
  },
  benchmark_comparison: {
    items: [
      { label: 'Rust (SIMD)', value: 940, unit: 'MB/s' },
      { label: 'Go (native)', value: 610, unit: 'MB/s' },
      { label: 'Bun (TS)', value: 485, unit: 'MB/s' },
      { label: 'Python 3.12', value: 140, unit: 'MB/s' },
    ],
  },
  bento_grid: {
    heading: 'Platform Highlights',
    columns: 3,
    tiles: [
      {
        title: 'Edge Routing',
        subtitle: 'Sub-20ms global request routing with automatic failover.',
        icon: 'zap',
        span: 2,
        color: '#6366f1',
      },
      {
        title: 'Zero-Downtime Deploys',
        subtitle: 'Atomic rollbacks in a single click.',
        icon: 'shield',
        span: 1,
        color: '#10b981',
      },
      {
        title: 'Live Telemetry',
        subtitle: 'Traces, logs, and metrics unified in one timeline.',
        icon: 'activity',
        span: 1,
        color: '#0ea5e9',
      },
      {
        title: 'Team Permissions',
        subtitle: 'Fine-grained role controls across workspaces and environments.',
        icon: 'users',
        span: 2,
        color: '#f59e0b',
      },
    ],
  },
  big_reveal: {
    text: '99.98%',
    sub: 'Uptime recorded across all production regions over the past 12 months',
    color: '#6366f1',
  },
  block_robot: {
    angle: 28,
    elevation: 26,
    look: 'studio',
    ratio: '16:9',
    label: 'Brick robot',
  },
  block_rocket: {
    angle: -20,
    elevation: 26,
    look: 'studio',
    ratio: '16:9',
    label: 'Brick rocket',
  },
  blockquote: {
    text: 'Simplicity is prerequisite for reliability.',
    attribution: 'Edsger W. Dijkstra',
  },
  blockquote_with_avatar: {
    quote: 'Moving our data pipeline to declarative components cut onboarding time in half.',
    author_name: 'Maya Lin',
    author_title: 'Staff Platform Engineer',
    avatar_url:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
  },
  blur_fade_in: {
    title: 'Progressive Reveal',
    body: 'Content enters smoothly from a soft blur, keeping focus on the **key takeaway** without jarring layout shifts.',
    speed: 'normal',
    direction: 'up',
  },
  body: {
    text: 'Well-structured prose keeps readers oriented. Use **bold** for emphasis, *italics* for nuance, and `inline code` for identifiers.',
  },
  box_plot: {
    title: 'API Response Time by Region',
    x_label: 'Latency',
    unit: 'ms',
    show_mean: true,
    groups: [
      { label: 'US-East', values: [42, 46, 48, 51, 53, 55, 58, 62, 79] },
      { label: 'EU-West', values: [64, 68, 71, 74, 77, 81, 85, 90, 118] },
      { label: 'AP-South', values: [95, 102, 108, 112, 119, 124, 130, 138, 145] },
    ],
  },
  breadcrumb: {
    items: [
      { label: 'Workspace', url: '/workspace', is_current: false },
      { label: 'Analytics', url: '/workspace/analytics', is_current: false },
      { label: 'Latency Report', url: '/workspace/analytics/latency', is_current: true },
    ],
  },
  brevet_timeline: {
    title: 'Key Milestones',
    accent: '#3b82f6',
    events: [
      {
        date: '1945',
        title: 'End of World War II',
        desc: 'Creation of the United Nations and start of post-war reconstruction.',
      },
      {
        date: '1957',
        title: 'Treaty of Rome',
        desc: 'Six European nations establish the European Economic Community.',
      },
      {
        date: '1989',
        title: 'Fall of the Berlin Wall',
        desc: 'Symbolic end of the Cold War division across Europe.',
      },
    ],
  },
  brick_build_3d: {
    shape: 'house',
    look: 'instructions',
    picker: true,
    checks: true,
    parts: true,
    height: 340,
  },
  bullet_list: {
    items: [
      { label: 'Fast startup', text: 'Cold starts stay under 50 ms across edge regions.' },
      { label: 'Type-safe schemas', text: 'Every payload is validated before rendering.' },
      { label: 'Accessible by default', text: 'Keyboard navigation and ARIA labels built in.' },
    ],
  },
}
