import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  faq_accordion: {
    items: [
      {
        question: 'How quickly do changes propagate to edge nodes?',
        answer:
          'Configuration updates replicate globally in under **5 seconds** with zero connection drops.',
      },
      {
        question: 'Can we bring our own SSO identity provider?',
        answer:
          'Yes. SAML 2.0 and OIDC are supported out of the box for Okta, Entra ID, and Google Workspace.',
      },
      {
        question: 'What happens if we exceed our monthly quota?',
        answer:
          'Traffic is never hard-throttled without warning. We notify workspace admins at 80% and 100%.',
      },
    ],
  },
  feature_grid: {
    heading: 'Built for production teams',
    description: 'Everything required to ship, observe, and govern customer-facing workflows.',
    columns: 3,
    features: [
      {
        icon: 'zap',
        title: 'Sub-50ms routing',
        description: 'Requests execute at the nearest regional PoP with automatic failover.',
        badge: 'Fast',
        color: '#6366f1',
      },
      {
        icon: 'shield',
        title: 'SOC 2 Type II',
        description: 'End-to-end encryption at rest and in transit with audit trails.',
        color: '#10b981',
      },
      {
        icon: 'sparkles',
        title: 'Schema validation',
        description:
          'Strict runtime payload checks prevent malformed inputs from reaching downstream jobs.',
        badge: 'New',
        color: '#ec4899',
      },
    ],
  },
  feature_matrix: {
    product_names: ['Starter', 'Pro', 'Enterprise'],
    features: [
      {
        name: 'Team workspaces',
        tiers: { Starter: 'Up to 3', Pro: 'Unlimited', Enterprise: 'Unlimited' },
      },
      {
        name: 'Audit log retention',
        tiers: { Starter: '7 days', Pro: '90 days', Enterprise: '365 days' },
      },
      { name: 'SAML SSO & SCIM', tiers: { Starter: false, Pro: false, Enterprise: true } },
      { name: 'Webhook retries', tiers: { Starter: true, Pro: true, Enterprise: true } },
    ],
  },
  feed_status: {
    name: 'telemetry-stream',
    label: 'ADS-B',
    size: '0.75rem',
  },
  feedback_prompt: {
    question: 'How clear was this migration guide?',
    style: 'stars',
    placeholder: 'Tell us what could be improved...',
  },
  figma_embed: {
    url: 'https://www.figma.com/file/LKQ4FJ4bTnCSjedbRpk931/Sample-File',
    embed_url:
      'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Ffile%2FLKQ4FJ4bTnCSjedbRpk931%2FSample-File',
  },
  file_tree: {
    nodes: [
      {
        name: 'src',
        type: 'dir',
        children: [
          {
            name: 'components',
            type: 'dir',
            children: [
              { name: 'Button.tsx', type: 'file' },
              { name: 'Modal.tsx', type: 'file' },
            ],
          },
          { name: 'index.ts', type: 'file' },
        ],
      },
      { name: 'package.json', type: 'file' },
      { name: 'tsconfig.json', type: 'file' },
    ],
  },
  fill_in_blank: {
    template:
      'In HTTP, status code {blank} indicates a resource was created, while {blank} means unauthorized.',
    answers: [['201'], ['401']],
    hint: 'Both are standard 3-digit HTTP response codes.',
    case_sensitive: false,
  },
  filterable_list: {
    title: 'Release checklist',
    filter_field: 'status',
    items: [
      {
        title: 'Database migration dry-run',
        detail: 'Verified on staging snapshot',
        status: 'Done',
        meta: '2h ago',
        icon: 'check_circle',
      },
      {
        title: 'Load test checkout API',
        detail: 'Target 2,500 req/s p99 < 120ms',
        status: 'In Progress',
        meta: 'Owner: Sam',
        icon: 'speed',
      },
      {
        title: 'Rotate webhook signing keys',
        detail: 'Pending security sign-off',
        status: 'Blocked',
        meta: 'High',
        icon: 'lock',
      },
      {
        title: 'Publish changelog notes',
        detail: 'Draft ready for review',
        status: 'Done',
        meta: '1d ago',
        icon: 'description',
      },
    ],
  },
  firestore_read: {
    name: 'workspace_config',
    project: 'aurora-prod-419',
    collection: 'workspaces',
    doc_id: 'ws_9f2a1c',
    refresh: 30,
  },
  flashcard_deck: {
    label_front: 'CONCEPT',
    label_back: 'EXPLANATION',
    accent: '#6366f1',
    cards: [
      {
        front: 'Idempotency key',
        back: 'A client-generated token ensuring a retried POST request applies at most once.',
      },
      {
        front: 'Backpressure',
        back: 'Flow-control signaling from a slower consumer to prevent unbounded memory buffering.',
      },
      {
        front: 'Circuit breaker',
        back: 'A safeguard that trips open after repeated failures so downstream services can recover.',
      },
    ],
  },
  flip_card: {
    front_content:
      '**CAP Theorem** — Can a distributed store guarantee Consistency, Availability, and Partition tolerance simultaneously?',
    back_content:
      '**No.** During a network partition, a system must choose between returning consistent data (CP) or remaining available (AP).',
    trigger_on_hover: false,
  },
  floating_badge: {
    icon: '🚀',
    label: 'Deployment Ready',
    size: 'md',
    speed: 3,
    shadow: true,
    align: 'center',
  },
  floating_orbs: {
    blur: 60,
    opacity: 0.4,
    animate: true,
    orbs: [
      { colour: '#6366f1', size: 280, x: 20, y: 30 },
      { colour: '#ec4899', size: 220, x: 75, y: 55 },
      { colour: '#06b6d4', size: 200, x: 45, y: 80 },
    ],
  },
  floating_particles: {
    eyebrow: 'AURORA ENGINE',
    title: 'Luminous Particle Field',
    body: 'Move your pointer across the canvas to gently part the drifting bokeh particles.',
    colors: ['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4'],
    background: '#0f172a',
    density: 'normal',
    speed: 'normal',
    height: 240,
    interactive: true,
  },
  flow_connector: {
    color: '#6366f1',
    nodes: [
      { role: 'Client', name: 'Web App', detail: 'OIDC PKCE' },
      { role: 'Edge', name: 'API Gateway', detail: 'JWT verify' },
      { role: 'Service', name: 'Billing Core', detail: 'Scoped token' },
    ],
    connectors: ['Bearer token', 'mTLS'],
  },
}
