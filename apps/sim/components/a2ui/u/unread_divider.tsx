"use client";

import { num, text, type AtomProps } from "../shared";

export default function UnreadDivider({ props }: AtomProps<"unread_divider">) {
  const label = text(props.label, "New messages");
  const count = Math.max(0, Math.round(num(props.count)));

  return (
    <div role="separator" aria-label={label} className="flex items-center gap-3">
      <span aria-hidden className="h-px flex-1 bg-[var(--aurora-accent)]/50" />
      <span className="shrink-0 text-[11px] font-semibold text-[var(--aurora-accent)]">
        {label}
        {count > 0 ? ` · ${count}` : ""}
      </span>
      <span aria-hidden className="h-px flex-1 bg-[var(--aurora-accent)]/50" />
    </div>
  );
}
