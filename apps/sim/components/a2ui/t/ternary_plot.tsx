"use client";

import { useState } from "react";
import {
  AtomCard,
  bool,
  EmptyNote,
  isRec,
  optNum,
  seriesColor,
  text,
  type AtomProps,
} from "../shared";

const MAX_POINTS = 200;
const MAX_VAL = 1e12;
const TRI_W = 400;
const TRI_H = Math.round((TRI_W * Math.sqrt(3)) / 2); // 346
const PAD_X = 76;
const PAD_TOP = 38;
const PAD_BOTTOM = 48;
const VB_W = TRI_W + PAD_X * 2;
const VB_H = TRI_H + PAD_TOP + PAD_BOTTOM;
const TICKS = [0.2, 0.4, 0.6, 0.8];

interface NormalizedPoint {
  label: string;
  a: number;
  b: number;
  c: number;
  x: number;
  y: number;
}

function project(fa: number, fb: number, fc: number): [number, number] {
  const nx = Math.min(1, Math.max(0, fc + fa / 2));
  const ny = Math.min(1, Math.max(0, 1 - fa));
  return [PAD_X + nx * TRI_W, PAD_TOP + ny * TRI_H];
}

function fmtPct(share: number): string {
  const val = share * 100;
  return `${Number.isInteger(Math.round(val * 10) / 10) ? Math.round(val) : val.toFixed(1)}%`;
}

export default function TernaryPlot({ props }: AtomProps<"ternary_plot">) {
  const title = text(props.title).slice(0, 80);
  const aLabel = text(props.a_label, "A").slice(0, 20) || "A";
  const bLabel = text(props.b_label, "B").slice(0, 20) || "B";
  const cLabel = text(props.c_label, "C").slice(0, 20) || "C";
  const connect = bool(props.connect, false);
  const version = optNum(props.version);

  const rawPoints = Array.isArray(props.points) ? props.points : [];
  const truncated = Math.max(0, rawPoints.length - MAX_POINTS);

  const used: NormalizedPoint[] = [];
  let leftOut = 0;

  for (let i = 0; i < Math.min(rawPoints.length, MAX_POINTS); i += 1) {
    const entry = rawPoints[i];
    if (!isRec(entry)) {
      leftOut += 1;
      continue;
    }
    const a = optNum(entry.a);
    const b = optNum(entry.b);
    const c = optNum(entry.c);
    if (
      a === undefined ||
      b === undefined ||
      c === undefined ||
      a < 0 ||
      b < 0 ||
      c < 0 ||
      a > MAX_VAL ||
      b > MAX_VAL ||
      c > MAX_VAL
    ) {
      leftOut += 1;
      continue;
    }
    const sum = a + b + c;
    if (!(sum > 0)) {
      leftOut += 1;
      continue;
    }
    const fa = a / sum;
    const fb = b / sum;
    const fc = c / sum;
    const [x, y] = project(fa, fb, fc);
    const label = text(entry.label).slice(0, 30) || `Point ${i + 1}`;
    used.push({ label, a: fa, b: fb, c: fc, x, y });
  }

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!used.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          A ternary plot needs at least one point with three non-negative numbers.
        </EmptyNote>
      </AtomCard>
    );
  }

  const avgA = used.reduce((acc, p) => acc + p.a, 0) / used.length;
  const avgB = used.reduce((acc, p) => acc + p.b, 0) / used.length;
  const avgC = used.reduce((acc, p) => acc + p.c, 0) / used.length;

  const ariaLabel = `Ternary plot of ${used.length} ${used.length === 1 ? "point" : "points"}. ${aLabel}, ${bLabel}, and ${cLabel} shares sum to 100%. Average: ${aLabel} ${fmtPct(avgA)}, ${bLabel} ${fmtPct(avgB)}, ${cLabel} ${fmtPct(avgC)}.`;

  const topVertex = project(1, 0, 0);
  const leftVertex = project(0, 1, 0);
  const rightVertex = project(0, 0, 1);

  const focused = activeIndex !== null ? used[activeIndex] ?? null : null;

  return (
    <AtomCard title={title || undefined} bodyClassName="flex flex-col gap-3">
      <div className="mx-auto w-full max-w-[520px]">
        <svg
          role="img"
          aria-label={ariaLabel}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="block h-auto w-full overflow-visible"
        >
          <polygon
            points={`${topVertex[0]},${topVertex[1]} ${leftVertex[0]},${leftVertex[1]} ${rightVertex[0]},${rightVertex[1]}`}
            fill="var(--aurora-glass2)"
            stroke="var(--aurora-line2)"
            strokeWidth={1.5}
          />

          {TICKS.map((t) => {
            const segments: Array<[[number, number], [number, number]]> = [
              [project(t, 1 - t, 0), project(t, 0, 1 - t)],
              [project(1 - t, t, 0), project(0, t, 1 - t)],
              [project(1 - t, 0, t), project(0, 1 - t, t)],
            ];
            return segments.map(([p1, p2], idx) => (
              <line
                key={`${t}-${idx}`}
                x1={p1[0]}
                y1={p1[1]}
                x2={p2[0]}
                y2={p2[1]}
                stroke="var(--aurora-line)"
                strokeWidth={1}
              />
            ));
          })}

          {TICKS.map((t) => {
            const pctLabel = `${Math.round(t * 100)}%`;
            const [ax, ay] = project(t, 1 - t, 0);
            const [bx, by] = project(0, t, 1 - t);
            const [cx, cy] = project(1 - t, 0, t);
            return (
              <g key={`ticks-${t}`} fill="var(--aurora-text3)" fontSize={11}>
                <text x={ax - 8} y={ay + 4} textAnchor="end">
                  {pctLabel}
                </text>
                <text x={bx} y={by + 16} textAnchor="middle">
                  {pctLabel}
                </text>
                <text x={cx + 8} y={cy + 4} textAnchor="start">
                  {pctLabel}
                </text>
              </g>
            );
          })}

          <g fill="var(--aurora-text)" fontSize={13} fontWeight={700}>
            <text x={topVertex[0]} y={topVertex[1] - 14} textAnchor="middle">
              {aLabel}
            </text>
            <text x={leftVertex[0] - 8} y={leftVertex[1] + 34} textAnchor="start">
              {bLabel}
            </text>
            <text x={rightVertex[0] + 8} y={rightVertex[1] + 34} textAnchor="end">
              {cLabel}
            </text>
          </g>

          {connect && used.length > 1 ? (
            <polyline
              fill="none"
              stroke="var(--aurora-accent)"
              strokeWidth={1.75}
              strokeDasharray="5 4"
              points={used.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
            />
          ) : null}

          {used.map((pt, index) => {
            const isSelected = activeIndex === index;
            const fill = used.length <= 8 ? seriesColor(index) : "var(--aurora-accent)";
            return (
              <g
                key={index}
                tabIndex={0}
                role="button"
                aria-label={`${pt.label}: ${aLabel} ${fmtPct(pt.a)}, ${bLabel} ${fmtPct(pt.b)}, ${cLabel} ${fmtPct(pt.c)}`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
                onClick={() => setActiveIndex(isSelected ? null : index)}
                className="cursor-pointer outline-none"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 7.5 : 5.5}
                  fill={fill}
                  stroke="var(--aurora-card)"
                  strokeWidth={2}
                />
                <title>
                  {`${pt.label}: ${aLabel} ${fmtPct(pt.a)}, ${bLabel} ${fmtPct(pt.b)}, ${cLabel} ${fmtPct(pt.c)}`}
                </title>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex min-h-[28px] flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1.5 text-[12px] text-[var(--aurora-text2)]">
        {focused ? (
          <>
            <span className="font-semibold text-[var(--aurora-text)]">{focused.label}</span>
            <span className="font-mono">
              {aLabel} {fmtPct(focused.a)} · {bLabel} {fmtPct(focused.b)} · {cLabel} {fmtPct(focused.c)}
            </span>
          </>
        ) : (
          <>
            <span className="text-[var(--aurora-text3)]">
              Hover or focus a point to inspect shares
            </span>
            <span className="font-mono text-[var(--aurora-text3)]">
              Avg: {aLabel} {fmtPct(avgA)} · {bLabel} {fmtPct(avgB)} · {cLabel} {fmtPct(avgC)}
            </span>
          </>
        )}
      </div>

      <p className="text-[11.5px] leading-relaxed text-[var(--aurora-text3)]">
        Gridlines every 20%: {aLabel} counts up the left edge, {bLabel} along the bottom edge
        towards the left, and {cLabel} down the right edge towards its corner.
        {leftOut > 0 ? ` ${leftOut} invalid ${leftOut === 1 ? "point" : "points"} omitted.` : ""}
        {truncated > 0 ? ` ${truncated} points beyond the 200-point limit omitted.` : ""}
        {version !== undefined && Math.floor(version) > 1
          ? ` Rendered using version 1 layout (requested version ${Math.floor(version)}).`
          : ""}
      </p>

      <table className="sr-only">
        <thead>
          <tr>
            <th>Point</th>
            <th>{aLabel}</th>
            <th>{bLabel}</th>
            <th>{cLabel}</th>
          </tr>
        </thead>
        <tbody>
          {used.map((pt, index) => (
            <tr key={index}>
              <td>{pt.label}</td>
              <td>{fmtPct(pt.a)}</td>
              <td>{fmtPct(pt.b)}</td>
              <td>{fmtPct(pt.c)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  );
}
