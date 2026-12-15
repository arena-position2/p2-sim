import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  flow_field: {
    eyebrow: 'Edge Network',
    title: 'Traffic that routes around friction',
    body: 'Streams converge on the nearest healthy node across **330+ cities** in under 20 ms.',
    align: 'left',
    focus: 'right',
    colors: ['#38bdf8', '#818cf8', '#f472b6'],
    density: 'normal',
    speed: 'normal',
    trail: 'normal',
    height: 340,
    interactive: true,
  },
  focus_lens: {
    title: 'The single metric that moved retention',
    text: 'Teams that completed **three automated workflows** in week one retained at **84%**, compared with 31% for teams that stopped after setup.',
  },
  follow_button: {
    target_handle: 'aurora_labs',
    platform: 'github',
  },
  follow_cta: {
    message: 'Stay up to date with weekly engineering notes and release highlights',
    platform_links: {
      GitHub: 'https://github.com/aurora-labs',
      Twitter: 'https://twitter.com/aurora_labs',
      LinkedIn: 'https://linkedin.com/company/aurora-labs',
    },
  },
  follow_up_chips: {
    label: 'You might also ask',
    items: [
      'Break down latency by region',
      'Compare Q3 against last year',
      'Which endpoints failed most?',
      'Export a summary for leadership',
    ],
  },
  footnote: {
    number: 1,
    text: 'Benchmarks measured across 10,000 cold-start invocations on US-East and EU-Central clusters (Nov 2026).',
  },
  footnote_group: {
    footnotes: [
      {
        id: 1,
        text: 'Revenue figures reflect constant-currency adjustments reported in the Q3 2026 filing.',
      },
      { id: 2, text: 'P95 latency excludes synthetic health checks and internal retry traffic.' },
      {
        id: 3,
        text: 'Survey sample size n = 1,420 engineering leads across North America and Europe.',
      },
    ],
  },
  form: {
    title: 'Request workspace access',
    submit_label: 'Send request',
    cancel_label: 'Reset',
    fields: [
      {
        label: 'Work email',
        name: 'email',
        type: 'email',
        placeholder: 'alex@company.com',
        rules: ['required', 'email'],
      },
      {
        label: 'Role',
        name: 'role',
        type: 'select',
        placeholder: 'Choose your team',
        options: [
          { value: 'eng', label: 'Engineering' },
          { value: 'product', label: 'Product' },
          { value: 'ops', label: 'Operations' },
        ],
        rules: ['required'],
      },
      {
        label: 'Notes',
        name: 'notes',
        type: 'textarea',
        placeholder: 'Share which workflows you plan to run…',
      },
    ],
  },
  form_checkbox_group: {
    label: 'Alert channels',
    name: 'channels',
    items: [
      {
        name: 'email',
        label: 'Email digest',
        description: 'Daily summary at 09:00 local time',
        default_checked: true,
      },
      {
        name: 'slack',
        label: 'Slack incidents',
        description: 'Immediate ping for P1/P2 failures',
        default_checked: true,
      },
      {
        name: 'sms',
        label: 'SMS escalation',
        description: 'Only when on-call rotation is unacknowledged',
        default_checked: false,
      },
    ],
  },
  form_date_picker: {
    label: 'Reporting window',
    name: 'report_window',
    mode: 'range',
    placeholder: 'Select dates',
    rules: ['required'],
  },
  form_input: {
    label: 'Workspace domain',
    name: 'workspace_domain',
    type: 'url',
    placeholder: 'https://acme.aurora.app',
    rules: ['required'],
  },
  form_radio_group: {
    label: 'Deployment cadence',
    name: 'cadence',
    default_value: 'canary',
    options: [
      {
        value: 'instant',
        label: 'Instant rollout',
        description: 'Ship to 100% of traffic as soon as checks pass.',
      },
      {
        value: 'canary',
        label: 'Canary (10% → 100%)',
        description: 'Observe error rates for 15 minutes before full promotion.',
      },
      {
        value: 'manual',
        label: 'Manual approval',
        description: 'Hold release until an on-call maintainer signs off.',
      },
    ],
  },
  form_select: {
    label: 'Primary region',
    name: 'region',
    placeholder: 'Select a region…',
    rules: ['required'],
    options: [
      { value: 'us-east', label: 'US East (Virginia)' },
      { value: 'eu-central', label: 'EU Central (Frankfurt)' },
      { value: 'ap-northeast', label: 'Asia Pacific (Tokyo)' },
    ],
  },
  form_slider: {
    label: 'Concurrency limit',
    name: 'concurrency',
    min: 1,
    max: 16,
    step: 1,
    value: 6,
    variant: 'discrete',
  },
  form_switch_group: {
    label: 'Workspace safeguards',
    name: 'safeguards',
    items: [
      {
        name: 'audit_log',
        label: 'Immutable audit log',
        description: 'Retain every workflow mutation for 365 days.',
        default_checked: true,
      },
      {
        name: 'sso_only',
        label: 'Require SSO sign-in',
        description: 'Disable password login for organization members.',
        default_checked: true,
      },
      {
        name: 'auto_pause',
        label: 'Auto-pause failing triggers',
        description: 'Suspend webhooks after 10 consecutive 5xx responses.',
        default_checked: false,
      },
    ],
  },
  form_textarea: {
    label: 'Incident summary',
    placeholder: 'Describe root cause, customer impact, and follow-up actions…',
    value:
      'Elevated 502 responses in EU-Central between 14:12 and 14:19 UTC following cache shard rebalance.',
    rows: 4,
  },
}
