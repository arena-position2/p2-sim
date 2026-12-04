"use client";

import { pick, Rich, type AtomProps } from "../shared";

export default function Paragraph({ props }: AtomProps<"paragraph">) {
  const content = pick(props, "text", "body", "content");
  if (!content) return null;
  return (
    <div className="min-w-0 text-[14px] leading-7 text-[var(--aurora-text)]">
      <Rich value={content} className="text-[14px] leading-7" />
    </div>
  );
}
