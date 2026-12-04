"use client";

import { AtomCard, clamp, color, EmptyNote, isRec, list, num, rec, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const PATH_ALLOW = /^[MmLlHhVvCcSsQqTtAaZz0-9.,+\-\s]+$/;

interface SafeStroke {
  d: string;
  color: string;
  width: number;
  fill: string;
  fillOpacity: number;
}

export default function MotionSketch({ props }: AtomProps<"motion_sketch">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 2400, autoplay: false });
  const p = clamp(clock ? clock.progress : local.progress, 0, 1);

  const strokes: SafeStroke[] = [];
  for (const item of list(props.strokes)) {
    if (strokes.length >= 24) break;
    if (!isRec(item)) continue;
    const rawD = text(item.d).trim();
    if (!rawD || rawD.length > 700 || !PATH_ALLOW.test(rawD)) continue;
    strokes.push({
      d: rawD,
      color: color(item.color, "var(--aurora-text)"),
      width: clamp(Math.round(num(item.width, 6)), 1, 24),
      fill: item.fill ? color(item.fill, "") : "",
      fillOpacity: clamp(num(item.fill_opacity, 0.2), 0, 1),
    });
  }

  const vw = clamp(Math.round(num(props.w, 400)), 50, 2000);
  const vh = clamp(Math.round(num(props.h, 400)), 50, 2000);
  const label = (text(props.label) || "Sketch").slice(0, 60);

  const trimObj = isRec(props.trim) ? rec(props.trim) : null;
  const trimStart = trimObj ? clamp(num(trimObj.start, 0), 0, 1) : 0;
  const trimEnd = trimObj ? clamp(num(trimObj.end, 1), 0, 1) : 1;
  const trimOffset = trimObj ? clamp(num(trimObj.offset, 0), -1, 1) : 0;
  const useTrim = trimObj !== null && (trimStart !== 0 || trimEnd !== 1 || trimOffset !== 0);
  const trimSpan = Math.max(0, trimEnd - trimStart);

  const n = strokes.length;

  const svg = (
    <svg
      data-a2ui-motion
      viewBox={`0 0 ${vw} ${vh}`}
      className="block w-full overflow-visible"
      role="img"
      aria-label={label}
    >
      {strokes.map((st, idx) => {
        const u = n > 0 ? clamp(p * n - idx, 0, 1) : 0;
        const drawnLen = useTrim ? trimSpan * u : u;
        return (
          <g key={idx}>
            {st.fill ? (
              <path
                d={st.d}
                style={{
                  fill: st.fill,
                  stroke: "none",
                  opacity: u * st.fillOpacity,
                }}
              />
            ) : null}
            {!useTrim ? (
              <path
                d={st.d}
                pathLength={1}
                style={{
                  fill: "none",
                  stroke: st.color,
                  strokeWidth: st.width,
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  strokeDasharray: 1,
                  strokeDashoffset: 1 - u,
                }}
              />
            ) : trimSpan > 0 ? (
              <path
                d={st.d}
                pathLength={1}
                style={{
                  fill: "none",
                  stroke: st.color,
                  strokeWidth: st.width,
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  opacity: clamp(drawnLen * 1000, 0, 1),
                  strokeDasharray: `${drawnLen.toFixed(4)} 1`,
                  strokeDashoffset: -((trimStart + trimOffset + 2) % 1),
                }}
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );

  if (clock?.controlled) {
    return svg;
  }

  if (!strokes.length) {
    return (
      <AtomCard title={label !== "Sketch" ? label : undefined}>
        <EmptyNote>No sketch strokes provided.</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard title={label !== "Sketch" ? label : undefined} bodyClassName="flex flex-col gap-3">
      <div className="mx-auto w-full max-w-[320px] rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4">
        {svg}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label={`${label} progress`}
      />
    </AtomCard>
  );
}
