"use client";

import { Eyebrow, itemsOf, pick, Rich, text, type AtomProps } from "../shared";

export default function FootnoteGroup({ props }: AtomProps<"footnote_group">) {
  const entries = itemsOf(props, "footnotes");
  const heading = pick(props, "title", "label") || "Footnotes";

  if (!entries.length) return null;

  return (
    <section
      aria-label={heading}
      className="min-w-0 border-t border-[var(--aurora-line)] pt-3"
    >
      <Eyebrow className="mb-2">{heading}</Eyebrow>
      <ol className="flex flex-col gap-1.5">
        {entries.map((entry, index) => {
          const refId = text(entry.id ?? entry.number, String(index + 1));
          const body = pick(entry, "text", "body", "content", "label");
          return (
            <li
              key={`${refId}-${index}`}
              className="flex min-w-0 items-baseline gap-2 pl-2 text-[12px] leading-relaxed text-[var(--aurora-text2)]"
            >
              <sup className="shrink-0 font-mono text-[11px] font-semibold text-[var(--aurora-accent)]">[{refId}]</sup>
              <Rich value={body} className="min-w-0 flex-1 text-[12px] leading-relaxed text-[var(--aurora-text2)]" />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
