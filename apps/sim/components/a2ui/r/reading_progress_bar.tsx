"use client";

import { useEffect, useState } from "react";
import { clamp, color, optNum, rec, type AtomProps } from "../shared";

export default function ReadingProgressBar({ props }: AtomProps<"reading_progress_bar">) {
  const raw = rec(props);
  const barColor = color(props.color);
  const fallbackPct = clamp(Math.round(optNum(raw.percentage) ?? 0), 0, 100);
  const [progress, setProgress] = useState<number>(fallbackPct);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const update = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(clamp(Math.round((window.scrollY / docHeight) * 100), 0, 100));
      } else {
        setProgress(fallbackPct);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [fallbackPct]);

  return (
    <div className="aurora-g flex min-w-0 flex-col gap-1.5 rounded-2xl px-4 py-3">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-medium text-[var(--aurora-text2)]">Reading progress</span>
        <span className="font-mono font-semibold text-[var(--aurora-text)]">{progress}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]"
      >
        <div
          className="h-full rounded-full transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%`, background: barColor }}
        />
      </div>
    </div>
  );
}
