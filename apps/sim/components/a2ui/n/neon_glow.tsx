"use client";

import type { CSSProperties } from "react";
import { color, length, MotionStyles, pick, type AtomProps } from "../shared";

const NEON_GLOW_CSS = `
@keyframes a2ui-neon_glow-pulse {
  from {
    text-shadow: 0 0 4px #ffffff, 0 0 10px var(--a2ui-ng-color), 0 0 22px var(--a2ui-ng-color);
  }
  to {
    text-shadow: 0 0 6px #ffffff, 0 0 16px var(--a2ui-ng-color), 0 0 36px var(--a2ui-ng-color), 0 0 64px var(--a2ui-ng-color);
    opacity: 0.9;
  }
}
`;

export default function NeonGlow({ props }: AtomProps<"neon_glow">) {
  const label = pick(props, "text", "title", "label");
  if (!label) return null;

  const glowColor = color(props.color, "#22d3ee");
  const fontSize = length(props.size, "2rem") ?? "2rem";

  return (
    <div
      data-a2ui-motion
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#09090b] px-6 py-8 text-center"
      style={{
        boxShadow: `inset 0 0 48px color-mix(in srgb, ${glowColor} 14%, transparent)`,
      }}
    >
      <MotionStyles />
      <style href="a2ui-neon_glow" precedence="default">
        {NEON_GLOW_CSS}
      </style>
      <span
        className="inline-block break-words font-extrabold tracking-wide text-white"
        style={
          {
            "--a2ui-ng-color": glowColor,
            fontSize,
            lineHeight: 1.2,
            textShadow: `0 0 4px #ffffff, 0 0 12px ${glowColor}, 0 0 28px ${glowColor}`,
            animation: "a2ui-neon_glow-pulse 2.2s ease-in-out infinite alternate",
          } as CSSProperties
        }
      >
        {label}
      </span>
    </div>
  );
}
