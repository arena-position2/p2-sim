"use client";

import { AtomCard, bool, clamp, color, num, text, type AtomProps } from "../shared";
import { MotionControls, motionFontFamily, useMotionClock, useMotionProgress } from "./_m2-motion";

const WEIGHT_MAP: Record<string, number> = {
  regular: 400,
  bold: 700,
  black: 900,
};

const ALIGN_MAP: Record<string, "left" | "center" | "right"> = {
  start: "left",
  left: "left",
  middle: "center",
  center: "center",
  end: "right",
  right: "right",
};

function formatCounter(value: number, decimals: number, prefix: string, suffix: string): string {
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
  return `${prefix}${formatted}${suffix}`;
}

export default function MotionCounter({ props }: AtomProps<"motion_counter">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 2000, autoplay: false });
  const p = clock ? clock.progress : local.progress;

  const decimals = clamp(Math.round(num(props.decimals, 0)), 0, 3);
  const to = num(props.to, 100);
  const from = num(props.from, 0);
  const prefix = text(props.prefix).slice(0, 4);
  const suffix = text(props.suffix).slice(0, 8);
  const size = clamp(Math.round(num(props.size, 64)), 14, 160);
  const labelSize = clamp(Math.round(num(props.label_size, Math.max(11, Math.floor(size / 5)))), 10, 40);
  const weight = WEIGHT_MAP[text(props.weight, "black").toLowerCase()] ?? 900;
  const fontFamily = motionFontFamily(text(props.font, "display"));
  const ink = color(props.color, "var(--aurora-text)");
  const textAlign = ALIGN_MAP[text(props.align, "start").toLowerCase()] ?? "left";
  const label = text(props.label).slice(0, 40);
  const roll = bool(props.roll, false);

  const finalTxt = formatCounter(to, decimals, prefix, suffix);
  const currentValue = from + (to - from) * clamp(p, 0, 1);
  const currentTxt = formatCounter(currentValue, decimals, prefix, suffix);

  const chars = finalTxt.split("");
  const digitCount = chars.filter((ch) => ch >= "0" && ch <= "9").length;
  let digitIdx = 0;

  const display = (
    <div data-a2ui-motion className="w-full min-w-0" style={{ textAlign }}>
      <div
        className="leading-none tracking-[-0.02em] tabular-nums"
        style={{
          fontFamily,
          fontSize: `clamp(24px, 7vw, ${size}px)`,
          fontWeight: weight,
          color: ink,
          height: roll ? "1em" : undefined,
          overflow: roll ? "hidden" : undefined,
        }}
      >
        {roll ? (
          <>
            <span className="sr-only">{finalTxt}</span>
            <span aria-hidden>
              {chars.map((ch, idx) => {
                if (ch >= "0" && ch <= "9") {
                  const di = digitIdx;
                  digitIdx += 1;
                  const u = clamp(p * (digitCount + 1) - di, 0, 1);
                  const digitVal = Number(ch);
                  return (
                    <span
                      key={idx}
                      className="inline-block h-[1em] overflow-hidden align-bottom"
                    >
                      <span
                        className="block"
                        style={{ transform: `translateY(${(-u * digitVal).toFixed(4)}em)` }}
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                          <span key={d} className="block h-[1em]">
                            {d}
                          </span>
                        ))}
                      </span>
                    </span>
                  );
                }
                return (
                  <span key={idx} className="inline-block h-[1em] whitespace-pre align-bottom">
                    {ch}
                  </span>
                );
              })}
            </span>
          </>
        ) : (
          currentTxt
        )}
      </div>
      {label ? (
        <div
          className="mt-2 font-semibold uppercase tracking-[0.12em] text-[var(--aurora-text3)]"
          style={{ fontSize: `${labelSize}px` }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );

  if (clock?.controlled) {
    return display;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      {display}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label={label ? `${label} counter progress` : "Counter animation progress"}
      />
    </AtomCard>
  );
}
