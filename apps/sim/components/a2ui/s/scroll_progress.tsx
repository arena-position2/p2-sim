"use client";

import { useEffect, useState } from "react";
import { clamp, color, num, type AtomProps } from "../shared";

export default function ScrollProgress({ props }: AtomProps<"scroll_progress">) {
  const barColor = color(props.color, "var(--aurora-accent)");
  const height = clamp(Math.round(num(props.height, 3)), 1, 12);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop || 0;
      const max = doc.scrollHeight - doc.clientHeight;
      setPct(max > 0 ? clamp((scrollTop / max) * 100, 0, 100) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className="pointer-events-none fixed left-0 top-0 z-50 w-full bg-transparent"
      style={{ height }}
    >
      <div
        className="h-full transition-[width] duration-75 ease-linear"
        style={{ width: `${pct}%`, background: barColor }}
      />
    </div>
  );
}
