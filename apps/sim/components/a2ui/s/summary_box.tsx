"use client";

import { AtomCard, pick, rec, Rich, text, type AtomProps } from "../shared";

export default function SummaryBox({ props }: AtomProps<"summary_box">) {
  const raw = rec(props);
  const body = pick(raw, "text", "content", "body", "summary");
  const title = text(props.title, "Summary");

  if (!body && !text(props.title)) return null;

  return (
    <AtomCard
      eyebrow={title}
      className="bg-[var(--aurora-glass2)]"
    >
      {body ? <Rich value={body} className="text-[var(--aurora-text2)]" /> : null}
    </AtomCard>
  );
}
