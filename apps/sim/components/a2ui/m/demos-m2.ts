import type { A2uiDemos } from "../shared/types";

export const DEMOS: A2uiDemos = {
  metric_row: {
    cols: 4,
    metrics: [
      { label: "Monthly ARR", value: "1.42", prefix: "$", suffix: "M", trend: "up", sub: "+18% MoM" },
      { label: "Active Teams", value: "3,840", trend: "up", sub: "94% retention" },
      { label: "P95 Latency", value: "118", suffix: "ms", trend: "down", sub: "-24ms vs last wk" },
      { label: "Uptime", value: "99.98", suffix: "%", sub: "30-day rolling" },
    ],
  },
  mini_sparkline_set: {
    series: [
      { label: "API Requests", unit: "req/s", data: [120, 145, 138, 162, 189, 210, 224] },
      { label: "Error Rate", unit: "%", color: "#f43f5e", data: [1.4, 1.1, 0.9, 1.2, 0.7, 0.5, 0.4] },
      { label: "Cache Hit Ratio", unit: "%", color: "#10b981", data: [84, 86, 87, 89, 91, 92, 94] },
    ],
  },
  modal: {
    title: "Deploy Production Release",
    size: "md",
    trigger_label: "Review Release Notes",
    children: [
      { type: "body", text: "Version **v2.14.0** includes streaming tool calls, improved caching, and 18 new UI atoms." },
    ],
  },
  model_card: {
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    context_window: "200k tokens",
    pricing: "$3 / 1M input tokens",
    capabilities: [
      { label: "Tool use", supported: true },
      { label: "Vision", supported: true },
      { label: "Structured outputs", supported: true },
      { label: "Audio generation", supported: false },
    ],
  },
  module_map: {
    title: "Agent Engineering Fundamentals",
    columns: 3,
    modules: [
      {
        id: "foundations",
        title: "Prompt & Tool Design",
        description: "Structure deterministic tool schemas and system prompts.",
        icon: "compass",
        duration: "35 min",
        lessons: 4,
        page: [{ type: "body", text: "Start by defining strict JSON schemas for every tool." }],
      },
      {
        id: "evals",
        title: "Automated Evals",
        description: "Build regression suites and scorecards for agent runs.",
        icon: "check-circle",
        duration: "45 min",
        lessons: 5,
        required: ["foundations"],
      },
      {
        id: "production",
        title: "Observability & Scaling",
        description: "Trace latency, token budgets, and safe fallbacks in production.",
        icon: "activity",
        duration: "40 min",
        lessons: 4,
        required: ["evals"],
      },
    ],
  },
  motion_arch: {
    label: "MCP Tool Execution Architecture",
    groups: [{ label: "Runtime", x: 34, y: 12, w: 62, h: 76, at: 0, dur: 0.12 }],
    nodes: [
      { id: "client", kind: "app", label: "Web Client", sub: "Next.js", x: 16, y: 50, at: 0.05, dur: 0.12 },
      { id: "orchestrator", kind: "server", label: "Agent Server", sub: "MCP Host", x: 50, y: 50, at: 0.16, dur: 0.12 },
      { id: "model", kind: "model", label: "LLM", sub: "Streaming", x: 82, y: 30, at: 0.26, dur: 0.12 },
      { id: "store", kind: "store", label: "Vector DB", sub: "pgvector", x: 82, y: 70, at: 0.32, dur: 0.12 },
    ],
    edges: [
      { from: "client", to: "orchestrator", label: "POST /chat", at: 0.38, dur: 0.14 },
      { from: "orchestrator", to: "model", label: "messages[]", curve: -18, at: 0.48, dur: 0.14 },
      { from: "orchestrator", to: "store", label: "top_k(8)", curve: 18, at: 0.54, dur: 0.14 },
    ],
    messages: [
      { edge: 0, text: "prompt", at: 0.62, dur: 0.18 },
      { edge: 1, text: "tool_call", at: 0.72, dur: 0.18 },
      { edge: 0, text: "stream", back: true, at: 0.82, dur: 0.18 },
    ],
  },
  motion_bricks: {
    text: "A2UI",
    depth: 2,
    look: "studio",
    angle: 24,
    elevation: 26,
    ratio: "16:9",
  },
  motion_browser: {
    query: "metric",
    placeholder: "Search atoms...",
    chips: ["All", "Data", "Motion", "Layout"],
    count: "48 atoms",
    columns: 3,
    pick: 1,
    cards: [
      { title: "Stat Card", text: "Single KPI headline with trend arrow.", badge: "Data", source: "Core" },
      { title: "Metric Row", text: "Horizontal strip of key metrics.", badge: "Data", source: "Core" },
      { title: "Sparkline Set", text: "Compact multi-series trend rows.", badge: "Charts", source: "Core" },
    ],
  },
  motion_checklist: {
    title: "Pre-flight Checklist",
    items: [
      { text: "Schema contracts validated", icon: "✓" },
      { text: "Zero unsafe HTML sinks", icon: "✓" },
      { text: "Reduced-motion fallback active", icon: "✓" },
    ],
    skeleton: 1,
  },
  motion_code: {
    file: "agent.ts",
    lines: [
      "// Stream structured UI blocks",
      "export async function runAgent(prompt: string) {",
      "  const res = await fetch('/api/agent', { method: 'POST' });",
      "  return res.json();",
      "}",
    ],
  },
  motion_counter: {
    from: 0,
    to: 42850,
    prefix: "$",
    label: "Monthly Recurring Revenue",
    roll: true,
    size: 72,
  },
  motion_envelope: {
    mode: "open",
    to: "ui://workspace/report",
    stamp: "MCP RESULT",
    blocks: [{ type: "body", text: "Q4 metrics compiled: **+24% YoY** across all regions." }],
  },
  motion_finish: {
    grain: true,
    grain_amount: 0.14,
    vignette: true,
    vignette_amount: 0.5,
    leak: "warm",
    leak_amount: 0.35,
    sheen: true,
  },
  motion_group: {
    effect: "rise",
    stagger: 90,
    duration: 520,
    blocks: [
      { type: "body", text: "First block enters smoothly on load." },
      { type: "body", text: "Second block follows 90ms later." },
      { type: "body", text: "Third block completes the staggered cascade." },
    ],
  },
  motion_hud: {
    seconds: 12,
    label: "REC",
    corners: true,
    bar: true,
  },
  motion_layer: {
    blocks: [
      { type: "body", text: "Scene 1 — Foreground callout", place: { x: 8, y: 18, w: 60, z: 2 } },
      { type: "body", text: "Secondary caption", place: { x: 52, y: 62, w: 40, z: 1 } },
    ],
  },
  motion_leader: {
    from: [48, 220],
    to: [330, 86],
    curve: -22,
    label: "Peak throughput",
    arrow: true,
    dot: true,
  },
  motion_lower_third: {
    name: "Elena Vance",
    role: "Principal Systems Architect",
    size: 32,
  },
};
