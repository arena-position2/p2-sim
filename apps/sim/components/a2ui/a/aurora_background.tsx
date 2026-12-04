"use client";

import {
  clamp,
  color,
  list,
  MotionStyles,
  num,
  pick,
  Rich,
  text,
  type AtomProps,
} from "../shared";

const SPEED_DURATIONS: Record<string, [string, string, string]> = {
  slow: ["14s", "18s", "11s"],
  normal: ["7s", "10s", "6s"],
  fast: ["3s", "5s", "3s"],
};

const AURORA_KEYFRAMES = `
@keyframes a2ui-aurora-background-b1 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(25%, -15%) scale(1.2); }
}
@keyframes a2ui-aurora-background-b2 {
  0%, 100% { transform: translate(0, 0) scale(1.1); }
  50% { transform: translate(-20%, 25%) scale(0.85); }
}
@keyframes a2ui-aurora-background-b3 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-15%, -20%) scale(1.1); }
}
`;

export default function AuroraBackground({ props, children }: AtomProps<"aurora_background">) {
  const raw = props as Record<string, unknown>;
  const rawColors = list(props.colors).slice(0, 3);
  const c1 = color(rawColors[0], "#38bdf8");
  const c2 = color(rawColors[1], "#818cf8");
  const c3 = color(rawColors[2], "#34d399");

  const speedKey = text(props.speed, "slow").toLowerCase();
  const [d1, d2, d3] = SPEED_DURATIONS[speedKey] ?? SPEED_DURATIONS.slow;

  const opacity = clamp(num(props.opacity, 0.5), 0, 1);
  const background = color(props.background, "#0a0f1d");
  const title = text(props.title);
  const body = pick(raw, "body", "text", "content");

  return (
    <section
      data-a2ui-motion
      className="relative min-h-[140px] min-w-0 overflow-hidden rounded-2xl border border-white/10 p-7 sm:p-9"
      style={{ backgroundColor: background }}
    >
      <MotionStyles />
      <style href="a2ui-aurora-background" precedence="default">
        {AURORA_KEYFRAMES}
      </style>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ opacity }}
      >
        <div
          className="absolute -left-[10%] -top-[20%] h-[80%] w-[60%] blur-2xl"
          style={{
            background: `radial-gradient(ellipse at center, ${c1} 0%, transparent 70%)`,
            animation: `a2ui-aurora-background-b1 ${d1} ease-in-out infinite`,
          }}
        />
        <div
          className="absolute -right-[15%] top-[10%] h-[70%] w-[70%] blur-2xl"
          style={{
            background: `radial-gradient(ellipse at center, ${c2} 0%, transparent 70%)`,
            animation: `a2ui-aurora-background-b2 ${d2} ease-in-out infinite`,
          }}
        />
        <div
          className="absolute -bottom-[20%] left-[30%] h-[60%] w-[50%] blur-2xl"
          style={{
            background: `radial-gradient(ellipse at center, ${c3} 0%, transparent 70%)`,
            animation: `a2ui-aurora-background-b3 ${d3} ease-in-out infinite`,
          }}
        />
      </div>

      <div className="relative z-10 flex min-w-0 flex-col gap-2">
        {title ? (
          <h2 className="m-0 text-[22px] font-bold leading-tight tracking-[-0.02em] text-slate-50 sm:text-[26px]">
            {title}
          </h2>
        ) : null}
        {body ? (
          <Rich value={body} className="text-[14px] leading-relaxed text-slate-200/90" />
        ) : null}
        {children}
      </div>
    </section>
  );
}
