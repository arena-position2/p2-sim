"use client";

import { BookOpen } from "lucide-react";
import { AtomCard, bool, EmptyNote, pick, Pill, records, safeUrl, text, type AtomProps } from "../shared";

export default function SeriesOverviewCard({ props, emit }: AtomProps<"series_overview_card">) {
  const seriesName = pick(props, "series_name", "name", "title");
  const parts = records(props.parts);

  if (!seriesName && !parts.length) {
    return (
      <AtomCard>
        <EmptyNote>No series parts provided.</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard
      as="nav"
      title={
        <span className="inline-flex items-center gap-2">
          <BookOpen className="size-4 text-[var(--aurora-accent)]" aria-hidden />
          <span>{seriesName || "Article Series"}</span>
        </span>
      }
      actions={parts.length ? <Pill tone="accent">{parts.length} parts</Pill> : null}
    >
      {parts.length ? (
        <ol className="divide-y divide-[var(--aurora-line)]">
          {parts.map((part, idx) => {
            const title = pick(part, "title", "label", "name") || `Part ${idx + 1}`;
            const current = bool(part.current, false);
            const href = safeUrl(part.url ?? part.href);

            const content = (
              <>
                <span
                  className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    current
                      ? "bg-[var(--aurora-accent)] text-white"
                      : "bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]"
                  }`}
                >
                  {idx + 1}
                </span>
                <span
                  className={`min-w-0 flex-1 truncate text-[13px] ${
                    current
                      ? "font-semibold text-[var(--aurora-accent)]"
                      : "text-[var(--aurora-text)]"
                  }`}
                >
                  {title}
                </span>
                {current ? <Pill tone="accent">Current</Pill> : null}
              </>
            );

            return (
              <li key={idx}>
                {href && href !== "#" ? (
                  <a
                    href={href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => emit("press")}
                    className="flex items-center gap-3 py-2.5 transition-colors hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    aria-current={current ? "page" : undefined}
                    className="flex items-center gap-3 py-2.5"
                  >
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <EmptyNote>No parts listed in this series yet.</EmptyNote>
      )}
    </AtomCard>
  );
}
