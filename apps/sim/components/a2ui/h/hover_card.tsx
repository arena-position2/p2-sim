"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { MediaImage, pick, Rich, text, type AtomProps } from "../shared";

export default function HoverCard({ props, children, emit }: AtomProps<"hover_card">) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const cardId = useId();

  const trigger = pick(props, "trigger_element", "trigger", "label") || "Hover for details";
  const cardTitle = text(props.card_title);
  const cardBody = pick(props, "card_content", "content", "body", "description");
  const cardImage = props.card_image_url;
  const blocks = props.blocks;

  const isVisible = open || pinned;
  const hasCardContent = Boolean(cardTitle || cardBody || cardImage || hasBlocks(blocks) || children);

  if (!hasCardContent && !trigger) return null;

  return (
    <div
      className="relative inline-block max-w-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={isVisible}
        aria-controls={cardId}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => {
          setPinned((v) => !v);
          emit("press");
        }}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3 py-1.5 text-[13px] font-medium text-[var(--aurora-text)] underline decoration-[var(--aurora-accent)]/60 decoration-dashed underline-offset-4 transition-colors hover:border-[var(--aurora-accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <Info aria-hidden className="size-3.5 shrink-0 text-[var(--aurora-accent)]" />
        <span className="truncate">{trigger}</span>
      </button>

      {isVisible && hasCardContent ? (
        <div
          id={cardId}
          role="region"
          aria-label={cardTitle || trigger}
          className="aurora-g absolute left-0 top-full z-30 mt-2 w-[min(320px,calc(100vw-2rem))] overflow-hidden !rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-4 shadow-[var(--aurora-shadow)]"
        >
          <MediaImage src={cardImage} alt={cardTitle || trigger} className="mb-3 aspect-[16/9] rounded-xl" />
          {cardTitle ? (
            <div className="text-[14px] font-semibold text-[var(--aurora-text)]">{cardTitle}</div>
          ) : null}
          {cardBody ? (
            <Rich value={cardBody} className={cardTitle ? "mt-1.5 text-[13px] text-[var(--aurora-text2)]" : "text-[13px] text-[var(--aurora-text2)]"} />
          ) : null}
          {hasBlocks(blocks) ? (
            <div className="mt-2.5 flex flex-col gap-2">
              <AtomBlocks blocks={blocks} />
            </div>
          ) : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}
