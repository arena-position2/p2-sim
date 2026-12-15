import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  tab_bar: {
    tabs: [
      { label: 'Overview', icon: 'home', is_active: true },
      { label: 'Deployments', icon: 'rocket_launch', is_active: false },
      { label: 'Metrics', icon: 'bar_chart', is_active: false },
      { label: 'Settings', icon: 'settings', is_active: false },
    ],
  },
  tab_group: {
    target: 'import_mode',
    options: [
      { value: 'url', label: 'From URL', selected: true },
      { value: 'upload', label: 'Upload file' },
      { value: 'paste', label: 'Paste text' },
    ],
    panels: {
      url: [
        {
          type: 'text_callout',
          variant: 'info',
          title: 'Fetch a public webpage',
          description:
            'Enter an HTTPS URL and we will extract the main article text automatically.',
        },
      ],
      upload: [
        {
          type: 'text_callout',
          variant: 'neutral',
          title: 'Supported formats',
          description: 'Upload PDF, Markdown, or plain text files up to 25 MB.',
        },
      ],
      paste: [
        {
          type: 'text_callout',
          variant: 'success',
          title: 'Quick import',
          description: 'Paste notes or transcripts directly to index them immediately.',
        },
      ],
    },
  },
  tabbed_code: {
    tabs: [
      {
        label: 'TypeScript',
        language: 'ts',
        code: "const res = await fetch('https://api.example.com/v1/runs', {\n  method: 'POST',\n  headers: { Authorization: `Bearer ${token}` },\n});\nconst data = await res.json();",
      },
      {
        label: 'Python',
        language: 'python',
        code: "import httpx\n\nres = httpx.post(\n    'https://api.example.com/v1/runs',\n    headers={'Authorization': f'Bearer {token}'},\n)\nprint(res.json())",
      },
      {
        label: 'cURL',
        language: 'bash',
        code: 'curl -X POST https://api.example.com/v1/runs \\\n  -H "Authorization: Bearer $TOKEN"',
      },
    ],
  },
  table: {
    caption: 'Regional latency percentiles (last 24h)',
    col_widths: ['36%', '22%', '22%', '20%'],
    headers: ['Region', 'p50 (ms)', 'p99 (ms)', 'Status'],
    rows: [
      ['us-east-1', '42', '118', 'Healthy'],
      ['eu-west-1', '58', '146', 'Healthy'],
      ['ap-southeast-1', '94', '235', 'Degraded'],
      ['sa-east-1', '112', '268', 'Healthy'],
    ],
  },
  table_of_contents: {
    headings: [
      { level: 1, text: 'Architecture Overview', id: 'architecture' },
      { level: 2, text: 'Request Lifecycle', id: 'lifecycle' },
      { level: 2, text: 'Caching Strategy', id: 'caching' },
      { level: 1, text: 'Security Model', id: 'security' },
      { level: 2, text: 'Token Validation', id: 'tokens' },
    ],
  },
  tag_cloud: {
    title: 'Most frequent incident topics',
    min_size: 12,
    max_size: 24,
    tags: [
      { label: 'PostgreSQL', weight: 9 },
      { label: 'Rate Limits', weight: 7 },
      { label: 'Webhooks', weight: 6 },
      { label: 'OAuth', weight: 5 },
      { label: 'DNS', weight: 4 },
      { label: 'TLS', weight: 3 },
      { label: 'Queues', weight: 5 },
    ],
  },
  take_away_card: {
    headline: 'Cutting p99 queue wait by 60% lifted checkout conversion more than any UI redesign.',
    sub: 'Q3 Infrastructure Review',
    accent: '#6366f1',
  },
  task_list: {
    title: 'Release v2.4 Checklist',
    tasks: [
      {
        id: 't1',
        text: 'Run zero-downtime migration dry run',
        completed: true,
        priority: 'high',
        due_date: 'Dec 4',
        assignee: 'Maya Lin',
      },
      {
        id: 't2',
        text: 'Verify webhook retry backoff on staging',
        completed: true,
        priority: 'medium',
        due_date: 'Dec 4',
        assignee: 'Devon Park',
      },
      {
        id: 't3',
        text: 'Publish SDK changelog and upgrade guide',
        completed: false,
        priority: 'medium',
        due_date: 'Dec 5',
        assignee: 'Samira Patel',
      },
      {
        id: 't4',
        text: 'Monitor error budget for 24h post-deploy',
        completed: false,
        priority: 'low',
        due_date: 'Dec 6',
        assignee: 'Alex Rivera',
      },
    ],
  },
  tasks_today: {
    title: "Today's Tasks",
    list_name: 'Engineering',
    items: [
      { id: 'td1', title: 'Review PR #418 for streaming parser', due: '11:00 AM', completed: true },
      { id: 'td2', title: 'Finalize Q4 capacity forecast', due: '2:30 PM', completed: false },
      { id: 'td3', title: 'Pair on flaky integration test', due: '4:00 PM', completed: false },
    ],
  },
  terminal_boot: {
    title: 'Worker startup',
    speed: 320,
    lines: [
      'Loading runtime config (prod-us-east)...',
      'Connecting to PostgreSQL pool... OK',
      'Warming Redis session cache... OK',
      '✓ Listening on port 3000 in 412ms',
    ],
  },
  ternary_plot: {
    title: 'Soil texture samples',
    a_label: 'Clay',
    b_label: 'Sand',
    c_label: 'Silt',
    connect: false,
    points: [
      { label: 'Loam A', a: 20, b: 40, c: 40 },
      { label: 'Sandy Clay', a: 45, b: 48, c: 7 },
      { label: 'Silty Loam', a: 15, b: 20, c: 65 },
      { label: 'Clay Loam', a: 34, b: 33, c: 33 },
      { label: 'Silt Rich', a: 10, b: 12, c: 78 },
    ],
  },
  testimonial_card: {
    text: 'Switching our internal workflows cut onboarding time from two weeks to an afternoon, with full audit visibility.',
    author_name: 'Elena Rostova',
    author_title: 'VP of Operations, Northwind Labs',
    author_avatar_url:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop',
    rating: 5,
  },
  text_block: {
    text: "Every protected endpoint validates the caller's **workspace role** before executing business logic, keeping internal APIs and agent tools consistent.",
  },
  text_callout: {
    variant: 'info',
    title: 'Good to know',
    description:
      'Scheduled runs automatically pause after five consecutive failures and notify workspace admins.',
  },
}
