"use client";

import { useEffect, useState } from "react";
import { AtomCard, clamp, color, num, optNum, text, useInView, type AtomProps } from "../shared";

export default function LiveMetric({ props }: AtomProps<"live_metric">) {
  const target = num(props.value ?? props.end, 0);
  const start = num(props.start, 0);
  const rawDuration = optNum(props.duration);
  const durationMs =
    rawDuration === undefined
      ? 1200
      : clamp(rawDuration <= 30 ? rawDuration * 1000 : rawDuration, 150, 10000);
  const prefix = text(props.prefix);
  const suffix = text(props.suffix);
  const label = text(props.label);
  const decimals = clamp(Math.round(num(props.decimals, 0)), 0, 6);
  const accent = color(props.accent);

  const [ref, visible] = useInView<HTMLDivElement>();
  const [display, setDisplay] = useState<number>(target);

  useEffect(() => {
    if (!visible || typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
      setDisplay(target);
      return;
    }
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || start === target) {
      setDisplay(target);
      return;
    }

    let raf = 0;
    let t0: number | null = null;
    const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : (p - 1) * (2 * p - 2) * (2 * p - 2) + 1);

    const tick = (ts: number) => {
      if (t0 === null) t0 = ts;
      const progress = Math.min(1, (ts - t0) / durationMs);
      setDisplay(start + (target - start) * ease(progress));
      if (progress < 1) raf = window.requestAnimationFrame(tick);
    };

    setDisplay(start);
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [visible, start, target, durationMs]);

  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <AtomCard bodyClassName="flex flex-col items-center justify-center py-4 text-center">
      <div
        ref={ref}
        className="max-w-full truncate font-mono text-[clamp(2rem,6vw,3.25rem)] font-black leading-none tracking-tight tabular-nums"
        style={{ color: accent }}
      >
        {prefix}
        {formatted}
        {suffix}
      </div>
      {label ? (
        <div className="mt-2 text-[13px] font-medium text-[var(--aurora-text2)]">{label}</div>
      ) : null}
    </AtomCard>
  );
}
