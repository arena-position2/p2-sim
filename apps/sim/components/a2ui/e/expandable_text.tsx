"use client";

import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { AtomCard, bool, pick, rec, Rich, text, type AtomProps } from "../shared";

export default function ExpandableText({ props, emit }: AtomProps<"expandable_text">) {
  const raw = rec(props);
  const summary = text(props.summary) || pick(raw, "label", "title", "heading") || "Read more";
  const details = text(props.details) || pick(raw, "content", "text", "body");
  const [expanded, setExpanded] = useState(() => bool(props.initial_state_expanded, false));
  const panelId = useId();

  if (!text(props.summary) && !details && !pick(raw, "label", "title")) return null;

  return (
    <AtomCard bodyClassName="p-0" className="!p-0 overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => {
          setExpanded((prev) => !prev);
          emit("change");
        }}
        className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left text-[14px] font-semibold text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aurora-accent)]"
      >
        <ChevronRight
          className={`size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
        />
        <span className="min-w-0 flex-1 break-words">{summary}</span>
      </button>
      {expanded && details ? (
        <div
          id={panelId}
          className="border-t border-[var(--aurora-line)] bg-[var(--aurora-glass2)]/40 px-4 py-3.5 text-[14px] text-[var(--aurora-text2)]"
        >
          <Rich value={details} />
        </div>
      ) : null}
    </AtomCard>
  );
}
