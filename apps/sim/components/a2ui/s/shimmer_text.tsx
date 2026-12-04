"use client";

import {
  animation,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  pick,
  rec,
  text,
  type AtomProps,
} from "../shared";

const ALIGN_MAP: Record<string, "left" | "center" | "right"> = {
  left: "left",
  center: "center",
  right: "right",
};

export default function ShimmerText({ props }: AtomProps<"shimmer_text">) {
  const raw = rec(props);
  const content = pick(raw, "text", "label", "title");
  if (!content) return null;

  const fontSize = length(props.size, "2rem") ?? "2rem";
  const from = color(props.from, "var(--aurora-c1)");
  const to = color(props.to, "var(--aurora-c4)");
  const via = color(props.via, "#ffffff");
  const speedSec = clamp(num(props.speed, 2.5), 0.5, 15);
  const weight = clamp(Math.round(num(props.weight, 800) / 100) * 100, 400, 900);
  const align = ALIGN_MAP[text(props.align, "left").toLowerCase()] ?? "left";

  return (
    <div data-a2ui-motion className="min-w-0" style={{ textAlign: align }}>
      <MotionStyles />
      <span
        className="inline-block bg-clip-text leading-tight tracking-[-0.02em] text-transparent"
        style={{
          fontSize,
          fontWeight: weight,
          backgroundImage: `linear-gradient(90deg, ${from}, ${via}, ${to}, ${via}, ${from})`,
          backgroundSize: "200% auto",
          animation: animation("a2ui-shimmer", Math.round(speedSec * 1000), 0, "linear infinite"),
        }}
      >
        {content}
      </span>
    </div>
  );
}
