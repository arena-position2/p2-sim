"use client";

import type { CSSProperties } from "react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { AtomCard, color, length, text, type AtomProps } from "../shared";

export default function Palette({ props, children }: AtomProps<"palette">) {
  const accent = color(props.accent, "");
  const accent2 = color(props.accent2, "");
  const textColor = color(props.text_color, "");
  const bgColor = color(props.bg_color, "");
  const gap = length(props.block_gap, "1.25rem") ?? "1.25rem";

  const nestedBlocks = (props as Record<string, unknown>).blocks ?? (props as Record<string, unknown>).children;
  const hasNested = hasBlocks(nestedBlocks) || Boolean(children);

  const vars: CSSProperties = {
    gap,
    ...(accent ? ({ "--aurora-accent": accent, "--a2ui-accent": accent } as CSSProperties) : {}),
    ...(accent2 ? ({ "--a2ui-accent2": accent2 } as CSSProperties) : {}),
    ...(textColor ? ({ "--aurora-text": textColor, color: textColor } as CSSProperties) : {}),
    ...(bgColor ? ({ background: bgColor } as CSSProperties) : {}),
  };

  if (hasNested) {
    return (
      <div
        className={`flex min-w-0 flex-col ${bgColor ? "rounded-2xl border border-[var(--aurora-line)] p-4 sm:p-5" : ""}`}
        style={vars}
      >
        <AtomBlocks blocks={nestedBlocks} />
        {children}
      </div>
    );
  }

  const swatches = [
    { label: "Accent", value: accent || color(props.accent) },
    ...(accent2 ? [{ label: "Secondary", value: accent2 }] : []),
    ...(textColor ? [{ label: "Text", value: textColor }] : []),
    ...(bgColor ? [{ label: "Background", value: bgColor }] : []),
  ];

  const anyExplicit = Boolean(
    text(props.accent).trim() ||
      text(props.accent2).trim() ||
      text(props.text_color).trim() ||
      text(props.bg_color).trim() ||
      text(props.block_gap).trim(),
  );
  if (!anyExplicit) return null;

  return (
    <AtomCard eyebrow="Theme Palette" bodyClassName="flex flex-wrap items-center gap-3">
      {swatches.map((swatch) => (
        <div
          key={swatch.label}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1.5"
        >
          <span
            aria-hidden
            className="size-4 shrink-0 rounded-full border border-[var(--aurora-line2)]"
            style={{ background: swatch.value }}
          />
          <span className="text-[12px] font-medium text-[var(--aurora-text)]">{swatch.label}</span>
          <span className="font-mono text-[11px] text-[var(--aurora-text3)]">{swatch.value}</span>
        </div>
      ))}
      {text(props.block_gap).trim() ? (
        <span className="rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--aurora-text2)]">
          gap: {gap}
        </span>
      ) : null}
    </AtomCard>
  );
}
