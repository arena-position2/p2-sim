"use client";

import { FlaskConical } from "lucide-react";
import { pick, Pill, rec, Rich, text, type AtomProps } from "../shared";

export default function ExperimentalBanner({ props }: AtomProps<"experimental_banner">) {
  const raw = rec(props);
  const title = pick(raw, "title", "label") || "Experimental";
  const message = text(props.message) || pick(raw, "text", "description", "body");

  return (
    <aside
      role="note"
      className="min-w-0 rounded-2xl border border-[var(--aurora-warn-text)]/35 border-l-4 border-l-[var(--aurora-warn-text)] bg-[var(--aurora-warn-bg)] px-4 py-3.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <FlaskConical className="size-4 shrink-0 text-[var(--aurora-warn-text)]" />
        <span className="text-[14px] font-semibold text-[var(--aurora-warn-text)]">{title}</span>
        <Pill tone="warning">Unstable</Pill>
      </div>
      {message ? (
        <div className="mt-1.5 text-[13px] text-[var(--aurora-text)]">
          <Rich value={message} className="text-[13px] text-[var(--aurora-text)]" />
        </div>
      ) : null}
    </aside>
  );
}
