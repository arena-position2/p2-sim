"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import {
  AtomCard,
  color,
  EmptyNote,
  isRec,
  list,
  pick,
  text,
  type AtomProps,
} from "../shared";

export default function ColorSwatchGrid({ props, emit }: AtomProps<"color_swatch_grid">) {
  const rawColors = list(props.colors);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const swatches = rawColors
    .map((entry, idx) => {
      if (isRec(entry)) {
        const hex = pick(entry, "hex", "value", "color");
        const name = pick(entry, "name", "label", "title") || hex || `Color ${idx + 1}`;
        return { name, hex: hex || name, cssColor: color(hex, "#cbd5e1") };
      }
      const hex = text(entry).trim();
      return { name: hex || `Color ${idx + 1}`, hex, cssColor: color(hex, "#cbd5e1") };
    })
    .filter((s) => s.hex);

  if (!swatches.length) {
    return (
      <AtomCard>
        <EmptyNote>No color swatches provided</EmptyNote>
      </AtomCard>
    );
  }

  const handleCopy = async (hex: string, idx: number) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
        setCopiedIdx(idx);
        window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1500);
      }
    } catch {
      // Clipboard may be unavailable
    }
    emit("press");
  };

  return (
    <AtomCard>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {swatches.map((swatch, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleCopy(swatch.hex, idx)}
            aria-label={`Copy ${swatch.name} (${swatch.hex})`}
            className="group flex min-w-0 cursor-pointer flex-col items-stretch gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-2 text-left transition-all hover:border-[var(--aurora-line2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          >
            <div
              className="relative flex h-12 w-full items-center justify-center rounded-lg border border-black/10 shadow-inner"
              style={{ background: swatch.cssColor }}
            >
              {copiedIdx === idx ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Check className="size-3" />
                  Copied
                </span>
              ) : null}
            </div>
            <div className="min-w-0 px-0.5">
              {swatch.name !== swatch.hex ? (
                <div className="truncate text-[12px] font-semibold text-[var(--aurora-text)]">
                  {swatch.name}
                </div>
              ) : null}
              <div className="truncate font-mono text-[11px] text-[var(--aurora-text3)]">
                {swatch.hex}
              </div>
            </div>
          </button>
        ))}
      </div>
    </AtomCard>
  );
}
