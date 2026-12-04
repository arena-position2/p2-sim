"use client";

import { Quote } from "lucide-react";
import { AtomCard, Avatar, pick, rec, Rich, type AtomProps } from "../shared";

export default function BlockquoteWithAvatar({ props }: AtomProps<"blockquote_with_avatar">) {
  const raw = rec(props);
  const quote = pick(raw, "quote", "text", "body", "content");
  const authorName = pick(raw, "author_name", "author", "name", "label");
  const authorTitle = pick(raw, "author_title", "role", "title", "subtitle");
  const avatarUrl = raw.avatar_url ?? raw.avatar ?? raw.image;

  if (!quote && !authorName) return null;

  return (
    <AtomCard
      as="figure"
      className="relative overflow-hidden border-l-4 border-l-[var(--aurora-accent)]"
    >
      <Quote
        aria-hidden
        className="pointer-events-none absolute right-4 top-3 size-8 text-[var(--aurora-accent)] opacity-15"
      />
      {quote ? (
        <blockquote className="relative z-10 m-0">
          <Rich value={quote} className="italic text-[var(--aurora-text)]" />
        </blockquote>
      ) : null}
      {authorName || authorTitle ? (
        <figcaption className="mt-3.5 flex items-center gap-3 border-t border-[var(--aurora-line)] pt-3">
          <Avatar name={authorName || "Author"} src={avatarUrl} size={40} />
          <div className="min-w-0">
            {authorName ? (
              <div className="truncate text-[13px] font-semibold text-[var(--aurora-text)]">{authorName}</div>
            ) : null}
            {authorTitle ? (
              <div className="truncate text-[12px] text-[var(--aurora-text3)]">{authorTitle}</div>
            ) : null}
          </div>
        </figcaption>
      ) : null}
    </AtomCard>
  );
}
