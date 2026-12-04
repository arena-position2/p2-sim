"use client";

import { ExternalLink } from "lucide-react";
import { EmptyNote, pick, Rich, safeUrl, text, type AtomProps } from "../shared";

export default function GlossaryTerm({ props, emit }: AtomProps<"glossary_term">) {
  const term = pick(props, "term", "name", "label", "title");
  const definition = pick(props, "definition", "text", "content", "value");
  const linkText = text(props.link_text, "Learn more");
  const linkUrl = safeUrl(props.link_url);

  if (!term && !definition) {
    return <EmptyNote>No glossary term provided</EmptyNote>;
  }

  return (
    <dl className="min-w-0 rounded-r-xl border border-[var(--aurora-line)] border-l-[3px] border-l-[var(--aurora-accent)] bg-[var(--aurora-glass2)] px-4 py-3">
      {term ? (
        <dt className="text-[14px] font-bold tracking-[-0.01em] text-[var(--aurora-accent)]">{term}</dt>
      ) : null}
      {definition ? (
        <dd className="mt-1 text-[13px] leading-relaxed text-[var(--aurora-text2)]">
          <Rich value={definition} className="text-[13px]" />
        </dd>
      ) : null}
      {linkUrl && linkUrl !== "#" ? (
        <dd className="mt-2">
          <a
            href={linkUrl}
            target={/^https:/i.test(linkUrl) ? "_blank" : undefined}
            rel={/^https:/i.test(linkUrl) ? "noopener noreferrer" : undefined}
            onClick={() => emit("press")}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--aurora-accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          >
            <span>{linkText}</span>
            <ExternalLink aria-hidden className="size-3" />
          </a>
        </dd>
      ) : null}
    </dl>
  );
}
