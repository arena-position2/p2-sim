"use client";

import { animation, clamp, MotionStyles, num, text, type AtomProps } from "../shared";

const SHIMMER_STYLE: React.CSSProperties = {
  backgroundImage: "linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%)",
  backgroundSize: "200% 100%",
  animation: animation("a2ui-shimmer", 1800, 0, "linear infinite"),
};

function ShimmerBar({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`rounded ${className ?? ""}`} style={{ ...SHIMMER_STYLE, ...style }} />;
}

export default function SkeletonStageCard({ props }: AtomProps<"skeleton_stage_card">) {
  const variant = text(props.variant, "card").toLowerCase();
  const lines = clamp(Math.round(num(props.lines, 3)), 1, 10);
  const count = clamp(Math.round(num(props.count, 1)), 1, 6);

  const renderVariant = () => {
    if (variant === "list") {
      return (
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3.5">
          {Array.from({ length: lines }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 border-b border-slate-800/80 py-2.5 first:pt-0 last:border-b-0 last:pb-0"
            >
              <ShimmerBar className="size-8 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <ShimmerBar className="h-2.5 w-3/5" />
                <ShimmerBar className="h-2 w-2/5" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (variant === "media") {
      return (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
          <ShimmerBar className="h-44 w-full rounded-none" />
          <div className="flex flex-col gap-2 p-4">
            <ShimmerBar className="h-3 w-2/3" />
            <ShimmerBar className="h-2.5 w-2/5" />
          </div>
        </div>
      );
    }

    if (variant === "chat") {
      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-800 bg-slate-950 p-4">
          {Array.from({ length: lines }).map((_, idx) => {
            const isRight = idx % 2 === 1;
            return (
              <div key={idx} className={`w-3/5 ${isRight ? "ml-auto" : ""}`}>
                <ShimmerBar
                  className={`h-9 w-full ${
                    isRight ? "rounded-2xl rounded-br-sm" : "rounded-2xl rounded-bl-sm"
                  }`}
                />
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
        <div className="mb-3.5 flex items-center gap-3">
          <ShimmerBar className="size-10 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <ShimmerBar className="h-3 w-1/2" />
            <ShimmerBar className="h-2.5 w-1/3" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {Array.from({ length: lines }).map((_, idx) => (
            <ShimmerBar key={idx} className={`h-2.5 ${idx === lines - 1 ? "w-2/3" : "w-full"}`} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div data-a2ui-motion role="status" aria-label="Loading" className="flex flex-col gap-3">
      <MotionStyles />
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx}>{renderVariant()}</div>
      ))}
    </div>
  );
}
