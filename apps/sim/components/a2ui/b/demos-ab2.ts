import type { A2uiDemos } from "../shared/types";

export const DEMOS: A2uiDemos = {
  back_button: {
    label: "← Back to Workspace",
    nav_slug: "overview",
    style: "ghost",
    accent: "#6366f1",
  },
  badge: {
    text: "Beta",
    color: "#818cf8",
  },
  badge_group: {
    title: "Service health",
    badges: [
      { text: "API Gateway", color: "green", pulse: true },
      { text: "EU Replica", color: "cyan", pulse: true },
      { text: "Indexer", color: "yellow", pulse: false },
      { text: "Legacy Webhook", color: "grey", pulse: false },
    ],
  },
};
