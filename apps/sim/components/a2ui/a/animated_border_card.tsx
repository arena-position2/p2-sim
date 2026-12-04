"use client";

import {
  clamp,
  color,
  MotionStyles,
  num,
  pick,
  rec,
  Rich,
  text,
  type AtomProps,
} from "../shared";

const SPEED_SEC: Record<string, number> = {
  slow: 4.5,
  normal: 2.6,
  fast: 1.2,
};

function coerceBody(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map((item) => text(item)).filter(Boolean).join("\n");
  }
  return text(value);
}

export default function AnimatedBorderCard({ props, children }: AtomProps<"animated_border_card">) {
  const raw = rec(props);
  const title = text(props.title);
  const body = coerceBody(props.body) || pick(raw, "text", "content");
  const accent = color(props.accent, "#38bdf8");
  const accent2 = color(props.accent2, "#818cf8");
  const background = props.background ? color(props.background, "var(--aurora-panel)") : "var(--aurora-panel)";
  const speed = SPEED_SEC[text(props.speed, "normal").toLowerCase()] ?? 2.6;
  const borderWidth = clamp(Math.round(num(props.border_width, 2)), 1, 8);

  if (!title && !body && !children) return null;

  return (
    <article
      data-a2ui-motion
      className="relative min-w-0 rounded-2xl"
      style={{
        padding: `${borderWidth}px`,
        background: `conic-gradient(from var(--a2ui-angle, 0deg), transparent 0deg, ${accent} 70deg, ${accent2} 140deg, transparent 210deg, transparent 360deg)`,
        animation: `a2ui-border-spin ${speed}s linear infinite`,
        boxShadow: "inset 0 0 0 1px var(--aurora-line)",
      }}
    >
      <MotionStyles />
      <div
        className="min-w-0 rounded-[calc(1rem-2px)] px-5 py-4"
        style={{ background }}
      >
        {title ? (
          <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[var(--aurora-text)]">
            {title}
          </h3>
        ) : null}
        {body ? (
          <Rich
            value={body}
            className={title ? "mt-2 text-[14px] text-[var(--aurora-text2)]" : "text-[14px] text-[var(--aurora-text2)]"}
          />
        ) : null}
        {children}
      </div>
    </article>
  );
}
