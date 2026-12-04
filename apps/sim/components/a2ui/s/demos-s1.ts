import type { A2uiDemos } from "../shared/types";

export const DEMOS: A2uiDemos = {
  sankey_flow: {
    title: "Q4 Revenue Allocation",
    nodes: [
      { id: "rev", label: "Revenue", column: 0, color: "#10b981" },
      { id: "eng", label: "Engineering", column: 1, color: "#38bdf8" },
      { id: "gtm", label: "Go-to-Market", column: 1, color: "#a78bfa" },
      { id: "ops", label: "Operations", column: 1, color: "#f59e0b" },
      { id: "cloud", label: "Cloud Infra", column: 2 },
      { id: "product", label: "Product R&D", column: 2 },
      { id: "growth", label: "Paid Growth", column: 2 },
    ],
    links: [
      { source: "rev", target: "eng", value: 480 },
      { source: "rev", target: "gtm", value: 310 },
      { source: "rev", target: "ops", value: 160 },
      { source: "eng", target: "cloud", value: 190 },
      { source: "eng", target: "product", value: 290 },
      { source: "gtm", target: "growth", value: 220 },
      { source: "ops", target: "cloud", value: 90 },
    ],
  },
  scatter_matrix: {
    title: "Model Latency vs Quality",
    dimensions: [
      { label: "Latency (ms)", values: [120, 185, 240, 310, 420, 510, 620, 740] },
      { label: "Accuracy (%)", values: [78, 82, 85, 88, 91, 93, 94, 96] },
      { label: "Cost ($/1M)", values: [0.4, 0.8, 1.2, 2.0, 3.1, 4.5, 6.2, 8.0] },
    ],
  },
  scatter_trend: {
    title: "CSAT vs Response Time",
    label_x: "First Response (Hours)",
    label_y: "CSAT Score",
    data_points: [
      [0.5, 96],
      [1.2, 93],
      [2.0, 89],
      [3.1, 84],
      [4.4, 78],
      [5.8, 72],
    ],
  },
  scenario_branch: {
    context: "A customer reports an urgent data discrepancy 15 minutes before a board meeting.",
    scenario: "How do you respond first?",
    choices: [
      {
        label: "Acknowledge immediately, share a preliminary status, and pull engineering in.",
        consequence: "The customer feels supported and gets an accurate ETA before their meeting.",
        outcome: "good",
      },
      {
        label: "Wait until the root cause is fully verified before replying.",
        consequence: "The customer enters their meeting without context and escalates the ticket.",
        outcome: "bad",
      },
      {
        label: "Send a generic status-page link without checking their workspace.",
        consequence: "It buys a few minutes, but leaves the specific discrepancy unaddressed.",
        outcome: "neutral",
      },
    ],
  },
  scene_stage: {
    preset: "lighthouse-coast",
    title: "Coastal Lighthouse at Dusk",
    backdrop: "sky-hills",
    ground: "water",
    stage: { width: 1200, zoom: 900, focus_y: 0 },
    theme: { time: "dusk", weather: "cloudy" },
    camera: { mode: "pan" },
    scenery: [
      { prop: "lighthouse", x: 320, y: 0 },
      { label: "North Point", x: 320, y: -180, size: 16, bold: true },
    ],
    actors: [{ prop: "ferry", motion: "ride", x0: 620, x1: 940, y: 30, period: 14 }],
  },
  schema_qr: {
    url: "https://a2uicatalog.ai",
    label: "Scan to open catalog",
    sub: "Works on any mobile camera",
    size: 180,
    is_interactive: true,
  },
  score_summary: {
    correct: 8,
    total: 10,
    time_taken: "2m 14s",
    pass_threshold: 70,
    retry_label: "Try again",
    continue_label: "Next module",
    continue_url: "https://example.com/next",
  },
  segmented_control: {
    name: "Billing interval",
    selected_value: "annual",
    options: [
      { label: "Monthly", value: "monthly" },
      { label: "Annual", value: "annual" },
      { label: "Enterprise", value: "enterprise" },
    ],
  },
  sentiment_summary: {
    title: "Enterprise Renewal Call",
    sentiment_index: 82,
    emotional_journey: [0.1, 0.25, -0.1, 0.45, 0.72, 0.85],
    themes: [
      { theme: "Technical Alignment", mood: "Analytical", score: 88 },
      { theme: "Pricing & Seats", mood: "Cautious", score: 64 },
      { theme: "Support SLA", mood: "Positive", score: 94 },
    ],
  },
  sequence_diagram: {
    autonumber: true,
    actors: [
      { id: "client", label: "Client" },
      { id: "api", label: "API Gateway" },
      { id: "db", label: "Database" },
    ],
    messages: [
      { from: "client", to: "api", text: "POST /v1/orders" },
      { from: "api", to: "db", text: "INSERT order" },
      { from: "db", to: "api", text: "201 Created", kind: "return" },
      { from: "api", to: "client", text: "Order receipt", kind: "return" },
    ],
  },
  series_overview_card: {
    series_name: "Building Reliable AI Agents",
    parts: [
      { title: "Part 1: Tool contracts and schemas", url: "https://example.com/part-1" },
      { title: "Part 2: Sandboxed execution", url: "https://example.com/part-2", current: true },
      { title: "Part 3: Evaluation harnesses", url: "https://example.com/part-3" },
    ],
  },
};
