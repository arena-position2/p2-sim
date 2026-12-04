"use client";

import { AtomCard, bool, clamp, isRec, length, MotionStyles, num, text, type AtomProps } from "../shared";

const SHIMMER_STYLE = {
  backgroundImage:
    "linear-gradient(90deg, var(--aurora-track) 0%, var(--aurora-glass2) 50%, var(--aurora-track) 100%)",
  backgroundSize: "200% 100%",
  animation: "a2ui-shimmer 1.6s ease-in-out infinite",
};

export default function LoadingSkeleton({ props }: AtomProps<"loading_skeleton">) {
  const lines = clamp(Math.round(num(props.lines, 3)), 1, 12);
  const hasImage = bool(props.has_image, false);
  const customShapes = Array.isArray(props.shape) ? props.shape.filter(isRec) : null;
  const shapeKind = typeof props.shape === "string" ? props.shape.trim().toLowerCase() : "card";

  const lineWidths = (count: number) =>
    Array.from({ length: count }, (_, i) => {
      if (i === 0) return "100%";
      if (i === count - 1) return "62%";
      return i % 2 === 1 ? "88%" : "94%";
    });

  return (
    <AtomCard>
      <MotionStyles />
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading content"
        data-a2ui-motion
        className="flex flex-col gap-3"
      >
        {hasImage ? (
          <div className="h-36 w-full rounded-xl" style={SHIMMER_STYLE} />
        ) : null}

        {customShapes && customShapes.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {customShapes.slice(0, 12).map((item, idx) => {
              const kind = text(item.type, "rect").toLowerCase();
              const w = length(item.width, "100%");
              const h = length(item.height, kind === "circle" ? "40px" : "16px");
              return (
                <div
                  key={idx}
                  className={kind === "circle" ? "rounded-full" : "rounded-md"}
                  style={{ ...SHIMMER_STYLE, width: w, height: h, maxWidth: "100%" }}
                />
              );
            })}
          </div>
        ) : shapeKind === "list" ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: lines }, (_, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="size-9 shrink-0 rounded-full" style={SHIMMER_STYLE} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="h-3.5 w-2/3 rounded-md" style={SHIMMER_STYLE} />
                  <div className="h-2.5 w-1/2 rounded-md" style={SHIMMER_STYLE} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {lineWidths(lines).map((w, idx) => (
              <div key={idx} className="h-3.5 rounded-md" style={{ ...SHIMMER_STYLE, width: w }} />
            ))}
          </div>
        )}
        <span className="sr-only">Loading…</span>
      </div>
    </AtomCard>
  );
}
