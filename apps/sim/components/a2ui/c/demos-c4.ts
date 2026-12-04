import type { A2uiDemos } from "../shared/types";

export const DEMOS: A2uiDemos = {
  copy_code_button: {
    text_to_copy: "bunx create-next-app@latest aurora-app --ts --tailwind",
  },
  copy_prompt: {
    label: "System prompt — Incident Triage",
    prompt:
      "Summarize the attached production incident log into:\n1. Root cause (2 sentences max)\n2. Customer-facing impact\n3. Immediate mitigation steps\n4. Follow-up action items with owners",
    accent: "#6366f1",
  },
  copy_to_clipboard: {
    text: "curl -s https://api.aurora.dev/v2/health",
    value: "curl -s https://api.aurora.dev/v2/health",
  },
  count_up_stat: {
    value: 99.98,
    suffix: "%",
    label: "API uptime over the last 90 days",
    colour: "#22d3ee",
    duration: 1500,
  },
  countdown_ring: {
    duration_sec: 45,
    size: 96,
    color: "#6366f1",
    label: "Auto-refresh",
  },
  countdown_timer: {
    hours: 1,
    minutes: 24,
    seconds: 30,
    label: "Deploy window closes in",
    accent: "#22d3ee",
  },
  counter_group: {
    stats: [
      { value: 148, suffix: "k", label: "Active teams", color: "#6366f1" },
      { value: 4.9, suffix: "/5", decimals: 1, label: "Customer rating", color: "#22d3ee" },
      { value: 38, suffix: "ms", label: "Median latency", color: "#34d399" },
      { value: 99.95, suffix: "%", decimals: 2, label: "SLA met", color: "#a78bfa" },
    ],
  },
  course_progress_card: {
    course_title: "Applied Distributed Systems",
    accent: "#6366f1",
    modules: [
      { title: "1. Clocks, Ordering & Consensus", lessons_total: 6, lessons_done: 6 },
      { title: "2. Replication & Partitioning", lessons_total: 8, lessons_done: 6 },
      { title: "3. Fault Tolerance & Backpressure", lessons_total: 5, lessons_done: 2 },
      { title: "4. Observability in Production", lessons_total: 4, lessons_done: 0 },
    ],
  },
  css_dropdown_menu: {
    trigger_text: "Workspace actions",
    menu_items: [
      { label: "View analytics", url: "https://example.com/analytics" },
      { label: "Export CSV report", url: "https://example.com/export" },
      { label: "Manage API keys", url: "https://example.com/keys" },
      { label: "Workspace settings", url: "https://example.com/settings" },
    ],
  },
  css_modal: {
    trigger_text: "View release notes",
    modal_title: "Release v4.2 — Faster Cold Starts",
    modal_body:
      "Edge workers now initialize **42% faster** across all regions with zero configuration changes. Existing deployments upgrade automatically on the next publish.",
    close_button_label: "Got it",
  },
  css_slide_panel: {
    trigger_text: "Inspect run details",
    slide_from_side: "right",
    panel_content:
      "**Run #4821** completed in `1.42s` across 3 workers.\n\n- Region: `us-east-1`\n- Cache hit rate: `94.2%`\n- Peak memory: `128 MB`",
  },
  cta_button: {
    label: "Start free 14-day trial",
    url: "https://example.com/signup",
    color: "#6366f1",
  },
  cta_section: {
    heading: "Ship your next release with confidence",
    body: "Connect your repository in two minutes to get instant previews, automated rollbacks, and real-time telemetry.",
    primary_cta: { label: "Get started free", url: "https://example.com/start" },
    secondary_cta: { label: "Book a demo", url: "https://example.com/demo" },
  },
  cursor_glow: {
    colour: "#6366f1",
    size: 320,
    opacity: 0.32,
    speed: 0.12,
  },
  cursor_trail: {
    colour: "#22d3ee",
    length: 16,
    size: 12,
    speed: 0.32,
  },
  custom_checkbox_group: {
    group_label: "Alert channels",
    name: "alert_channels",
    options: [
      { label: "Slack (#ops-alerts)", value: "slack", is_checked: true },
      { label: "PagerDuty (High severity)", value: "pagerduty", is_checked: true },
      { label: "Weekly email digest", value: "email", is_checked: false },
      { label: "Webhook event stream", value: "webhook", is_checked: false },
    ],
  },
  customer_logo_grid: {
    title: "Trusted by engineering teams at",
    logos: [
      { alt: "Northstar Labs", url: "https://example.com/northstar" },
      { alt: "Helios Cloud", url: "https://example.com/helios" },
      { alt: "Vanguard Data", url: "https://example.com/vanguard" },
      { alt: "Meridian AI", url: "https://example.com/meridian" },
    ],
  },
};
