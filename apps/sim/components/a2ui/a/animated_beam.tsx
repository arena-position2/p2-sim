"use client";

import { useId } from "react";
import {
  AtomCard,
  bool,
  color,
  MotionStyles,
  pick,
  rec,
  Rich,
  text,
  type AtomProps,
} from "../shared";

const SPEED_DUR: Record<string, string> = {
  slow: "3s",
  normal: "1.8s",
  fast: "1s",
};

export default function AnimatedBeam({ props }: AtomProps<"animated_beam">) {
  const raw = rec(props);
  const fromLabel = pick(raw, "from_label", "from") || "Source";
  const toLabel = pick(raw, "to_label", "to") || "Target";
  const label = text(props.label);
  const body = text(props.body);
  const active = bool(props.active, true);
  const accent = color(props.color, "#38bdf8");
  const speed = SPEED_DUR[text(props.speed, "normal").toLowerCase()] ?? "1.8s";
  const curved = bool(props.curved, true);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const pathD = curved ? "M 8 32 C 65 4, 155 4, 212 32" : "M 8 32 L 212 32";

  return (
    <AtomCard
      eyebrow={label || undefined}
      footer={body ? <Rich value={body} className="text-[13px] text-[var(--aurora-text2)]" /> : undefined}
    >
      <MotionStyles />
      <style>{`@keyframes a2ui-animated-beam-${uid} { 0% { stroke-dashoffset: 240; opacity: 0.15; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0.15; } }`}</style>
      <div data-a2ui-motion className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div
          className="max-w-[120px] shrink-0 truncate rounded-xl border-2 bg-[var(--aurora-glass2)] px-3 py-2 text-[12px] font-semibold text-[var(--aurora-text)] sm:max-w-[160px]"
          style={{ borderColor: accent }}
          title={fromLabel}
        >
          {fromLabel}
        </div>

        <div className="min-w-[64px] flex-1">
          <svg
            viewBox="0 0 220 64"
            role="img"
            aria-label={`Data flow from ${fromLabel} to ${toLabel}`}
            className="block h-14 w-full overflow-visible"
            preserveAspectRatio="none"
          >
            <path
              d={pathD}
              fill="none"
              stroke={accent}
              strokeOpacity={0.22}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <path
              d={pathD}
              fill="none"
              stroke={accent}
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray="48 192"
              style={
                active
                  ? { animation: `a2ui-animated-beam-${uid} ${speed} linear infinite` }
                  : undefined
              }
            />
            <polygon points="208,27 218,32 208,37" fill={accent} />
          </svg>
        </div>

        <div
          className="max-w-[120px] shrink-0 truncate rounded-xl border-2 bg-[var(--aurora-glass2)] px-3 py-2 text-[12px] font-semibold text-[var(--aurora-text)] sm:max-w-[160px]"
          style={{ borderColor: accent }}
          title={toLabel}
        >
          {toLabel}
        </div>
      </div>
    </AtomCard>
  );
}
