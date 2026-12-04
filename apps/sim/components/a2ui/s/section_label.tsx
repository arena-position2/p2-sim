"use client";

import { color, pick, text, type AtomProps } from "../shared";

export default function SectionLabel({ props }: AtomProps<"section_label">) {
  const label = pick(props, "text", "label", "title");
  if (!label) return null;
  const accent = color(props.colour ?? (props as Record<string, unknown>).color, "var(--aurora-accent)");

  return (
    <div className="my-4 flex items-center gap-3">
      <span
        aria-hidden
        className="h-0.5 w-6 shrink-0 rounded-full"
        style={{ background: accent, boxShadow: `0 0 8px ${accent}` }}
      />
      <span
        className="text-[11px] font-bold uppercase tracking-[0.14em]"
        style={{ color: accent }}
      >
        {text(label)}
      </span>
    </div>
  );
}
