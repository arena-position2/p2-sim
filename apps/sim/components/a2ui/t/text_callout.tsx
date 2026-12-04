"use client";

import { pick, rec, Rich, TONE, toneOf, type AtomProps } from "../shared";

export default function TextCallout({ props }: AtomProps<"text_callout">) {
  const raw = rec(props);
  const title = pick(raw, "title", "label");
  const description = pick(raw, "description", "text", "body", "content");

  if (!title && !description) return null;

  const tone = toneOf(props.variant, "neutral");
  const palette = TONE[tone];

  return (
    <div
      role="note"
      className={`min-w-0 rounded-xl border px-3.5 py-2.5 ${palette.bg} ${palette.border}`}
    >
      {title ? (
        <div className={`text-[13px] font-semibold leading-snug ${palette.text}`}>{title}</div>
      ) : null}
      {description ? (
        <Rich
          value={description}
          className={`mt-0.5 text-[13px] leading-5 ${title ? "text-[var(--aurora-text2)]" : palette.text}`}
        />
      ) : null}
    </div>
  );
}
