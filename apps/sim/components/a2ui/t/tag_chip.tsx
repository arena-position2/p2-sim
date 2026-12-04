"use client";

import { color, pick, rec, text, type AtomProps } from "../shared";

export default function TagChip({ props }: AtomProps<"tag_chip">) {
  const raw = rec(props);
  const label = pick(raw, "text", "label", "title", "name");
  if (!label) return null;

  const tint = color(props.color);

  return (
    <span
      className="inline-flex max-w-full items-center truncate rounded-full border px-2.5 py-0.5 text-[12px] font-semibold"
      style={{
        color: tint,
        background: `color-mix(in srgb, ${tint} 12%, transparent)`,
        borderColor: `color-mix(in srgb, ${tint} 32%, transparent)`,
      }}
    >
      {text(label)}
    </span>
  );
}
