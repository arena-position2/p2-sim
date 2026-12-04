"use client";

import { Mail } from "lucide-react";
import { AtomCard, color, EmptyNote, isRec, list, num, text, type AtomProps } from "../shared";

export default function GmailUnreadCount({ props }: AtomProps<"gmail_unread_count">) {
  const title = text(props.title, "Gmail");
  const accent = color(props.accent, "#ea4335");
  const rawLabels = list(props.labels)
    .map((item) => text(item).trim())
    .filter(Boolean);

  const countMap: Record<string, number> = {};
  if (isRec(props.counts)) {
    for (const [k, v] of Object.entries(props.counts)) {
      countMap[k] = Math.max(0, Math.round(num(v, 0)));
    }
  } else if (props.counts !== undefined && props.counts !== null && props.counts !== "") {
    const primary = rawLabels[0] || "INBOX";
    countMap[primary] = Math.max(0, Math.round(num(props.counts, 0)));
  }

  const labels = rawLabels.length
    ? rawLabels
    : Object.keys(countMap).length
      ? Object.keys(countMap)
      : [];

  return (
    <AtomCard
      title={
        <span className="inline-flex items-center gap-2">
          <Mail aria-hidden className="size-4" style={{ color: accent }} />
          <span>{title}</span>
        </span>
      }
    >
      {!labels.length ? (
        <EmptyNote>No Gmail labels or counts provided</EmptyNote>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {labels.map((label) => {
            const count = countMap[label] ?? 0;
            const isZero = count === 0;
            return (
              <div
                key={label}
                className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2"
              >
                <span className="text-[13px] font-semibold text-[var(--aurora-text)]">{label}</span>
                <span
                  className={`inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                    isZero ? "bg-[var(--aurora-track)] text-[var(--aurora-text3)]" : "text-white"
                  }`}
                  style={isZero ? undefined : { background: accent }}
                >
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </AtomCard>
  );
}
