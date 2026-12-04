"use client";

import { useEffect, useState } from "react";
import { AtomCard, color, Eyebrow, Muted, text, type AtomProps } from "../shared";

function formatElapsed(ms: number): string {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const seconds = safeMs / 1000;
  if (seconds < 60) return `${seconds.toFixed(2)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return `${mins}m ${rem}s`;
}

function readNavigationLoadMs(): number | null {
  if (typeof performance === "undefined") return null;
  const nav = performance.getEntriesByType?.("navigation")?.[0] as PerformanceNavigationTiming | undefined;
  if (nav) {
    const end = nav.loadEventEnd || nav.domContentLoadedEventEnd || nav.responseEnd;
    if (end > 0) return end - nav.startTime;
  }
  return performance.now();
}

export default function SpeedCounter({ props }: AtomProps<"speed_counter">) {
  const label = text(props.label, "Page loaded in");
  const sub = text(props.sub);
  const accent = color(props.accent, "var(--aurora-accent)");

  const [elapsedMs, setElapsedMs] = useState<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const finish = () => {
      const measured = readNavigationLoadMs();
      setElapsedMs(measured ?? 0);
    };

    if (document.readyState === "complete") {
      finish();
      return;
    }

    const start = performance.now();
    const interval = window.setInterval(() => {
      setElapsedMs(performance.now() - start);
    }, 50);

    const onLoad = () => {
      window.clearInterval(interval);
      finish();
    };

    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <AtomCard bodyClassName="flex flex-col items-center py-3 text-center">
      {label ? <Eyebrow className="mb-2">{label}</Eyebrow> : null}
      <div
        className="font-mono text-[clamp(2.25rem,7vw,3.5rem)] font-black leading-none tracking-[-0.03em] tabular-nums"
        style={{ color: accent }}
      >
        {formatElapsed(elapsedMs)}
      </div>
      {sub ? <Muted className="mt-2.5">{sub}</Muted> : null}
    </AtomCard>
  );
}
