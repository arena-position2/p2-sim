"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@sim/emcn";
import { bool, pick, rec, Rich, type AtomProps } from "../shared";

export default function AccordionItem({ props, emit, children }: AtomProps<"accordion_item">) {
  const raw = rec(props);
  const header = pick(raw, "header", "label", "title", "name");
  const content = pick(raw, "content", "text", "body", "value");
  const [open, setOpen] = useState(bool(raw.open ?? raw.defaultOpen ?? raw.expanded, false));
  const panelId = useId();
  const buttonId = useId();

  if (!header && !content && !children) return null;

  return (
    <div className="aurora-g min-w-0 overflow-hidden !rounded-2xl">
      <button
        id={buttonId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen((prev) => !prev);
          emit("change");
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left text-[14px] font-semibold text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aurora-accent)]"
      >
        <span className="min-w-0 flex-1 break-words">{header || "Details"}</span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200",
            open && "rotate-180 text-[var(--aurora-accent)]",
          )}
        />
      </button>
      {open ? (
        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="border-t border-[var(--aurora-line)] px-4 py-3.5 text-[14px] text-[var(--aurora-text2)]"
        >
          <Rich value={content} />
          {children}
        </div>
      ) : null}
    </div>
  );
}
