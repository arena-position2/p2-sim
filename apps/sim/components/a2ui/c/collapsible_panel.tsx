"use client";

import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { pick, rec, Rich, text, type AtomProps } from "../shared";

export default function CollapsiblePanel({ props, children, emit }: AtomProps<"collapsible_panel">) {
  const id = useId();
  const raw = rec(props);
  const label = pick(raw, "toggle_label", "label", "title") || "Details";
  const initialOpen = text(props.initial_state, "collapsed").toLowerCase() === "expanded";
  const [open, setOpen] = useState(initialOpen);
  const body = text(props.content);
  const nestedBlocks = raw.blocks;

  const toggle = () => {
    setOpen((prev) => !prev);
    emit("change");
  };

  return (
    <section className="aurora-g min-w-0 overflow-hidden !rounded-2xl">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={toggle}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aurora-accent)] sm:px-5"
      >
        <span className="min-w-0 text-[14.5px] font-semibold text-[var(--aurora-text)]">
          {label}
        </span>
        <ChevronRight
          aria-hidden
          className={`size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200 ${
            open ? "rotate-90 text-[var(--aurora-accent)]" : ""
          }`}
        />
      </button>
      {open ? (
        <div
          id={`${id}-body`}
          className="flex min-w-0 flex-col gap-3 border-t border-[var(--aurora-line)] px-4 py-3.5 sm:px-5"
        >
          {hasBlocks(nestedBlocks) ? <AtomBlocks blocks={nestedBlocks} /> : null}
          {body ? <Rich value={body} /> : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}
