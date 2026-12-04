"use client";

import { Clock } from "lucide-react";
import { clamp, num, rec, text, type AtomProps } from "../shared";

export default function TimeEstimate({ props }: AtomProps<"time_estimate">) {
  const raw = rec(props);
  const minutes = Math.round(clamp(num(props.minutes, 5), 1, 9999));
  const suffix = text(raw.label, "min read");

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1 text-[12px] font-medium text-[var(--aurora-text2)]">
      <Clock aria-hidden className="size-3.5 text-[var(--aurora-text3)]" />
      <span>
        {minutes} {suffix}
      </span>
    </span>
  );
}
