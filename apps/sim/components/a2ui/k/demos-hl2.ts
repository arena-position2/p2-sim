import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  key_takeaways: {
    points: [
      'Keep state close to the component that owns it; lift only when two siblings must stay in sync.',
      'Prefer streaming partial results over waiting for full payloads when latency exceeds 400ms.',
      'Validate untrusted boundaries once at ingestion so downstream renderers stay simple and safe.',
    ],
  },
  key_value: {
    title: 'Runtime environment variables',
    items: [
      {
        key: 'DATABASE_URL',
        description: 'PostgreSQL connection string used by the API server.',
        required: true,
      },
      {
        key: 'REDIS_URL',
        description: 'Cache and rate-limit store endpoint.',
        required: false,
        default: 'redis://localhost:6379',
      },
      {
        key: 'LOG_LEVEL',
        description: 'Minimum structured log severity (`debug`, `info`, `warn`, `error`).',
        required: false,
        default: 'info',
      },
      {
        key: 'REQUEST_TIMEOUT_MS',
        description: 'Upstream request deadline in milliseconds.',
        required: false,
        default: '15000',
      },
    ],
  },
  keyboard_shortcut: {
    keys: ['⌘', 'Shift', 'K'],
    action: 'Open command palette',
  },
  kinetic_headline: {
    text: 'Ship faster with composable UI',
    size: '2.25rem',
    stagger: 0.08,
    style: 'up',
  },
  knowledge_check: {
    question: 'Which HTTP status code indicates a request succeeded and created a new resource?',
    options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
    correct: 1,
    explanation:
      '`201 Created` confirms the request succeeded and resulted in one or more new resources, typically with a `Location` header.',
  },
}
