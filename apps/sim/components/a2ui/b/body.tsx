"use client";

import { pick, rec, Rich, type AtomProps } from "../shared";

export default function Body({ props }: AtomProps<"body">) {
  const raw = rec(props);
  const content = pick(raw, "text", "body", "content");
  if (!content) return null;
  return <Rich value={content} className="text-[14px] leading-relaxed text-[var(--aurora-text)]" />;
}
