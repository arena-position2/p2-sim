import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  stat_pulse: {
    title: '30-Day Activity Pulse',
    stamp: 'Nov 1 – Nov 30',
    stats: [
      { value: '1.4M', label: 'Requests', delta: '+14.2%', tone: 'good' },
      { value: '42 ms', label: 'P95 Latency', delta: '-6 ms', tone: 'good' },
      { value: '0.08%', label: 'Error Rate', delta: '+0.02%', tone: 'bad' },
    ],
    trend: {
      bars: [64, 72, 68, 85, 91, 98],
      labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      hot_index: 5,
    },
  },
  status_dashboard: {
    title: 'Platform Services',
    items: [
      { name: 'API Gateway', status: 'operational', description: '99.99% uptime over 30 days' },
      { name: 'Workflow Executor', status: 'operational', description: 'Queue depth nominal' },
      {
        name: 'Search Indexer',
        status: 'degraded',
        description: 'Elevated indexing lag in EU-West',
      },
      { name: 'Billing Webhooks', status: 'maintenance', description: 'Scheduled schema upgrade' },
    ],
  },
  status_pill: {
    label: 'Deployment Healthy',
    color: 'success',
    icon: 'check_circle',
  },
  status_timeline: {
    title: 'Release v4.2 Rollout',
    events: [
      {
        title: 'Build & Test Suite Passed',
        date: '09:05 UTC',
        text: 'All 1,420 checks passed on main.',
        status: 'done',
      },
      {
        title: 'Canary Traffic (10%)',
        date: '09:20 UTC',
        text: 'Latency and error rate within SLO.',
        status: 'done',
      },
      {
        title: 'Regional Rollout (50%)',
        date: '09:42 UTC',
        text: 'Promoting containers across US-East and EU-Central.',
        status: 'active',
      },
      {
        title: 'Full Production Cutover',
        date: '10:15 UTC',
        text: 'Awaiting regional soak verification.',
        status: 'pending',
      },
    ],
  },
  step_progress: {
    current: 3,
    steps: [
      { label: 'Account' },
      { label: 'Workspace' },
      { label: 'Connect Data' },
      { label: 'Launch' },
    ],
  },
  step_reveal_sequence: {
    steps: [
      {
        title: 'Connect Repository',
        text: 'Authorize read access to your Git repository so builds trigger automatically on push.',
      },
      {
        title: 'Configure Environment',
        text: 'Add encrypted runtime secrets and select your target deployment region.',
      },
      {
        title: 'Verify Preview',
        text: 'Inspect the live preview URL and promote to production with a single click.',
      },
    ],
  },
  stepper: {
    label: 'Deployment Pipeline',
    active_index: 2,
    steps: [
      { label: 'Install Dependencies', description: 'Resolved 248 packages from lockfile.' },
      { label: 'Compile & Type-Check', description: 'Zero TypeScript errors across workspaces.' },
      {
        label: 'Run Integration Tests',
        description: 'Executing database and API contract checks.',
      },
      { label: 'Publish Artifact', description: 'Upload immutable bundle to edge registry.' },
    ],
  },
  steps: {
    items: [
      {
        label: 'Create an API key',
        text: 'Open **Settings → API Keys** and generate a scoped token.',
      },
      {
        label: 'Set the environment variable',
        text: 'Export `ARENA_API_KEY` in your local shell or CI runner.',
      },
      {
        label: 'Send a test request',
        text: 'Run a quick health check to verify authentication and latency.',
      },
    ],
  },
  stripe_background: {
    title: 'Early Access Preview',
    text: 'You are viewing the next-generation streaming workspace. Share feedback anytime from the help menu.',
    color1: '#6366f1',
    color2: '#4f46e5',
    speed: 6,
  },
  study_timer: {
    label: 'Deep Work Session',
    focus_mins: 25,
    break_mins: 5,
  },
  subheading: {
    text: 'Architecture & Data Flow',
  },
  summary_box: {
    title: 'Executive Summary',
    text: 'Migrating read queries to the edge replica cut P95 response times by **41%** while keeping write consistency unchanged across all regions.',
  },
  sunburst: {
    title: 'Cloud Spend Breakdown',
    unit: 'USD',
    items: [
      { path: ['Compute', 'Kubernetes'], name: 'API Pods', value: 4200 },
      { path: ['Compute', 'Kubernetes'], name: 'Workers', value: 2800 },
      { path: ['Compute', 'Serverless'], name: 'Edge Functions', value: 1450 },
      { path: ['Storage'], name: 'Postgres Primary', value: 3100 },
      { path: ['Storage'], name: 'Object Store', value: 950 },
      { path: ['Observability'], name: 'Logs & Traces', value: 1200 },
      { path: ['Observability'], name: 'Metrics', value: 640 },
    ],
  },
  surface_map: {
    title: 'One Schema. Four Surfaces.',
    surfaces: [
      {
        name: 'GAS Web App',
        icon: '⚡',
        desc: 'Live web app · GAS runtime · URL = content',
        color: '#6366f1',
      },
      {
        name: 'Meet Stage',
        icon: '📺',
        desc: 'Full-screen · Live demos · Audience view',
        color: '#8b5cf6',
      },
      {
        name: 'Google Sites HTML',
        icon: '📄',
        desc: 'Blog / docs · SEO · Static publish',
        color: '#3b82f6',
      },
      {
        name: 'Google Chat',
        icon: '💬',
        desc: 'Cards · Bots · Workspace native',
        color: '#06b6d4',
      },
    ],
  },
  surface_unlocked: {
    icon: '⚡',
    sub: 'NEW SURFACE UNLOCKED',
    surface: 'Interactive Canvas Renderer',
  },
  svg_path_draw: {
    shape: 'infinity',
    width: 3,
    duration: 1.8,
    label: 'Continuous feedback loop',
  },
  swimlane: {
    title: 'Incident Response Flow',
    roles: ['On-Call', 'Engineering', 'Comms'],
    phases: ['Detect', 'Mitigate', 'Resolve'],
    tasks: [
      { role: 'On-Call', phase: 'Detect', task: 'Acknowledge alert and assess blast radius' },
      { role: 'Comms', phase: 'Detect', task: 'Post initial status page update' },
      {
        role: 'Engineering',
        phase: 'Mitigate',
        task: 'Roll back offending release or feature flag',
      },
      { role: 'On-Call', phase: 'Resolve', task: 'Confirm SLO recovery and close incident' },
      { role: 'Comms', phase: 'Resolve', task: 'Publish customer postmortem summary' },
    ],
  },
}
