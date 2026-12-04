"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { clamp, list, MotionStyles, num, text, type AtomProps } from "../shared";

const OK_RE = /✓|\bok\b/i;
const ERR_RE = /✗|\b(?:err|error|fail|failed)\b/i;

function lineColor(line: string): string {
  if (OK_RE.test(line)) return "#22c55e";
  if (ERR_RE.test(line)) return "#f87171";
  return "#cbd5e1";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function TerminalBoot({ props }: AtomProps<"terminal_boot">) {
  const lines = useMemo(
    () =>
      list(props.lines)
        .slice(0, 200)
        .map((item) => text(item))
        .filter(Boolean),
    [props.lines],
  );
  const title = text(props.title);
  const speed = clamp(Math.floor(num(props.speed, 380)), 30, 10000);

  const [runId, setRunId] = useState(0);
  const [visibleCount, setVisibleCount] = useState(() =>
    prefersReducedMotion() ? lines.length : 0,
  );

  useEffect(() => {
    if (!lines.length) {
      setVisibleCount(0);
      return;
    }
    if (prefersReducedMotion()) {
      setVisibleCount(lines.length);
      return;
    }

    setVisibleCount(0);
    let shown = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const step = () => {
      shown += 1;
      setVisibleCount(shown);
      if (shown < lines.length) {
        timer = setTimeout(step, speed);
      }
    };

    timer = setTimeout(step, 350);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [lines, speed, runId]);

  if (!lines.length) return null;

  const isComplete = visibleCount >= lines.length;

  return (
    <div
      data-a2ui-motion
      className="min-w-0 overflow-hidden rounded-2xl border border-[#1e293b] bg-[#0a0f1e] p-4 font-mono text-[12.5px] sm:p-5"
    >
      <MotionStyles />
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span aria-hidden className="inline-block size-2 rounded-full bg-[#22c55e]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8b9bb0]">
            {title || "System boot"}
          </span>
        </div>
        {isComplete && !prefersReducedMotion() ? (
          <button
            type="button"
            onClick={() => setRunId((prev) => prev + 1)}
            aria-label="Replay terminal boot"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#1e293b] bg-[#111827] px-2 py-0.5 text-[11px] text-[#94a3b8] transition-colors hover:border-[#334155] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          >
            <RotateCcw className="size-3" />
            <span>Replay</span>
          </button>
        ) : null}
      </div>

      <div className="flex flex-col gap-0.5 leading-7" aria-live="polite">
        {lines.slice(0, visibleCount).map((line, index) => (
          <div key={index} className="break-words" style={{ color: lineColor(line) }}>
            <span aria-hidden className="mr-2.5 select-none text-[#475569]">
              $
            </span>
            {line}
          </div>
        ))}
        {!isComplete ? (
          <div className="mt-0.5">
            <span
              aria-hidden
              className="inline-block h-3.5 w-2 bg-[#22c55e] align-middle"
              style={{ animation: "a2ui-blink 1s step-end infinite" }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
