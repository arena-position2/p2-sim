"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Eyebrow, pick, text, useInView, type AtomProps } from "../shared";

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export default function ScrambleReveal({ props }: AtomProps<"scramble_reveal">) {
  const target = pick(props, "text", "content", "label", "title");
  const title = text(props.title);
  const [ref, visible] = useInView<HTMLDivElement>();
  const [runId, setRunId] = useState(0);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!target || !visible || typeof requestAnimationFrame === "undefined") {
      setDisplay(target);
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(target);
      return;
    }

    let iter = 0;
    const max = target.length * 4;
    let frame = 0;

    const tick = () => {
      const revealed = Math.floor(iter / 4);
      const next = target
        .split("")
        .map((ch, idx) => {
          if (idx < revealed || ch === " ") return ch;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join("");
      setDisplay(next);
      if (iter < max) {
        iter += 1;
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, visible, runId]);

  if (!target) return null;

  return (
    <div ref={ref} data-a2ui-motion className="py-2">
      {title && title !== target ? <Eyebrow>{title}</Eyebrow> : null}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 break-words font-mono text-[20px] font-bold leading-snug text-[var(--aurora-accent)] sm:text-[22px]">
          {display}
        </div>
        <button
          type="button"
          onClick={() => setRunId((n) => n + 1)}
          aria-label="Replay scramble animation"
          className="mt-1 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-1.5 text-[var(--aurora-text3)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          <RotateCcw className="size-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
