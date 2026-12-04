"use client";

import { Flame } from "lucide-react";
import { cn } from "@sim/emcn";
import { bool, num, text, type AtomProps } from "../shared";

export default function StreakPill({ props }: AtomProps<"streak_pill">) {
  const days = Math.max(0, Math.round(num(props.days, 0)));
  const label = text(props.label, "day streak");
  const active = bool(props.active, true);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-semibold",
        active
          ? "border-[var(--aurora-c9)]/40 bg-[color-mix(in_srgb,var(--aurora-c9)_14%,transparent)] text-[var(--aurora-c9)]"
          : "border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]",
      )}
    >
      <Flame aria-hidden className={cn("size-4", active && "fill-current")} />
      <span className="tabular-nums">{days}</span>
      <span className="font-medium">{label}</span>
    </span>
  );
}
