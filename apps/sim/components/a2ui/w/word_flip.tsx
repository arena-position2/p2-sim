"use client";

import { useEffect, useState } from "react";
import { color, length, list, MotionStyles, rec, text, type AtomProps } from "../shared";

const SPEED_MS: Record<string, number> = {
  slow: 4000,
  normal: 2500,
  fast: 1200,
};

const ALLOWED_WEIGHTS = new Set(["400", "500", "600", "700", "800", "900", "normal", "bold"]);

export default function WordFlip({ props }: AtomProps<"word_flip">) {
  const raw = rec(props);
  const words = list(props.words ?? raw.items)
    .map((w) => text(w).trim())
    .filter(Boolean);
  const prefix = text(props.prefix ?? raw.text);
  const suffix = text(props.suffix);
  const speedMs = SPEED_MS[text(props.speed, "normal").toLowerCase()] ?? 2500;
  const accent = color(props.color, "var(--aurora-accent)");
  const fontSize = length(props.size);
  const rawWeight = text(props.weight, "700").trim().toLowerCase();
  const fontWeight = ALLOWED_WEIGHTS.has(rawWeight) ? rawWeight : "700";

  const [index, setIndex] = useState(0);
  const wordCount = words.length;

  useEffect(() => {
    if (wordCount < 2) return;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % wordCount);
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [wordCount, speedMs]);

  if (!words.length && !prefix && !suffix) return null;

  const current = words[index % Math.max(1, words.length)] ?? "";

  return (
    <div
      data-a2ui-motion
      className="min-w-0 text-[22px] font-semibold leading-snug tracking-[-0.015em] text-[var(--aurora-text)] sm:text-[28px]"
      style={fontSize ? { fontSize } : undefined}
    >
      <MotionStyles />
      {prefix ? <span>{prefix}{prefix.endsWith(" ") ? "" : " "}</span> : null}
      {current ? (
        <span
          key={index}
          className="inline-block align-baseline"
          style={{
            color: accent,
            fontWeight,
            animation: wordCount > 1 ? "a2ui-fade-up 320ms cubic-bezier(.2,.7,.2,1) both" : undefined,
          }}
        >
          {current}
        </span>
      ) : null}
      {suffix ? <span>{suffix.startsWith(" ") ? "" : " "}{suffix}</span> : null}
    </div>
  );
}
