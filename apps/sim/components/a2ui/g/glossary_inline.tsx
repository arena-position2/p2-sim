"use client";

import { useId, useState } from "react";
import { text, type AtomProps } from "../shared";

export default function GlossaryInline({ props }: AtomProps<"glossary_inline">) {
  const term = text(props.term);
  const definition = text(props.definition);
  const [open, setOpen] = useState(false);
  const tipId = useId();

  if (!term && !definition) return null;

  return (
    <span
      className="relative inline-block align-baseline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        title={definition || undefined}
        aria-describedby={open && definition ? tipId : undefined}
        aria-expanded={definition ? open : undefined}
        onClick={() => setOpen((prev) => !prev)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        className="cursor-help border-b-2 border-dotted border-[var(--aurora-accent)] bg-transparent p-0 font-semibold text-[var(--aurora-accent)] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        {term || definition}
      </button>
      {open && definition ? (
        <span
          id={tipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 w-64 max-w-[80vw] -translate-x-1/2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-3 py-2 text-left text-[12px] leading-relaxed font-normal text-[var(--aurora-text)] shadow-[var(--aurora-shadow)]"
        >
          {definition}
        </span>
      ) : null}
    </span>
  );
}
