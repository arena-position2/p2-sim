"use client";

import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { clamp, EmptyNote, length, num, Rich, text, type AtomProps } from "../shared";

export default function GlassCard({ props, children }: AtomProps<"glass_card">) {
  const title = text(props.title);
  const content = text(props.content);
  const blur = clamp(num(props.blur, 18), 0, 64);
  const padding = length(props.padding, "20px");
  const radius = length(props.radius, "16px");
  const hasNested = hasBlocks(props.blocks);
  const isEmpty = !title && !content && !hasNested && !children;

  return (
    <section
      data-a2ui-card=""
      className="relative flex min-w-0 flex-col gap-3.5 overflow-hidden shadow-[var(--aurora-shadow)] [[data-a2ui-card]_&]:!bg-white/[0.03] [[data-a2ui-card]_&]:!shadow-none"
      style={{
        background: "var(--aurora-glass2)",
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        border: "1px solid var(--aurora-line)",
        borderRadius: radius,
        padding,
      }}
    >
      {title ? (
        <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[var(--aurora-text)]">
          {title}
        </h3>
      ) : null}
      {content ? <Rich value={content} className="text-[14px] text-[var(--aurora-text2)]" /> : null}
      {hasNested ? (
        <div className="flex flex-col gap-3">
          <AtomBlocks blocks={props.blocks} />
        </div>
      ) : null}
      {children}
      {isEmpty ? <EmptyNote>Empty glass card</EmptyNote> : null}
    </section>
  );
}
