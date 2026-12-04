"use client";

import { useState } from "react";
import { AtomCard, clamp, color, EmptyNote, isRec, optNum, text, type AtomProps } from "../shared";
import { niceTicks, scale } from "../shared/chart";

const W = 1000;
const H = 620;
const INSET = 65;
const LMAX = 120;
const COS_25 = 0.9063077870366499;
const SIN_25 = 0.42261826174069944;
const MAX_ARROWS = 200;

interface ParsedArrow {
  label: string;
  x: number;
  y: number;
  u: number;
  v: number;
  mag: number;
}

function finiteInBounds(value: unknown): number | undefined {
  if (typeof value === "boolean") return undefined;
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : Number.NaN;
  if (!Number.isFinite(n) || Math.abs(n) > 1e12) return undefined;
  return n;
}

function shortLabel(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? trimmed.slice(0, maxLen) : fallback;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value).slice(0, maxLen);
  }
  return fallback;
}

function niceAxis(values: number[]): { domain: [number, number]; ticks: number[] } {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) {
    const pad = Math.abs(min) > 0 ? Math.abs(min) * 0.2 : 1;
    const ticks = niceTicks(min - pad, max + pad, 5);
    const d0 = ticks.length ? Math.min(min - pad, ticks[0]) : min - pad;
    const d1 = ticks.length ? Math.max(max + pad, ticks[ticks.length - 1]) : max + pad;
    return { domain: [d0, d1], ticks: ticks.length ? ticks : [min] };
  }
  const rawTicks = niceTicks(min, max, 5);
  if (rawTicks.length >= 2) {
    const step = rawTicks[1] - rawTicks[0];
    const d0 = Math.floor(min / step) * step;
    const d1 = Math.ceil(max / step) * step;
    const ticks = niceTicks(d0, d1, 5);
    return { domain: [Number(d0.toFixed(10)), Number(d1.toFixed(10))], ticks: ticks.length ? ticks : rawTicks };
  }
  return { domain: [min, max], ticks: rawTicks.length ? rawTicks : [min, max] };
}

function fmtNum(v: number): string {
  if (Math.abs(v) < 1e-12) return "0";
  const rounded = Number(v.toFixed(3));
  return String(rounded);
}

export default function Quiver({ props }: AtomProps<"quiver">) {
  const [hovered, setHovered] = useState<number | null>(null);

  const title = shortLabel(props.title, 80, "");
  const xLabel = shortLabel(props.x_label, 40, "x");
  const yLabel = shortLabel(props.y_label, 40, "y");
  const unit = shortLabel(props.unit, 12, "");
  const unitSuffix = unit ? ` ${unit}` : "";
  const accent = color(props.accent);

  const rawList = Array.isArray(props.arrows) ? props.arrows : [];
  const used: ParsedArrow[] = [];
  let leftOut = 0;

  for (let k = 0; k < Math.min(rawList.length, MAX_ARROWS); k += 1) {
    const item = rawList[k];
    if (!isRec(item)) {
      leftOut += 1;
      continue;
    }
    const x = finiteInBounds(item.x);
    const y = finiteInBounds(item.y);
    const u = finiteInBounds(item.u);
    const v = finiteInBounds(item.v);
    if (x === undefined || y === undefined || u === undefined || v === undefined) {
      leftOut += 1;
      continue;
    }
    used.push({
      label: shortLabel(item.label, 30, `Arrow ${k + 1}`),
      x,
      y,
      u,
      v,
      mag: Math.hypot(u, v),
    });
  }

  const beyond = Math.max(0, rawList.length - MAX_ARROWS);
  const versionNum = optNum(props.version);
  const versionNote =
    versionNum !== undefined && Number.isInteger(versionNum) && versionNum > 1
      ? `Payload targets quiver v${versionNum}; rendered as v1.`
      : "";

  const notes: string[] = [];
  if (leftOut > 0) {
    notes.push(`${leftOut} ${leftOut === 1 ? "arrow was" : "arrows were"} not usable and ${leftOut === 1 ? "was" : "were"} left out.`);
  }
  if (beyond > 0) {
    notes.push(`${beyond} ${beyond === 1 ? "arrow" : "arrows"} beyond the first ${MAX_ARROWS} ${beyond === 1 ? "was" : "were"} not drawn.`);
  }
  if (versionNote) notes.push(versionNote);

  if (!used.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>A quiver plot needs at least one arrow with x, y, u and v numbers.</EmptyNote>
        {notes.length ? (
          <p className="mt-2 text-[12px] text-[var(--aurora-text3)]">{notes.join(" ")}</p>
        ) : null}
      </AtomCard>
    );
  }

  const xAxis = niceAxis(used.map((a) => a.x));
  const yAxis = niceAxis(used.map((a) => a.y));
  const scRaw = finiteInBounds(props.arrow_scale);
  const arrowScale = scRaw !== undefined ? clamp(scRaw, 0.1, 1) : 1;
  const maxMag = Math.max(...used.map((a) => a.mag));
  const longest = used.reduce((best, cur) => (cur.mag > best.mag ? cur : best), used[0]);

  const px = (val: number) => scale(val, xAxis.domain[0], xAxis.domain[1], INSET, W - INSET);
  const py = (val: number) => scale(val, yAxis.domain[0], yAxis.domain[1], H - INSET, INSET);

  const ariaLabel = `Quiver plot of ${used.length} ${used.length === 1 ? "arrow" : "arrows"}, ${xLabel} ${fmtNum(xAxis.domain[0])} to ${fmtNum(xAxis.domain[1])}, ${yLabel} ${fmtNum(yAxis.domain[0])} to ${fmtNum(yAxis.domain[1])}. ${
    maxMag > 0
      ? `Longest arrow: ${longest.label} at (${fmtNum(longest.x)}, ${fmtNum(longest.y)}), across ${fmtNum(longest.u)}${unitSuffix}, up ${fmtNum(longest.v)}${unitSuffix}, length ${fmtNum(longest.mag)}${unitSuffix}.`
      : "Every arrow has length 0."
  }`;

  const activeArrow = hovered !== null ? used[hovered] : null;

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        activeArrow ? (
          <span className="font-mono text-[12px] text-[var(--aurora-text2)]">
            {activeArrow.label}: ({fmtNum(activeArrow.x)}, {fmtNum(activeArrow.y)}) → ({fmtNum(activeArrow.u)}
            {unitSuffix}, {fmtNum(activeArrow.v)}
            {unitSuffix}), |v| = {fmtNum(activeArrow.mag)}
            {unitSuffix}
          </span>
        ) : text(props.subtitle) || undefined
      }
      bodyClassName="flex flex-col gap-2"
    >
      <div className="text-[11px] font-medium text-[var(--aurora-text3)]">{yLabel} (up)</div>

      <div role="img" aria-label={ariaLabel} className="w-full min-w-0">
        <svg viewBox={`-56 -8 ${W + 72} ${H + 56}`} className="block h-auto w-full overflow-visible">
          <rect
            x={0}
            y={0}
            width={W}
            height={H}
            rx={10}
            fill="var(--aurora-inset)"
            stroke="var(--aurora-line2)"
            strokeWidth={1.5}
          />

          {xAxis.ticks.map((t, idx) => {
            const x = px(t);
            return (
              <g key={`xt-${idx}`}>
                <line
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={H}
                  stroke="var(--aurora-line)"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={x}
                  y={H + 22}
                  textAnchor="middle"
                  fontSize={13}
                  fill="var(--aurora-text3)"
                >
                  {fmtNum(t)}
                </text>
              </g>
            );
          })}

          {yAxis.ticks.map((t, idx) => {
            const y = py(t);
            return (
              <g key={`yt-${idx}`}>
                <line
                  x1={0}
                  y1={y}
                  x2={W}
                  y2={y}
                  stroke="var(--aurora-line)"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={-10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={13}
                  fill="var(--aurora-text3)"
                >
                  {fmtNum(t)}
                </text>
              </g>
            );
          })}

          {used.map((arrow, idx) => {
            const cx = px(arrow.x);
            const cy = py(arrow.y);
            const isActive = hovered === idx;
            const dimmed = hovered !== null && !isActive;

            if (arrow.mag <= 0 || maxMag <= 0) {
              return (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r={isActive ? 7 : 5}
                  fill={accent}
                  opacity={dimmed ? 0.35 : 1}
                  className="cursor-pointer transition-opacity"
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <title>{`${arrow.label}: (${fmtNum(arrow.x)}, ${fmtNum(arrow.y)}), length 0${unitSuffix}`}</title>
                </circle>
              );
            }

            const ln = (LMAX * arrowScale * arrow.mag) / maxMag;
            const dx = arrow.u / arrow.mag;
            const dy = -arrow.v / arrow.mag;
            const x0 = cx - 0.5 * ln * dx;
            const y0 = cy - 0.5 * ln * dy;
            const x1 = cx + 0.5 * ln * dx;
            const y1 = cy + 0.5 * ln * dy;
            const hl = Math.min(0.35 * ln, 28);
            const b1x = x1 - hl * (dx * COS_25 - dy * SIN_25);
            const b1y = y1 - hl * (dx * SIN_25 + dy * COS_25);
            const b2x = x1 - hl * (dx * COS_25 + dy * SIN_25);
            const b2y = y1 - hl * (-dx * SIN_25 + dy * COS_25);
            const d = `M${x0.toFixed(2)} ${y0.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}M${b1x.toFixed(2)} ${b1y.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}L${b2x.toFixed(2)} ${b2y.toFixed(2)}`;

            return (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke={accent}
                strokeWidth={isActive ? 4.5 : 3}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={dimmed ? 0.3 : 1}
                className="cursor-pointer transition-opacity"
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
              >
                <title>{`${arrow.label}: (${fmtNum(arrow.x)}, ${fmtNum(arrow.y)}), across ${fmtNum(arrow.u)}${unitSuffix}, up ${fmtNum(arrow.v)}${unitSuffix}, length ${fmtNum(arrow.mag)}${unitSuffix}`}</title>
              </path>
            );
          })}
        </svg>
      </div>

      <div className="text-center text-[11px] font-medium text-[var(--aurora-text3)]">{xLabel} (across)</div>

      <p className="text-[12px] leading-relaxed text-[var(--aurora-text3)]">
        Each arrow is centred on its point and points along (u, v); lengths scale proportionally to vector magnitude
        {unit ? ` (${unit})` : ""}.
      </p>

      {notes.length ? <p className="text-[12px] text-[var(--aurora-warn-text)]">{notes.join(" ")}</p> : null}

      <table className="sr-only">
        <thead>
          <tr>
            <th>Arrow</th>
            <th>{xLabel}</th>
            <th>{yLabel}</th>
            <th>Across</th>
            <th>Up</th>
            <th>Length</th>
          </tr>
        </thead>
        <tbody>
          {used.map((a, idx) => (
            <tr key={idx}>
              <td>{a.label}</td>
              <td>{fmtNum(a.x)}</td>
              <td>{fmtNum(a.y)}</td>
              <td>{`${fmtNum(a.u)}${unitSuffix}`}</td>
              <td>{`${fmtNum(a.v)}${unitSuffix}`}</td>
              <td>{`${fmtNum(a.mag)}${unitSuffix}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  );
}
