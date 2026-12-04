"use client";

import { AtomIcon } from "../shared/icon";
import { animation, color, MotionStyles, text, type AtomProps } from "../shared";

const UNLOCKED_KEYFRAMES = `
@keyframes a2ui-surface_unlocked-in {
  0% { opacity: 0; transform: translateY(-14px) scale(0.96); }
  100% { opacity: 1; transform: none; }
}
`;

export default function SurfaceUnlocked({ props }: AtomProps<"surface_unlocked">) {
  const icon = text(props.icon, "⚡");
  const surface = text(props.surface, "New Surface");
  const sub = text(props.sub, "NEW SURFACE UNLOCKED");
  const accent = color(props.accent, "var(--aurora-accent)");

  return (
    <section
      data-a2ui-motion
      className="flex min-w-0 items-center gap-4 rounded-2xl border-2 px-5 py-5 sm:gap-5 sm:px-6"
      style={{
        background: `color-mix(in srgb, ${accent} 10%, var(--aurora-glass2))`,
        borderColor: accent,
        animation: `${animation("a2ui-surface_unlocked-in", 500, 0, "both cubic-bezier(0.34,1.56,0.64,1)")}, ${animation("a2ui-glow", 1800, 500, "ease-out 3")}`,
      }}
    >
      <MotionStyles />
      <style href="a2ui-surface_unlocked" precedence="default">
        {UNLOCKED_KEYFRAMES}
      </style>
      <div
        className="flex size-12 shrink-0 items-center justify-center rounded-xl"
        style={{
          background: `color-mix(in srgb, ${accent} 16%, transparent)`,
          color: accent,
        }}
      >
        <AtomIcon name={icon} size={28} />
      </div>
      <div className="min-w-0">
        <div
          className="text-[10px] font-extrabold uppercase tracking-[0.2em]"
          style={{ color: accent }}
        >
          {sub}
        </div>
        <div className="mt-1 truncate text-[20px] font-bold leading-tight tracking-[-0.02em] text-[var(--aurora-text)]">
          {surface}
        </div>
      </div>
    </section>
  );
}
