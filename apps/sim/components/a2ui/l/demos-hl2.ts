import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  layer_stack: {
    eyebrow: 'Protocol comparison',
    title: 'Agent transport vs. UI wire stack',
    dek: 'How tool invocation and declarative surface rendering line up from bytes to pixels.',
    order: 'bottom_up',
    base_label: 'Bytes on the wire',
    top_label: 'User-visible surface',
    columns: [
      { label: 'MCP', accent: '#6366f1' },
      { label: 'A2UI', accent: '#10b981' },
    ],
    layers: [
      {
        name: 'Transport',
        field: 'stdio / Streamable HTTP',
        note: 'Shared framing over JSON-RPC or SSE streams.',
        examples: ['stdio', 'SSE', 'WebSocket'],
      },
      {
        name: 'Tool & Action',
        cells: [
          {
            field: 'tools/call',
            note: 'Typed JSON arguments and structured results.',
            status: 'present',
          },
          {
            field: 'emit(event)',
            note: 'User interactions dispatched back to the host.',
            status: 'present',
          },
        ],
      },
      {
        name: 'State Binding',
        cells: [
          {
            field: '—',
            note: 'Stateless per call; host manages session memory.',
            status: 'absent',
          },
          {
            field: '$bindState',
            note: 'Two-way bound paths for forms and quizzes.',
            status: 'present',
          },
        ],
      },
      {
        name: 'Surface Catalog',
        cells: [
          {
            field: 'MCP Apps iframe',
            note: 'Optional sandboxed HTML resource.',
            status: 'partial',
          },
          {
            field: 'Native React atoms',
            note: 'Declarative components themed in Aurora.',
            status: 'present',
          },
        ],
      },
    ],
  },
  leaderboard_card: {
    course_id: 'distributed-systems-101',
    score_key: 'final_lab',
    title: 'Cohort leaderboard',
    limit: 5,
    items: [
      { name: 'Priya Nair', score: 98, unit: '%' },
      { name: 'Lucas Meyer', score: 93, unit: '%' },
      { name: 'Hannah Cho', score: 89, unit: '%' },
      { name: 'Devon Brooks', score: 84, unit: '%' },
      { name: 'Sofia Rossi', score: 79, unit: '%' },
    ],
  },
  learning_objectives: {
    objectives: [
      'Model idempotent message handlers that survive duplicate deliveries.',
      'Diagnose tail-latency spikes using distributed traces and queue depth metrics.',
      'Design graceful degradation paths when downstream dependencies time out.',
    ],
  },
  learning_path_selector: {
    title: 'Choose your learning path',
    intro: 'Pick the track that matches your current role — you can switch anytime.',
    paths: [
      {
        id: 'foundations',
        label: 'Foundations',
        description: 'Core architecture, data modeling, and shipping your first production flow.',
        icon: 'compass',
        accent: '#6366f1',
        duration: '3 hours',
      },
      {
        id: 'builder',
        label: 'Full-Stack Builder',
        description: 'End-to-end streaming UIs, state bindings, and custom integrations.',
        icon: 'rocket',
        accent: '#10b981',
        duration: '5 hours',
      },
      {
        id: 'operator',
        label: 'Platform Operator',
        description: 'Observability, incident runbooks, rate limits, and multi-region failover.',
        icon: 'shield',
        accent: '#f59e0b',
        duration: '4 hours',
      },
    ],
  },
}
