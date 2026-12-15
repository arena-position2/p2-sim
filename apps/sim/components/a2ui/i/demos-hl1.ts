import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  icon_badge: {
    name: 'rocket_launch',
    icon_size: '24',
    bg: '#6366f1',
    color: '#ffffff',
    label: 'Instant Deploy',
  },
  icon_checklist: {
    title: 'Production Readiness',
    items: [
      {
        icon: 'check_circle',
        text: 'Automated schema validation',
        sublabel: 'Runs on every pull request',
      },
      {
        icon: 'security',
        text: 'Role-based access control',
        sublabel: 'Workspace and organization scopes',
      },
      { icon: 'speed', text: 'Edge caching enabled', sublabel: 'Sub-50ms cache hits globally' },
      { icon: 'verified', text: 'Audit trail retention', sublabel: '90-day immutable event log' },
    ],
  },
  icon_feature_grid: {
    title: 'Core Capabilities',
    cols: 3,
    items: [
      {
        icon: 'bolt',
        title: 'Fast Execution',
        text: 'Parallel step orchestration with automatic retry backoff.',
      },
      {
        icon: 'security',
        title: 'Isolated Sandboxes',
        text: 'Strict egress controls and scoped credentials per workspace.',
      },
      {
        icon: 'insights',
        title: 'Live Telemetry',
        text: 'Real-time trace inspection and cost breakdown by run.',
      },
    ],
  },
  icon_list: {
    title: 'How It Works',
    size: 'md',
    items: [
      {
        icon: 'link',
        label: 'Connect data sources',
        text: 'Authorize APIs and databases with scoped OAuth tokens.',
      },
      {
        icon: 'build',
        label: 'Compose steps',
        text: 'Chain prompts, code transforms, and human approvals.',
      },
      {
        icon: 'rocket_launch',
        label: 'Ship with confidence',
        text: 'Version, test, and promote deployments in one click.',
      },
    ],
  },
  icon_row: {
    items: [
      { name: 'security', label: 'SOC 2 Type II', color: '#10b981' },
      { name: 'bolt', label: 'Edge Ready', color: '#6366f1' },
      { name: 'verified', label: '99.99% SLA', color: '#3b82f6' },
      { name: 'lock', label: 'SSO & SCIM', color: '#8b5cf6' },
    ],
  },
  icon_stat_row: {
    cols: 4,
    stats: [
      { icon: 'rocket_launch', value: '1.4M', label: 'Runs / Day', sub: '+18% MoM' },
      { icon: 'speed', value: '62', suffix: 'ms', label: 'Median Latency', sub: 'Global p50' },
      { icon: 'groups', value: '28K', label: 'Active Builders', sub: 'Across 90 countries' },
      {
        icon: 'verified',
        value: '99.98',
        suffix: '%',
        label: 'Reliability',
        sub: 'Rolling 90 days',
      },
    ],
  },
  image: {
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&auto=format&fit=crop',
    alt: 'Close-up of a circuit board with glowing pathways',
    caption: 'Hardware telemetry pipeline captured during load testing.',
  },
  image_hotspots: {
    image_url:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&auto=format&fit=crop',
    alt_text: 'Analytics dashboard overview with interactive callouts',
    hotspots: [
      {
        x_position: 24,
        y_position: 32,
        label: 'KPI Summary',
        content: 'Tracks real-time throughput and error budgets.',
      },
      {
        x_position: 58,
        y_position: 48,
        label: 'Trend Chart',
        content: 'Compares 7-day rolling averages against baseline.',
      },
      {
        x_position: 80,
        y_position: 72,
        label: 'Regional Breakdown',
        content: 'Splits latency across US, EU, and APAC PoPs.',
      },
    ],
  },
  image_pair: {
    left: {
      url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=700&auto=format&fit=crop',
      alt: 'Code editor view',
      caption: 'Before: manual script configuration',
    },
    right: {
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=700&auto=format&fit=crop',
      alt: 'Visual analytics dashboard',
      caption: 'After: live visual telemetry',
    },
  },
}
