"use client";

import {
  animation,
  color,
  MotionStyles,
  pick,
  rec,
  safeUrl,
  text,
  type AtomProps,
} from "../shared";

const SIZE_CLASSES: Record<string, string> = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-6 py-3 text-[14px]",
  lg: "px-8 py-3.5 text-[16px]",
};

const SPEED_MS: Record<string, number> = {
  slow: 3200,
  normal: 1900,
  fast: 1000,
};

export default function ShimmerButton({ props, emit }: AtomProps<"shimmer_button">) {
  const raw = rec(props);
  const label = pick(raw, "label", "text", "title") || "Get Started";
  const href = safeUrl(props.href ?? raw.url);
  const sizeKey = text(props.size, "md").toLowerCase();
  const speedKey = text(props.speed, "normal").toLowerCase();
  const description = text(props.description);

  const accent = color(props.accent, "#38bdf8");
  const bg = color(props.background, "#1e293b");
  const sizeClass = SIZE_CLASSES[sizeKey] ?? SIZE_CLASSES.md;
  const durationMs = SPEED_MS[speedKey] ?? SPEED_MS.normal;

  const shimmerBg = `linear-gradient(105deg, ${bg} 36%, color-mix(in srgb, ${accent} 55%, transparent) 50%, ${bg} 64%)`;

  const commonClass = `inline-flex cursor-pointer items-center justify-center rounded-xl border border-white/15 font-semibold tracking-[0.01em] text-slate-50 shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2 ${sizeClass}`;

  const style: React.CSSProperties = {
    backgroundImage: shimmerBg,
    backgroundSize: "200% auto",
    animation: animation("a2ui-shimmer", durationMs, 0, "linear infinite"),
  };

  return (
    <div data-a2ui-motion className="flex flex-col items-start gap-1.5">
      <MotionStyles />
      {href && href !== "#" ? (
        <a
          href={href}
          target={/^https:/i.test(href) ? "_blank" : undefined}
          rel={/^https:/i.test(href) ? "noopener noreferrer" : undefined}
          onClick={() => emit("press")}
          className={commonClass}
          style={style}
        >
          {label}
        </a>
      ) : (
        <button type="button" onClick={() => emit("press")} className={commonClass} style={style}>
          {label}
        </button>
      )}
      {description ? (
        <p className="text-[12px] text-[var(--aurora-text3)]">{description}</p>
      ) : null}
    </div>
  );
}
