"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { clamp, color, hash, length, list, num, rec, text, type AtomProps } from "../shared";

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";
const ALLOWED_WEIGHTS = new Set(["400", "500", "600", "700", "800", "900", "normal", "bold"]);

export default function WordScramble({ props }: AtomProps<"word_scramble">) {
  const raw = rec(props);
  const fallbackWords = list(raw.words ?? raw.items)
    .map((w) => text(w).trim())
    .filter(Boolean);
  const finalText = text(props.text).trim() || fallbackWords[0] || "";

  const durationMs = Math.round(clamp(num(props.duration, 2.0), 0.4, 8) * 1000);
  const rawColor = text(props.color).trim();
  const finalColor = rawColor ? color(rawColor, "var(--aurora-text)") : "var(--aurora-text)";
  const scrambleColor = color(props.scramble_color, "var(--aurora-accent)");
  const fontSize = length(props.size);
  const rawWeight = text(props.weight, "800").trim().toLowerCase();
  const fontWeight = ALLOWED_WEIGHTS.has(rawWeight) ? rawWeight : "800";

  const [runId, setRunId] = useState(0);
  const [resolved, setResolved] = useState(finalText.length);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!finalText) return;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setResolved(finalText.length);
      return;
    }

    setResolved(0);
    setTick(0);
    const totalSteps = Math.max(12, Math.min(48, finalText.length * 2));
    const stepMs = Math.max(25, Math.round(durationMs / totalSteps));
    let step = 0;

    const timer = window.setInterval(() => {
      step += 1;
      const nextResolved = Math.min(finalText.length, Math.floor((step / totalSteps) * finalText.length));
      setResolved(nextResolved);
      setTick(step);
      if (step >= totalSteps) {
        setResolved(finalText.length);
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [finalText, durationMs, runId]);

  if (!finalText) return null;

  const isDone = resolved >= finalText.length;
  const resolvedPart = finalText.slice(0, resolved);
  const scrambledPart = isDone
    ? ""
    : finalText
        .slice(resolved)
        .split("")
        .map((ch, idx) => {
          if (ch === " ") return " ";
          const h = hash(`${finalText}:${idx}:${tick}`);
          return SCRAMBLE_CHARS[h % SCRAMBLE_CHARS.length];
        })
        .join("");

  return (
    <div data-a2ui-motion className="group flex min-w-0 items-center gap-3 py-2">
      <div
        aria-label={finalText}
        className="min-w-0 break-words font-mono leading-tight tracking-[0.03em]"
        style={{
          fontSize: fontSize ?? "clamp(1.4rem, 3.5vw, 2.25rem)",
          fontWeight,
        }}
      >
        <span style={{ color: finalColor }}>{resolvedPart}</span>
        {scrambledPart ? (
          <span aria-hidden="true" style={{ color: scrambleColor }}>
            {scrambledPart}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => setRunId((n) => n + 1)}
        aria-label="Replay scramble"
        title="Replay scramble"
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)] opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <RotateCcw className="size-3.5" />
      </button>
    </div>
  );
}
