"use client";

import { pick, rec, Rich, type AtomProps } from "../shared";

export default function TextBlock({ props }: AtomProps<"text_block">) {
  const raw = rec(props);
  const content = pick(raw, "text", "content", "body", "value");
  if (!content) return null;

  return <Rich value={content} className="text-[var(--aurora-text)]" />;
}
