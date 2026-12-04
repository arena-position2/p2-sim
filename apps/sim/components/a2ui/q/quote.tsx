"use client";

import { Quote as QuoteIcon } from "lucide-react";
import { pick, Rich, type AtomProps } from "../shared";

export default function Quote({ props }: AtomProps<"quote">) {
  const quoteText = pick(props, "text", "quote", "body", "content");
  const attribution = pick(props, "attribution", "author", "cite", "source");
  if (!quoteText) return null;

  return (
    <blockquote className="aurora-g relative min-w-0 rounded-2xl border-l-[3px] border-l-[var(--aurora-accent)] px-5 py-4">
      <QuoteIcon aria-hidden className="mb-2 size-4 text-[var(--aurora-accent)] opacity-70" />
      <div className="text-[15px] italic leading-relaxed text-[var(--aurora-text)]">
        <Rich value={quoteText} className="text-[15px] leading-relaxed" />
      </div>
      {attribution ? (
        <footer className="mt-2.5 text-[12px] font-medium not-italic text-[var(--aurora-text3)]">— {attribution}</footer>
      ) : null}
    </blockquote>
  );
}
