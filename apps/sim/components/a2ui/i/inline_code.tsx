"use client";

import { pick, rec, type AtomProps } from "../shared";

export default function InlineCode({ props }: AtomProps<"inline_code">) {
  const code = pick(rec(props), "text", "code", "value");
  if (!code) return null;

  return (
    <code className="inline-block max-w-full break-all rounded-md border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--aurora-text)]">
      {code}
    </code>
  );
}
