"use client";

import { AtomBlocks, hasBlocks } from "../shared/blocks";
import {
  clamp,
  color,
  length,
  MotionStyles,
  num,
  Rich,
  text,
  type AtomProps,
} from "../shared";

export default function AnimatedBorder({ props, children }: AtomProps<"animated_border">) {
  const from = color(props.from, "var(--aurora-c1)");
  const via = color(props.via, "var(--aurora-c2)");
  const to = color(props.to, "var(--aurora-c4)");
  const speed = clamp(num(props.speed, 3), 0.8, 20);
  const pad = length(props.padding, "20px") ?? "20px";
  const radius = length(props.radius, "16px") ?? "16px";
  const content = text(props.content);
  const blocksPresent = hasBlocks(props.blocks);

  if (!blocksPresent && !content && !children) return null;

  return (
    <div
      data-a2ui-motion
      className="relative min-w-0 p-[2px]"
      style={{
        borderRadius: radius,
        background: `conic-gradient(from var(--a2ui-angle, 0deg), ${from}, ${via}, ${to}, ${via}, ${from})`,
        animation: `a2ui-border-spin ${speed}s linear infinite`,
      }}
    >
      <MotionStyles />
      <div
        className="flex min-w-0 flex-col gap-3 bg-[var(--aurora-panel)] text-[var(--aurora-text)]"
        style={{
          borderRadius: `calc(${radius} - 2px)`,
          padding: pad,
        }}
      >
        {blocksPresent ? <AtomBlocks blocks={props.blocks} /> : <Rich value={content} />}
        {children}
      </div>
    </div>
  );
}
