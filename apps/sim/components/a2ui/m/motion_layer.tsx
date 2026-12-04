"use client";

import { AtomBlocks } from "../shared/blocks";
import { clamp, isRec, list, num, optNum, text, type AtomProps } from "../shared";
import { useMotionClock } from "./_m2-motion";

const ORIGIN_MAP: Record<string, string> = {
  c: "50% 50%",
  center: "50% 50%",
  tl: "0% 0%",
  tr: "100% 0%",
  bl: "0% 100%",
  br: "100% 100%",
  t: "50% 0%",
  b: "50% 100%",
  l: "0% 50%",
  r: "100% 50%",
};

export default function MotionLayer({ props, children }: AtomProps<"motion_layer">) {
  const clock = useMotionClock();
  const blocks = list(props.blocks).slice(0, 24);

  if (!blocks.length && !children) return null;

  const hasPlaced = blocks.some((blk) => isRec(blk) && isRec(blk.place));

  return (
    <div
      data-a2ui-motion
      className={
        clock?.controlled
          ? "absolute inset-0 size-full"
          : hasPlaced
            ? "relative min-h-[240px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]"
            : "relative flex min-w-0 flex-col gap-3"
      }
    >
      {blocks.map((blk, index) => {
        if (isRec(blk) && isRec(blk.place)) {
          const pl = blk.place;
          const x = clamp(num(pl.x, 0), -100, 200);
          const y = clamp(num(pl.y, 0), -100, 200);
          const w = optNum(pl.w);
          const h = optNum(pl.h);
          const z = clamp(Math.round(num(pl.z, 1)), 0, 99);
          const originKey = text(pl.origin, "c").toLowerCase();
          const transformOrigin = ORIGIN_MAP[originKey] ?? ORIGIN_MAP.c;

          return (
            <div
              key={index}
              className="absolute"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: w !== undefined ? `${clamp(w, 0, 300)}%` : undefined,
                height: h !== undefined ? `${clamp(h, 0, 300)}%` : undefined,
                zIndex: z,
                transformOrigin,
              }}
            >
              <AtomBlocks blocks={[blk]} />
            </div>
          );
        }

        return (
          <div key={index} className="min-w-0">
            <AtomBlocks blocks={[blk]} />
          </div>
        );
      })}
      {children}
    </div>
  );
}
