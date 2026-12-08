import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  preview_frame: {
    label: 'Live Component Preview',
    src: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    height: 300,
    emptyMessage: 'Select a template to preview it here.',
  },
  pricing_tier_card: {
    plan_name: 'Pro',
    price: '$29',
    currency: 'USD',
    frequency: 'month',
    features: [
      'Unlimited workflows',
      'Priority support',
      'Custom domains & SSO',
      '90-day audit history',
    ],
    call_to_action_label: 'Start 14-day trial',
    call_to_action_url: 'https://example.com/signup?plan=pro',
    is_highlighted: true,
  },
  pricing_tier_group: {
    tiers: [
      {
        plan_name: 'Starter',
        price: '$0',
        frequency: 'month',
        features: ['3 active projects', 'Community support', '1 GB storage'],
        call_to_action_label: 'Get started',
      },
      {
        plan_name: 'Pro',
        price: '$29',
        frequency: 'month',
        features: ['Unlimited projects', 'Priority support', '50 GB storage', 'Team analytics'],
        call_to_action_label: 'Upgrade to Pro',
        is_highlighted: true,
      },
      {
        plan_name: 'Enterprise',
        price: '$99',
        frequency: 'month',
        features: ['Dedicated cluster', 'SAML SSO & SCIM', 'Custom SLA', 'Audit exports'],
        call_to_action_label: 'Contact sales',
      },
    ],
  },
  print_button: {
    label: 'Print summary report',
    align: 'left',
    size: 'md',
    icon: true,
  },
  product_spec_table: {
    product_name: 'Aurora Studio Monitor 27',
    specs: [
      { label: 'Display', value: '27-inch 5K Retina', note: '5120 × 2880 px' },
      { label: 'Brightness', value: '600 nits', note: 'P3 wide color' },
      { label: 'Connectivity', value: 'Thunderbolt 4 + 3× USB-C', note: '96W host charging' },
      { label: 'Weight', value: '6.3 kg', note: 'Includes tilt-adjustable stand' },
    ],
  },
  product_thumbnail: {
    title: 'Ceramic Pour-Over Dripper',
    vendor: 'Kinto Studio',
    sku: 'KNT-042-BLK',
    price: '$38.00',
    compare_at_price: '$48.00',
    status: 'active',
    image_url:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop',
    tags: ['Coffee', 'Handcrafted', 'Bestseller'],
  },
  progress_bar: {
    label: 'Quarterly migration',
    value: 78,
    show_percent: true,
    caption: '156 of 200 workspaces migrated to v3.',
  },
  progress_checkpoint: {
    current_step: 3,
    total_steps: 5,
  },
  progress_circle: {
    value: 82,
    label: 'Sprint completion',
    size: 'md',
  },
  progress_reveal: {
    label: 'Test coverage',
    value: 91,
    suffix: '%',
    height: 12,
  },
  progress_ring: {
    value: 84,
    size: 112,
    stroke_width: 9,
    label: 'SLA uptime score',
    show_value: true,
    unit: '%',
  },
  progress_store: {
    course_id: 'react-architecture-101',
  },
  prompt_template: {
    label: 'Release Notes Generator',
    template:
      'Summarize the following {{product}} changes for {{audience}} in a {{tone}} tone:\n\n{{changelog}}',
    copyable: true,
  },
  prompt_to_schema: {
    prompt: 'Create a 3-column pricing table with a highlighted Pro tier.',
    schema: {
      type: 'pricing_tier_group',
      tiers: [
        { plan_name: 'Starter', price: '$0' },
        { plan_name: 'Pro', price: '$29', is_highlighted: true },
      ],
    },
    output: 'Rendered responsive 3-column pricing cards with interactive CTAs.',
    labels: ['Prompt', 'A2UI Schema', 'Rendered UI'],
  },
  pros_cons_list: {
    subject: 'Edge-cached static rendering',
    pros: [
      'Sub-50ms TTFB globally',
      'Zero origin compute on cache hits',
      'Resilient under traffic spikes',
    ],
    cons: [
      'Cache invalidation requires careful tagging',
      'Not suited for highly personalized payloads',
    ],
  },
  pull_stat: {
    value: '99.98',
    unit: '%',
    label: 'API availability across all regions over the past 12 months',
  },
  pulse_dot: {
    label: 'All systems operational',
    size: 'md',
    speed: 1.8,
    inline: true,
  },
  punch_card: {
    title: 'Commit Activity',
    subtitle: 'Last 30 days by day and hour (UTC)',
    labels_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    data: [
      [0, 0, 0, 0, 0, 0, 1, 3, 6, 12, 14, 11, 8, 15, 18, 16, 12, 9, 4, 2, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 2, 5, 9, 15, 19, 14, 10, 17, 21, 18, 15, 11, 6, 3, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 4, 8, 13, 16, 12, 9, 14, 19, 20, 14, 10, 5, 2, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 1, 4, 7, 14, 18, 15, 11, 16, 22, 19, 13, 8, 4, 2, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 1, 3, 6, 11, 13, 10, 7, 12, 14, 11, 8, 5, 2, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 5, 3, 2, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 2, 2, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0],
    ],
  },
}
