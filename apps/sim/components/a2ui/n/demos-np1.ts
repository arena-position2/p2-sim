import type { A2uiDemos } from "../shared/types";

export const DEMOS: A2uiDemos = {
  nav_bar: {
    label: "Workspace",
    layout: "horizontal",
    sticky: false,
    links: [
      { nav_slug: "overview", label: "Overview", icon: "home", active: true },
      { nav_slug: "workflows", label: "Workflows", icon: "bolt" },
      { nav_slug: "analytics", label: "Analytics", icon: "analytics" },
      { nav_slug: "settings", label: "Settings", icon: "settings" },
    ],
  },
  nav_link: {
    nav_slug: "/docs/quickstart",
    label: "Explore the quickstart guide",
    icon: "rocket_launch",
    style: "primary",
    align: "left",
  },
  navigation_menu: {
    brand: "Aurora Studio",
    brand_url: "https://example.com",
    items: [
      {
        label: "Platform",
        children: [
          {
            label: "Workflow Engine",
            description: "Visual orchestration with branching and retries",
            url: "https://example.com/workflows",
          },
          {
            label: "Agent Runtime",
            description: "Tool-calling agents with memory and guardrails",
            children: [
              { label: "Tool Registry", description: "120+ typed connectors" },
              { label: "Eval Suite", description: "Automated regression checks" },
            ],
          },
          {
            label: "Knowledge Base",
            description: "Hybrid vector and keyword retrieval",
            url: "https://example.com/kb",
          },
        ],
      },
      { label: "Pricing", url: "https://example.com/pricing" },
      { label: "Docs", url: "https://example.com/docs" },
    ],
    cta: { label: "Start free", url: "https://example.com/signup" },
  },
  neon_glow: {
    text: "SYSTEMS ONLINE",
    color: "#22d3ee",
    size: "2.25rem",
  },
  neon_text: {
    text: "AURORA ENGINE v3",
    colour: "#a78bfa",
    size: "2rem",
    weight: "800",
    align: "center",
    flicker: true,
  },
  newsletter_cta: {
    headline: "Get weekly release notes and architecture deep dives",
    button_label: "Subscribe",
  },
  next_step_strip: {
    accent: "#6366f1",
    steps: [
      {
        number: "01",
        label: "Connect your repository",
        detail: "Authorize GitHub to sync branches and trigger checks.",
        url: "https://example.com/connect",
      },
      {
        number: "02",
        label: "Configure environment",
        detail: "Add API keys and workspace variables securely.",
        url: "https://example.com/env",
      },
      {
        number: "03",
        label: "Run your first workflow",
        detail: "Execute a test run and inspect live execution traces.",
        url: "https://example.com/run",
      },
    ],
  },
  noise_card: {
    title: "Crafted for high-signal interfaces",
    text: "Subtle film-grain texture adds tactile depth without sacrificing legibility across **hero banners** and editorial callouts.",
    bg: "#1e1b4b",
    color: "#ffffff",
  },
  notification_badge: {
    text: "5",
    color: "#ef4444",
  },
  notification_stack: {
    title: "Recent Activity",
    items: [
      {
        icon: "rocket_launch",
        title: "Production deploy succeeded",
        body: "Release v3.14.2 rolled out to all regions with zero errors.",
        time: "2m ago",
        unread: true,
      },
      {
        icon: "warning",
        title: "API rate limit at 82%",
        body: "Workspace webhook ingestion is approaching the hourly burst cap.",
        time: "18m ago",
        unread: true,
      },
      {
        icon: "check_circle",
        title: "Security audit passed",
        body: "All 42 automated compliance checks completed cleanly.",
        time: "3h ago",
        unread: false,
      },
    ],
  },
  number_flip: {
    value: "48,920",
    prefix: "$",
    suffix: "+",
    label: "Monthly recurring revenue",
    size: "2.75rem",
    duration: 1200,
    align: "center",
  },
  number_odometer: {
    value: "14,285",
    label: "Active workspaces",
    size: "2.5rem",
    duration: 1.2,
  },
  numbered_list: {
    title: "Pipeline stages",
    style: "cards",
    accent: "#6366f1",
    items: [
      {
        number: "01",
        title: "Ingest & normalize",
        tags: ["webhook", "schema"],
        text: "Validate incoming payloads against strict **Zod** contracts before queuing.",
      },
      {
        number: "02",
        title: "Enrich with context",
        tags: ["vector", "cache"],
        text: "Attach workspace metadata and top-k knowledge snippets in under 40ms.",
      },
      {
        number: "03",
        title: "Execute & stream",
        tags: ["sse", "audit"],
        text: "Stream incremental tokens to the client while recording structured trace logs.",
      },
    ],
  },
};
