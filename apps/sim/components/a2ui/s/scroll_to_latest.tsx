"use client";

import { ArrowDown } from "lucide-react";
import { bool, num, text, type AtomProps } from "../shared";

export default function ScrollToLatest({ props, emit }: AtomProps<"scroll_to_latest">) {
  if (!bool(props.visible, true)) return null;
  const count = Math.max(0, Math.round(num(props.count)));
  const label = text(props.label, "Jump to latest");

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={() => emit("press")}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-3 py-1.5 text-[12px] font-semibold text-[var(--aurora-text)] shadow-md transition-colors hover:bg-[var(--aurora-selected)]"
      >
        <ArrowDown aria-hidden className="size-3.5" />
        <span>{label}</span>
        {count > 0 ? (
          <span className="rounded-full bg-[image:var(--aurora-grad-primary)] px-1.5 py-px text-[10px] font-bold text-white tabular-nums">
            {count}
          </span>
        ) : null}
      </button>
    </div>
  );
}
