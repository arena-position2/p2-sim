"use client";

import { useId, useState } from "react";
import { ChevronDown, Lightbulb } from "lucide-react";
import { color, Rich, text, type AtomProps } from "../shared";

export default function HintReveal({ props, emit }: AtomProps<"hint_reveal">) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const hint = text(props.hint);
  if (!hint) return null;

  const rawLabel = text(props.label, "Show hint");
  const accent = color(props.accent, "var(--aurora-accent)");
  const displayLabel = open && rawLabel.toLowerCase() === "show hint" ? "Hide hint" : rawLabel;

  return (
    <div
      className="min-w-0 overflow-hidden rounded-r-xl rounded-l-[4px] border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]"
      style={{ borderLeftWidth: 3, borderLeftColor: accent }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen((v) => !v);
          emit("press");
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left text-[13px] font-semibold transition-colors hover:bg-[var(--aurora-inset)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        style={{ color: accent }}
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <Lightbulb aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{displayLabel}</span>
        </span>
        <ChevronDown
          aria-hidden
          className={`size-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div id={panelId} className="border-t border-[var(--aurora-line)] px-3.5 py-2.5">
          <Rich value={hint} className="text-[13px] text-[var(--aurora-text2)]" />
        </div>
      ) : null}
    </div>
  );
}
