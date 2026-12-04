"use client";

import { AtomCard, bool, clamp, color, num, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

function parsePoint(raw: unknown, vw: number, vh: number, fx: number, fy: number): [number, number] {
  if (Array.isArray(raw) && raw.length >= 2) {
    const x = clamp(num(raw[0], vw * fx), 0, vw);
    const y = clamp(num(raw[1], vh * fy), 0, vh);
    return [x, y];
  }
  return [vw * fx, vh * fy];
}

export default function MotionLeader({ props }: AtomProps<"motion_leader">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 1800, autoplay: false });
  const p = clock ? clock.progress : local.progress;

  const vw = clamp(Math.round(num(props.w, 400)), 50, 2000);
  const vh = clamp(Math.round(num(props.h, 300)), 50, 2000);
  const a = parsePoint(props.from, vw, vh, 0.12, 0.7);
  const z = parsePoint(props.to, vw, vh, 0.88, 0.3);
  const wd = clamp(Math.round(num(props.width, 4)), 1, 24);
  const col = color(props.color, "var(--aurora-accent)");
  const lc = color(props.label_color, "var(--aurora-text)");
  const fs = clamp(Math.round(num(props.size, 22)), 8, 80);
  const label = text(props.label).slice(0, 40);
  const at = text(props.label_at, "end").toLowerCase() === "start" ? "start" : "end";
  const curve = clamp(Math.round(num(props.curve, 0)), -100, 100);
  const arrow = bool(props.arrow, true);
  const dot = bool(props.dot, true);

  const dx = z[0] - a[0];
  const dy = z[1] - a[1];
  const ln = Math.hypot(dx, dy) || 1;
  const cx = (a[0] + z[0]) / 2 - (dy * curve) / 100;
  const cy = (a[1] + z[1]) / 2 + (dx * curve) / 100;
  const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${z[0].toFixed(1)} ${z[1].toFixed(1)}`;

  let tx = z[0] - cx;
  let ty = z[1] - cy;
  let tl = Math.hypot(tx, ty);
  let sx = cx - a[0];
  let sy = cy - a[1];
  let sl = Math.hypot(sx, sy);

  if (tl < 0.001) {
    tx = dx;
    ty = dy;
    tl = ln;
  }
  if (sl < 0.001) {
    sx = dx;
    sy = dy;
    sl = ln;
  }
  tx /= tl;
  ty /= tl;
  sx /= sl;
  sy /= sl;

  const hl = wd * 3 + 6;
  const hw = wd * 1.6 + 3;
  const bx = z[0] - tx * hl;
  const by = z[1] - ty * hl;
  const nx = -ty;
  const ny = tx;
  const r0 = wd * 1.5 + 2;

  const headPath = `M${z[0].toFixed(1)} ${z[1].toFixed(1)} L${(bx + nx * hw).toFixed(1)} ${(by + ny * hw).toFixed(1)} L${(bx - nx * hw).toFixed(1)} ${(by - ny * hw).toFixed(1)} Z`;
  const lx = at === "end" ? z[0] + tx * (hl + 10) : a[0] - sx * (r0 + 10);
  const ly = at === "end" ? z[1] + ty * (hl + 10) : a[1] - sy * (r0 + 10);
  const anchor = at === "end" ? (tx >= 0 ? "start" : "end") : sx > 0 ? "end" : "start";

  const drawProgress = clamp(p / 0.7, 0, 1);
  const dotScale = clamp(p * 14, 0, 1);
  const arrowOpacity = clamp((p - 0.66) * 12, 0, 1);
  const labelOpacity = clamp((p - 0.55) * 5, 0, 1);

  const svg = (
    <svg
      data-a2ui-motion
      viewBox={`0 0 ${vw} ${vh}`}
      role="img"
      aria-label={label || "Leader line"}
      className="block h-auto w-full overflow-visible"
    >
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={col}
        strokeWidth={wd}
        strokeLinecap="round"
        strokeDasharray={1}
        strokeDashoffset={1 - drawProgress}
      />
      {dot ? (
        <circle
          cx={a[0]}
          cy={a[1]}
          r={r0 * dotScale}
          fill={col}
        />
      ) : null}
      {arrow ? <path d={headPath} fill={col} opacity={arrowOpacity} /> : null}
      {label ? (
        <text
          x={lx}
          y={ly}
          textAnchor={anchor}
          dominantBaseline="central"
          fontSize={fs}
          fontWeight={700}
          fill={lc}
          opacity={labelOpacity}
        >
          {label}
        </text>
      ) : null}
    </svg>
  );

  if (clock?.controlled) {
    return svg;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl bg-[var(--aurora-inset)] p-4">{svg}</div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="Leader callout animation progress"
      />
    </AtomCard>
  );
}
