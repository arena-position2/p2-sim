"use client";

import { pick, Rich, text, type AtomProps } from "../shared";

export default function MarkdownBlock({ props }: AtomProps<"markdown_block">) {
  const content = pick(props, "content", "text", "body", "markdown");
  const variant = text(props.variant, "default").toLowerCase();

  if (!content.trim()) return null;

  return (
    <div className={variant === "compact" ? "min-w-0 py-1" : "min-w-0 py-2"}>
      <Rich
        value={content}
        className={variant === "compact" ? "text-[13px] leading-5" : "text-[14px] leading-6"}
      />
    </div>
  );
}
