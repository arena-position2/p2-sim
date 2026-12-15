import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  jira_ticket: {
    key: 'CORE-418',
    issue_type: 'bug',
    summary: 'Streaming SSE responses stall after proxy idle timeout',
    status: 'In Progress',
    priority: 'high',
    assignee: 'Maya Lin',
    description:
      'Emit a `: keep-alive` comment frame every 15 seconds while the model is thinking so intermediate proxies do not close the connection.',
    labels: ['streaming', 'edge-proxy', 'p1'],
  },
  json_tree_viewer: {
    data: JSON.stringify({
      service: 'aurora-gateway',
      version: '2.14.0',
      healthy: true,
      regions: ['us-east-1', 'eu-west-1', 'ap-southeast-1'],
      limits: { requestsPerMinute: 1200, maxPayloadKb: 512, retries: 3 },
      degradedNode: null,
    }),
  },
  jump_nav: {
    links: [
      { label: 'Overview', target: 'overview' },
      { label: 'Architecture', target: 'architecture' },
      { label: 'Benchmarks', target: 'benchmarks' },
      { label: 'Migration guide', target: 'migration' },
    ],
  },
}
