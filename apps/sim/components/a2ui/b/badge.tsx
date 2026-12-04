"use client";

import { color, pick, type AtomProps } from "../shared";

export default function Badge({ props }: AtomProps<"badge">) {
  const raw = props as Record<string, unknown>;
  const label = pick(raw, "text", "label", "title");
  if (!label) return null;

  const accent = color(props.color);

  return (
    <span
      className="inline-flex max-w-full items-center truncate rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.05em]"
      style={{
        color: accent,
        backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${accent} 36%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}
