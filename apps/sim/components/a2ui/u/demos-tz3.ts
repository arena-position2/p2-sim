import type { A2uiDemos } from "../shared/types";

export const DEMOS: A2uiDemos = {
  uptime_timeline: {
    uptime: 99.92,
    days: [
      { date: "Nov 1", status: 1 },
      { date: "Nov 2", status: 1 },
      { date: "Nov 3", status: 1 },
      { date: "Nov 4", status: 1 },
      { date: "Nov 5", status: 0.7 },
      { date: "Nov 6", status: 1 },
      { date: "Nov 7", status: 1 },
      { date: "Nov 8", status: 1 },
      { date: "Nov 9", status: 1 },
      { date: "Nov 10", status: 1 },
      { date: "Nov 11", status: 0.2 },
      { date: "Nov 12", status: 1 },
      { date: "Nov 13", status: 1 },
      { date: "Nov 14", status: 1 },
    ],
  },
  url_anatomy: {
    accent: "#6366f1",
  },
  user_greeting: {
    prefix: "Welcome back",
  },
  user_profile_card: {
    name: "Maya Lin",
    email: "maya.lin@acme.dev",
    subtitle: "Staff Platform Engineer",
    accent: "#6366f1",
  },
};
