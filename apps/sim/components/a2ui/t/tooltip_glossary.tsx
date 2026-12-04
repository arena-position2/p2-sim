"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/app-builder/ui/hover-card";
import { AtomCard, EmptyNote, itemsOf, pick, rec, Rich, type AtomProps } from "../shared";

export default function TooltipGlossary({ props }: AtomProps<"tooltip_glossary">) {
  const raw = rec(props);
  const intro = pick(raw, "text", "intro", "description");
  const terms = itemsOf(raw, "terms");

  if (!intro && !terms.length) {
    return <EmptyNote>No glossary terms provided.</EmptyNote>;
  }

  return (
    <AtomCard title={pick(raw, "title") || undefined} bodyClassName="flex flex-col gap-3">
      {intro ? <Rich value={intro} className="text-[var(--aurora-text2)]" /> : null}
      {terms.length ? (
        <dl className="divide-y divide-[var(--aurora-line)]">
          {terms.map((item, index) => {
            const term = pick(item, "term", "word", "label", "name");
            const definition = pick(item, "definition", "def", "text", "description");
            if (!term && !definition) return null;

            return (
              <div key={index} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-4">
                <dt className="shrink-0 sm:w-32">
                  {definition ? (
                    <HoverCard openDelay={120} closeDelay={100}>
                      <HoverCardTrigger asChild>
                        <button
                          type="button"
                          className="cursor-help border-b border-dashed border-[var(--aurora-accent)] bg-transparent p-0 text-left text-[13px] font-semibold text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
                        >
                          {term || `Term ${index + 1}`}
                        </button>
                      </HoverCardTrigger>
                      <HoverCardContent
                        align="start"
                        className="w-72 border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-3 text-[12px] text-[var(--aurora-text)] shadow-[var(--aurora-shadow)]"
                      >
                        <div className="mb-1 text-[12px] font-semibold text-[var(--aurora-text)]">{term}</div>
                        <Rich value={definition} className="text-[12px] leading-relaxed text-[var(--aurora-text2)]" />
                      </HoverCardContent>
                    </HoverCard>
                  ) : (
                    <span className="text-[13px] font-semibold text-[var(--aurora-accent)]">{term}</span>
                  )}
                </dt>
                <dd className="min-w-0 flex-1 text-[13px] text-[var(--aurora-text2)]">
                  <Rich value={definition} className="text-[13px] leading-relaxed" />
                </dd>
              </div>
            );
          })}
        </dl>
      ) : null}
    </AtomCard>
  );
}
