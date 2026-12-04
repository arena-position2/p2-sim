"use client";

import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { AtomCard, clamp, EmptyNote, isRec, pick, Rich, text, type AtomProps } from "../shared";

function readSide(value: unknown, fallbackLabel: string): { label: string; body: string } {
  if (isRec(value)) {
    return {
      label: pick(value, "label", "title", "name") || fallbackLabel,
      body: pick(value, "text", "body", "content", "description"),
    };
  }
  return { label: fallbackLabel, body: text(value) };
}

export default function ComparisonMorph({ props, emit }: AtomProps<"comparison_morph">) {
  const title = text(props.title);
  const before = readSide(props.before, "Before");
  const after = readSide(props.after, "After");
  const [split, setSplit] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  if (!before.body && !after.body) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>Provide before and after content to compare.</EmptyNote>
      </AtomCard>
    );
  }

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = clamp(Math.round(((clientX - rect.left) / rect.width) * 100), 0, 100);
    setSplit(pct);
    emit("change");
  };

  return (
    <AtomCard title={title || undefined} bodyClassName="flex flex-col gap-3">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative select-none overflow-hidden rounded-xl border border-[var(--aurora-line2)] cursor-ew-resize"
      >
        <div className="min-h-[120px] bg-[var(--aurora-bad-bg)] p-4 sm:p-5">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--aurora-bad-text)]">{before.label}</div>
          <Rich value={before.body} className="text-[13px] text-[var(--aurora-text)]" />
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[var(--aurora-done-bg)] p-4 sm:p-5"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--aurora-done)]">{after.label}</div>
          <Rich value={after.body} className="text-[13px] text-[var(--aurora-text)]" />
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[var(--aurora-accent)]"
          style={{ left: `${split}%`, transform: "translateX(-50%)" }}
        >
          <span className="absolute left-1/2 top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--aurora-accent)] text-white shadow">
            <MoveHorizontal className="size-3.5" />
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--aurora-text3)]">{before.label}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label="Before and after comparison position"
          onChange={(e) => {
            setSplit(Number(e.target.value));
            emit("change");
          }}
          className="flex-1 cursor-pointer accent-[var(--aurora-accent)]"
        />
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--aurora-text3)]">{after.label}</span>
      </div>
    </AtomCard>
  );
}
