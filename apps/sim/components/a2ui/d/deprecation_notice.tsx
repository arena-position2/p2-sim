"use client";

import { AlertTriangle } from "lucide-react";
import { text, type AtomProps, type Rec } from "../shared";

export default function DeprecationNotice({ props }: AtomProps<"deprecation_notice">) {
  const raw = props as Rec;
  const alternative = text(props.alternative);
  const removalVersion = text(props.removal_version);
  const message = text(raw.message ?? raw.reason);

  return (
    <aside
      role="note"
      className="flex min-w-0 items-start gap-3 rounded-2xl border border-[var(--aurora-bad-text)]/30 border-l-4 border-l-[var(--aurora-bad-text)] bg-[var(--aurora-bad-bg)] px-4 py-3.5"
    >
      <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--aurora-bad-text)]" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="text-[14px] font-bold text-[var(--aurora-bad-text)]">Deprecated</div>
        {message ? <p className="text-[13px] leading-relaxed text-[var(--aurora-text)]">{message}</p> : null}
        {alternative ? (
          <div className="text-[13px] text-[var(--aurora-text)]">
            Use instead:{" "}
            <code className="rounded-md bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[var(--aurora-text)]">
              {alternative}
            </code>
          </div>
        ) : null}
        {removalVersion ? (
          <div className="text-[12px] text-[var(--aurora-bad-text)]">
            Removed in:{" "}
            <code className="rounded-md bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[11px] font-semibold">
              {removalVersion}
            </code>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
