"use client";

import { Star } from "lucide-react";
import { AtomCard, Avatar, clamp, optNum, pick, rec, type AtomProps } from "../shared";

export default function TestimonialCard({ props }: AtomProps<"testimonial_card">) {
  const raw = rec(props);
  const quote = pick(raw, "text", "quote", "body", "content");
  const authorName = pick(raw, "author_name", "author", "name");
  const authorTitle = pick(raw, "author_title", "company", "role", "title");
  const avatarUrl = props.author_avatar_url ?? raw.avatar;

  if (!quote && !authorName) return null;

  const rawRating = optNum(props.rating);
  const stars =
    rawRating !== undefined && rawRating > 0
      ? rawRating > 5 && rawRating <= 100
        ? clamp(Math.round((rawRating / 100) * 5), 1, 5)
        : clamp(Math.round(rawRating), 1, 5)
      : 0;

  return (
    <AtomCard as="figure" bodyClassName="flex flex-col gap-4">
      {stars > 0 ? (
        <div
          className="flex items-center gap-0.5"
          aria-label={`Rated ${stars} out of 5 stars`}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              aria-hidden
              className={`size-4 ${
                i < stars
                  ? "fill-[#facc15] text-[#facc15]"
                  : "fill-transparent text-[var(--aurora-line2)]"
              }`}
            />
          ))}
        </div>
      ) : null}

      {quote ? (
        <blockquote className="text-[14.5px] italic leading-relaxed text-[var(--aurora-text)]">
          &ldquo;{quote}&rdquo;
        </blockquote>
      ) : null}

      {authorName || authorTitle ? (
        <figcaption className="flex items-center gap-3">
          {authorName ? <Avatar name={authorName} src={avatarUrl} size={40} /> : null}
          <div className="min-w-0">
            {authorName ? (
              <div className="truncate text-[13.5px] font-semibold text-[var(--aurora-text)]">
                {authorName}
              </div>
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
