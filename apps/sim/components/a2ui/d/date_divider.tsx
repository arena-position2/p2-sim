"use client";

import { text, type AtomProps } from "../shared";

export default function DateDivider({ props }: AtomProps<"date_divider">) {
  const label = text(props.label);
  if (!label) return null;

  return (
    <div role="separator" aria-label={label} className="flex items-center gap-3">
      <span aria-hidden className="h-px flex-1 bg-[var(--aurora-line)]" />
      <span className="shrink-0 text-[11px] font-semibold text-[var(--aurora-text3)]">{label}</span>
      <span aria-hidden className="h-px flex-1 bg-[var(--aurora-line)]" />
    </div>
  );
}
