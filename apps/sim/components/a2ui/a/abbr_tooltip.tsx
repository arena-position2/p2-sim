"use client";

import { useId, useState } from "react";
import { rec, text, type AtomProps } from "../shared";

export default function AbbrTooltip({ props }: AtomProps<"abbr_tooltip">) {
  const abbr = text(props.text);
  const full = text(props.title) || text(rec(props).definition);
  const [open, setOpen] = useState(false);
  const tipId = useId();

  if (!abbr && !full) return null;

  return (
    <span
      className="relative inline-flex items-baseline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <abbr
        title={full || undefined}
        tabIndex={full ? 0 : undefined}
        aria-describedby={full && open ? tipId : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => full && setOpen((prev) => !prev)}
        className="cursor-help rounded-sm font-semibold text-[var(--aurora-accent)] underline decoration-[var(--aurora-accent)]/70 decoration-dotted underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        {abbr || full}
      </abbr>
      {full && open ? (
        <span
          id={tipId}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-[260px] -translate-x-1/2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-2.5 py-1.5 text-[12px] font-normal leading-snug text-[var(--aurora-text)] shadow-[var(--aurora-shadow)]"
        >
          {full}
        </span>
      ) : null}
    </span>
  );
}
