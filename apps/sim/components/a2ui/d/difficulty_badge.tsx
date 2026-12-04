"use client";

import { Rocket, Wrench, Zap } from "lucide-react";
import { Pill, text, type AtomProps, type Tone } from "../shared";

const LEVELS: Record<string, { label: string; tone: Tone; icon: "zap" | "wrench" | "rocket" }> = {
  beginner: { label: "Beginner", tone: "success", icon: "zap" },
  intermediate: { label: "Intermediate", tone: "warning", icon: "wrench" },
  advanced: { label: "Advanced", tone: "error", icon: "rocket" },
  expert: { label: "Advanced", tone: "error", icon: "rocket" },
};

export default function DifficultyBadge({ props }: AtomProps<"difficulty_badge">) {
  const key = text(props.level, "beginner").trim().toLowerCase();
  const cfg = LEVELS[key] ?? LEVELS.beginner;
  const Icon = cfg.icon === "rocket" ? Rocket : cfg.icon === "wrench" ? Wrench : Zap;

  return (
    <Pill tone={cfg.tone} className="px-3 py-1 text-[12px] font-bold">
      <Icon aria-hidden className="size-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </Pill>
  );
}
