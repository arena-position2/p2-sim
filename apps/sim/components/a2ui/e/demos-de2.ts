import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  effect_overlay: {
    trigger: 'trophy',
    status: 'Milestone reached',
    message: '10,000 production deployments with zero rollbacks',
    color: '#00f2ff',
  },
  embed_codepen: {
    user_handle: 'chriscoyier',
    pen_id: 'gfdDu',
    url: 'https://codepen.io/chriscoyier/pen/gfdDu',
  },
  embed_gist: {
    gist_id: 'octocat/6cad326836d38bd3a7ae',
    url: 'https://gist.github.com/octocat/6cad326836d38bd3a7ae',
    title: 'retry-backoff.ts',
    description: 'Exponential backoff with jitter for idempotent API calls.',
    code: "export async function retry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {\n  for (let i = 0; i < tries; i++) {\n    try { return await fn(); } catch (e) {\n      if (i === tries - 1) throw e;\n      await new Promise((r) => setTimeout(r, 200 * 2 ** i));\n    }\n  }\n  throw new Error('unreachable');\n}",
  },
  embed_google_slides: {
    presentation_id: '1EAYk18WDjIG-zp_0vLm3CsfQh_i8eXc67Jo2O9C6Vuc',
    url: 'https://docs.google.com/presentation/d/1EAYk18WDjIG-zp_0vLm3CsfQh_i8eXc67Jo2O9C6Vuc/embed',
  },
  embed_stackblitz: {
    project_id: 'vitejs-vite-react-ts',
    url: 'https://stackblitz.com/edit/vitejs-vite-react-ts?embed=1',
  },
  embed_tweet: {
    tweet_id: '1842198472910426112',
    url: 'https://x.com/vercel/status/1842198472910426112',
    author: 'Elena Rostova',
    handle: '@erostova_dev',
    text: 'Shipping streaming UI primitives cut our time-to-first-meaningful-frame from 1.8s down to 240ms. Users notice immediately.',
    timestamp: '2:14 PM · Nov 18, 2026',
    retweets: '148',
    likes: '1.2K',
  },
  empty_state: {
    title: 'No active monitors yet',
    description:
      'Create your first uptime check to receive instant latency alerts and weekly availability summaries.',
    action_label: 'Create monitor',
    action_url: 'https://example.com/monitors/new',
    icon: 'activity',
  },
  encrypted_reveal: {
    text: 'ACCESS GRANTED // ORBITAL TELEMETRY ONLINE',
    size: '22px',
    weight: '700',
    scramble_color: '#38bdf8',
    speed: 'normal',
    frames: 10,
  },
  entity_list: {
    title: 'Production Services',
    items: [
      {
        name: 'api-gateway',
        subtitle: 'Edge routing & rate limiting',
        icon: 'globe',
        status: 'active',
        meta: 'us-east-1',
      },
      {
        name: 'billing-worker',
        subtitle: 'Stripe webhook reconciliation',
        icon: 'credit-card',
        status: 'active',
        meta: 'v2.14.0',
      },
      {
        name: 'search-indexer',
        subtitle: 'Incremental vector embeddings',
        icon: 'search',
        status: 'in-progress',
        meta: '84% synced',
      },
      {
        name: 'legacy-importer',
        subtitle: 'Scheduled CSV backfill job',
        icon: 'database',
        status: 'paused',
        meta: '2h ago',
      },
    ],
  },
  env_var_list: {
    variables: [
      {
        key: 'DATABASE_URL',
        description: 'Primary PostgreSQL connection string with SSL enabled.',
        default: '',
        required: true,
      },
      {
        key: 'REDIS_URL',
        description: 'Redis endpoint for rate limiting and ephemeral cache.',
        default: 'redis://localhost:6379',
        required: true,
      },
      {
        key: 'LOG_LEVEL',
        description: 'Structured logger verbosity (debug, info, warn, error).',
        default: 'info',
        required: false,
      },
      {
        key: 'MAX_CONCURRENCY',
        description: 'Maximum parallel worker jobs per container.',
        default: '16',
        required: false,
      },
    ],
  },
  expandable_list: {
    title: 'Release Checklist',
    items: [
      {
        text: 'Backend & Data',
        children: [
          { text: 'Run zero-downtime Drizzle migrations' },
          {
            text: 'Verify API contracts',
            children: [
              { text: 'Check v2 schema compatibility' },
              { text: 'Run rate-limit smoke tests' },
            ],
          },
        ],
      },
      {
        text: 'Frontend & Observability',
        children: [
          { text: 'Verify light and dark theme tokens' },
          { text: 'Confirm Sentry release sourcemaps' },
        ],
      },
      { text: 'Publish changelog notes' },
    ],
  },
  expandable_text: {
    summary: 'How automatic failover handles regional outages',
    details:
      'Health probes run every **5 seconds** from three independent regions. If two consecutive probes fail, traffic drains to the secondary cluster within 15 seconds while preserving active WebSocket sessions.',
    initial_state_expanded: true,
  },
  experimental_banner: {
    message:
      'Streaming tool-call previews are currently in **experimental** preview. Schema fields may change before general availability.',
  },
  expert_endorsement: {
    quote:
      'Standardizing on a typed UI atom catalog eliminated months of bespoke rendering glue and made every model response immediately legible.',
    expert_name: 'Dr. Aris Thorne',
    expert_title: 'Principal Systems Architect',
    expert_organization: 'Meridian Labs',
    expert_avatar_url:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
  },
}
