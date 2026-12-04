"use client";

import { AtomBlocks } from "../shared/blocks";
import { color, length, text, type AtomProps } from "../shared";

export default function ColorSection({ props, children }: AtomProps<"color_section">) {
  const accent = color(props.accent, "var(--aurora-accent)");
  const style = text(props.style, "tint").toLowerCase();
  const background =
    style === "tint"
      ? `color-mix(in srgb, ${accent} 8%, var(--aurora-glass2))`
      : "var(--aurora-glass2)";
  return (
    <section
      data-a2ui-card=""
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--aurora-line)] text-[var(--aurora-text)] [[data-a2ui-card]_&]:!bg-white/[0.03]"
      style={{ background, padding: length(props.padding, "20px") }}
    >
      <AtomBlocks blocks={props.blocks} />
      {children}
    </section>
  );
}
