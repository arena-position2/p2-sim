"use client";

import {
  bool,
  color,
  Eyebrow,
  itemsOf,
  MotionStyles,
  pick,
  text,
  type AtomProps,
} from "../shared";

const NAMED_BADGE_COLORS: Record<string, string> = {
  green: "var(--aurora-done)",
  cyan: "var(--aurora-c6)",
  blue: "var(--aurora-c2)",
  yellow: "var(--aurora-c8)",
  amber: "var(--aurora-c8)",
  orange: "var(--aurora-c9)",
  red: "var(--aurora-bad-text)",
  rose: "var(--aurora-c4)",
  purple: "var(--aurora-c5)",
  indigo: "var(--aurora-c5)",
  teal: "var(--aurora-c3)",
  emerald: "var(--aurora-c7)",
  fuchsia: "var(--aurora-c10)",
  lime: "var(--aurora-c11)",
  plum: "var(--aurora-c12)",
  violet: "var(--aurora-c1)",
  grey: "var(--aurora-text3)",
  gray: "var(--aurora-text3)",
};

export default function BadgeGroup({ props }: AtomProps<"badge_group">) {
  const title = text(props.title);
  const badges = itemsOf(props as Record<string, unknown>, "badges");

  if (!badges.length && !title) return null;

  const hasPulse = badges.some((b) => bool(b.pulse, false));

  return (
    <div data-a2ui-motion className="flex flex-col gap-2">
      {hasPulse ? <MotionStyles /> : null}
      {title ? <Eyebrow className="mb-0">{title}</Eyebrow> : null}
      <div className="flex flex-wrap items-center gap-2">
        {badges.map((badge, idx) => {
          const label = pick(badge, "text", "label", "name", "title");
          if (!label) return null;
          const colorKey = text(badge.color, "grey").toLowerCase();
          const accent = NAMED_BADGE_COLORS[colorKey] ?? color(badge.color, "var(--aurora-text3)");
          const pulse = bool(badge.pulse, false);

          return (
            <span
              key={idx}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold tracking-[0.02em]"
              style={{
                color: accent,
                backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
                borderColor: `color-mix(in srgb, ${accent} 34%, transparent)`,
              }}
            >
              {pulse ? (
                <span className="relative inline-flex size-2 shrink-0">
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-full opacity-75"
                    style={{
                      backgroundColor: accent,
                      animation: "a2ui-ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite",
                    }}
                  />
                  <span
                    aria-hidden
                    className="relative inline-flex size-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                </span>
              ) : null}
              <span className="truncate">{label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
