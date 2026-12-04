"use client";

import { AlertTriangle } from "lucide-react";
import { pick, rec, Rich, TONE, type AtomProps } from "../shared";

export default function CautionBlock({ props }: AtomProps<"caution_block">) {
  const raw = rec(props);
  const message = pick(raw, "message", "text", "body");
  const title = pick(raw, "title", "heading") || "Caution";
  const tone = TONE.error;

  if (!message) return null;

  return (
    <aside
      role="alert"
      className={`min-w-0 rounded-r-xl border border-l-4 px-4 py-3.5 ${tone.bg} ${tone.border}`}
      style={{ borderLeftColor: tone.solid }}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className={`mt-0.5 size-[18px] shrink-0 ${tone.text}`} aria-hidden />
        <div className="min-w-0 flex-1">
          <div className={`mb-1 text-[14px] font-semibold ${tone.text}`}>{title}</div>
          <Rich value={message} className="text-[13.5px] leading-6 text-[var(--aurora-text)]" />
        </div>
      </div>
    </aside>
  );
}
