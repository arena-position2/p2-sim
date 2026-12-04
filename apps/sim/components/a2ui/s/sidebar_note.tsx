"use client";

import { Info } from "lucide-react";
import { pick, rec, Rich, text, type AtomProps } from "../shared";

export default function SidebarNote({ props }: AtomProps<"sidebar_note">) {
  const raw = rec(props);
  const title = text(props.title);
  const content = pick(raw, "content", "body", "text", "description");

  if (!title && !content) return null;

  return (
    <aside className="min-w-0 rounded-2xl border border-[var(--aurora-line)] border-l-4 border-l-[var(--aurora-accent)] bg-[var(--aurora-glass2)] px-4 py-3.5">
      <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-accent)]">
        <Info aria-hidden className="size-3.5 shrink-0" />
        <span>{title || "Note"}</span>
      </div>
      {content ? <Rich value={content} className="text-[13px] leading-relaxed text-[var(--aurora-text2)]" /> : null}
    </aside>
  );
}
