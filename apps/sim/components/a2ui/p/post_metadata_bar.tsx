"use client";

import { Calendar, Clock, User } from "lucide-react";
import { list, optNum, pick, Pill, text, type AtomProps } from "../shared";

export default function PostMetadataBar({ props }: AtomProps<"post_metadata_bar">) {
  const author = pick(props, "author", "by", "writer");
  const date = pick(props, "date", "published_at", "published");
  const readTime = optNum(props.readTime ?? (props as Record<string, unknown>).read_time);
  const tags = list((props as Record<string, unknown>).tags)
    .map((t) => text(t).trim())
    .filter(Boolean);

  if (!author && !date && !readTime && !tags.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5 text-[12px] text-[var(--aurora-text2)]">
      {author ? (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--aurora-text)]">
          <User className="size-3.5 shrink-0 text-[var(--aurora-text3)]" aria-hidden />
          <span>{author}</span>
        </span>
      ) : null}

      {date ? (
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-3.5 shrink-0 text-[var(--aurora-text3)]" aria-hidden />
          <span>{date}</span>
        </span>
      ) : null}

      {readTime && readTime > 0 ? (
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0 text-[var(--aurora-text3)]" aria-hidden />
          <span>{Math.round(readTime)} min read</span>
        </span>
      ) : null}

      {tags.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag, idx) => (
            <Pill key={idx} tone="neutral">
              {tag}
            </Pill>
          ))}
        </div>
      ) : null}
    </div>
  );
}
