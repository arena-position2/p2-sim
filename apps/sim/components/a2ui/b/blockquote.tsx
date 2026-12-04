"use client";

import { Quote } from "lucide-react";
import { AtomCard, pick, rec, Rich, text, type AtomProps } from "../shared";

export default function Blockquote({ props }: AtomProps<"blockquote">) {
  const raw = rec(props);
  const content = pick(raw, "text", "quote", "body");
  const attribution = pick(raw, "attribution", "author", "cite");

  if (!content) return null;

  return (
    <AtomCard
      as="figure"
      className="relative overflow-hidden border-l-4 border-l-[var(--aurora-accent)]"
      style={{
        background: "color-mix(in srgb, var(--aurora-accent) 7%, var(--aurora-glass2))",
      }}
    >
      <Quote
        aria-hidden
        className="pointer-events-none absolute right-4 top-3 size-8 text-[var(--aurora-accent)] opacity-15"
      />
      <blockquote className="relative z-10 m-0">
        <Rich value={content} className="italic text-[var(--aurora-text)]" />
        {attribution ? (
          <figcaption className="mt-2.5 text-right text-[12px] font-medium text-[var(--aurora-text3)]">
            — <cite className="not-italic">{text(attribution)}</cite>
          </figcaption>
        ) : null}
      </blockquote>
    </AtomCard>
  );
}
