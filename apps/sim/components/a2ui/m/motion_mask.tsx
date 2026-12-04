"use client";

import type { CSSProperties } from "react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { AtomCard, clamp, EmptyNote, list, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const BLOB_RADII = [84, 91, 82, 92, 85, 90, 81, 89, 86, 91, 83, 92, 80, 88, 84, 91, 82, 90, 86, 92];
const VALID_SHAPES = new Set([
  "blob",
  "circle",
  "diagonal",
  "rounded",
  "bars",
  "diamond",
  "halftone",
  "conic",
  "slats",
  "path",
]);

/** Minimal, safe SVG path vertex sampler (M/L/H/V/C/S/Q/T/Z only) returning normalized 0..100 points. */
function sampleSafePath(d: string): Array<[number, number]> | null {
  if (!d || d.length > 4000) return null;
  if (!/^[MmLlHhVvCcSsQqTtZz0-9.,+\-\s]+$/.test(d)) return null;
  const tokens = d.match(/[MmLlHhVvCcSsQqTtZz]|-?\d*\.?\d+/g);
  if (!tokens) return null;

  const pts: Array<[number, number]> = [];
  let i = 0;
  let cmd = "";
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let started = false;

  const nextNum = (): number | null => {
    if (i >= tokens.length) return null;
    const v = Number(tokens[i]);
    if (!Number.isFinite(v) || Math.abs(v) > 1_000_000) return null;
    i += 1;
    return v;
  };

  while (i < tokens.length && pts.length < 240) {
    const tok = tokens[i];
    if (/^[A-Za-z]$/.test(tok)) {
      cmd = tok;
      i += 1;
      if (cmd === "Z" || cmd === "z") {
        cx = sx;
        cy = sy;
        break;
      }
      if ((cmd === "M" || cmd === "m") && started) break;
      continue;
    }
    if (!cmd) return null;
    const rel = cmd === cmd.toLowerCase();
    const u = cmd.toUpperCase();

    if (u === "M" || u === "L" || u === "T") {
      const x = nextNum();
      const y = nextNum();
      if (x === null || y === null) return null;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      if (u === "M" && !started) {
        sx = cx;
        sy = cy;
        started = true;
        cmd = rel ? "l" : "L";
      }
      pts.push([cx, cy]);
    } else if (u === "H") {
      const x = nextNum();
      if (x === null) return null;
      cx = rel ? cx + x : x;
      pts.push([cx, cy]);
    } else if (u === "V") {
      const y = nextNum();
      if (y === null) return null;
      cy = rel ? cy + y : y;
      pts.push([cx, cy]);
    } else if (u === "Q" || u === "S") {
      const x1 = nextNum();
      const y1 = nextNum();
      const x = nextNum();
      const y = nextNum();
      if (x1 === null || y1 === null || x === null || y === null) return null;
      const ax = rel ? cx + x1 : x1;
      const ay = rel ? cy + y1 : y1;
      const bx = rel ? cx + x : x;
      const by = rel ? cy + y : y;
      for (let s = 1; s <= 4; s += 1) {
        const t = s / 4;
        const o = 1 - t;
        pts.push([o * o * cx + 2 * o * t * ax + t * t * bx, o * o * cy + 2 * o * t * ay + t * t * by]);
      }
      cx = bx;
      cy = by;
    } else if (u === "C") {
      const x1 = nextNum();
      const y1 = nextNum();
      const x2 = nextNum();
      const y2 = nextNum();
      const x = nextNum();
      const y = nextNum();
      if (x1 === null || y1 === null || x2 === null || y2 === null || x === null || y === null) return null;
      const ax = rel ? cx + x1 : x1;
      const ay = rel ? cy + y1 : y1;
      const bx = rel ? cx + x2 : x2;
      const by = rel ? cy + y2 : y2;
      const ex = rel ? cx + x : x;
      const ey = rel ? cy + y : y;
      for (let s = 1; s <= 5; s += 1) {
        const t = s / 5;
        const o = 1 - t;
        pts.push([
          o * o * o * cx + 3 * o * o * t * ax + 3 * o * t * t * bx + t * t * t * ex,
          o * o * o * cy + 3 * o * o * t * ay + 3 * o * t * t * by + t * t * t * ey,
        ]);
      }
      cx = ex;
      cy = ey;
    } else {
      return null;
    }
  }

  if (pts.length < 3) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const w = maxX - minX;
  const h = maxY - minY;
  if (w < 1e-3 || h < 1e-3) return null;
  return pts.slice(0, 48).map(([x, y]) => [((x - minX) / w) * 100, ((y - minY) / h) * 100]);
}

function buildMaskStyle(shape: string, m: number, customPts: Array<[number, number]> | null): CSSProperties {
  if (shape === "path" && customPts) {
    const poly = customPts
      .map(([x, y]) => `${(50 + (x - 50) * m).toFixed(2)}% ${(50 + (y - 50) * m).toFixed(2)}%`)
      .join(", ");
    return { clipPath: `polygon(${poly})`, WebkitClipPath: `polygon(${poly})` };
  }

  if (shape === "blob" || shape === "circle") {
    const poly = BLOB_RADII.map((r, i) => {
      const rr = shape === "circle" ? 90 : r;
      const ang = (i * 18 * Math.PI) / 180;
      const x = 50 + rr * m * Math.cos(ang);
      const y = 50 + rr * m * Math.sin(ang);
      return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
    }).join(", ");
    return { clipPath: `polygon(${poly})`, WebkitClipPath: `polygon(${poly})` };
  }

  if (shape === "diagonal") {
    const a = (m * 140).toFixed(2);
    const b = (m * 140 - 40).toFixed(2);
    const clip = `polygon(0 0, ${a}% 0, ${b}% 100%, 0 100%)`;
    return { clipPath: clip, WebkitClipPath: clip };
  }

  if (shape === "rounded") {
    const inset = ((1 - m) * 50).toFixed(2);
    const rad = ((1 - m) * 80).toFixed(1);
    const clip = `inset(${inset}% round ${rad}px)`;
    return { clipPath: clip, WebkitClipPath: clip };
  }

  if (shape === "diamond") {
    const d = (m * 100).toFixed(2);
    const clip = `polygon(50% ${(50 - Number(d)).toFixed(2)}%, ${(50 + Number(d)).toFixed(2)}% 50%, 50% ${(50 + Number(d)).toFixed(2)}%, ${(50 - Number(d)).toFixed(2)}% 50%)`;
    return { clipPath: clip, WebkitClipPath: clip };
  }

  if (shape === "conic") {
    const mask = `conic-gradient(#000 ${(m * 360).toFixed(1)}deg, transparent 0)`;
    return { maskImage: mask, WebkitMaskImage: mask };
  }

  if (shape === "slats") {
    const h = (m * 24).toFixed(2);
    const mask = `repeating-linear-gradient(180deg, #000 0, #000 ${h}px, transparent ${h}px, transparent 24px)`;
    return { maskImage: mask, WebkitMaskImage: mask };
  }

  if (shape === "halftone") {
    const a = (m * 104 - 4).toFixed(2);
    const b = (m * 104).toFixed(2);
    const mask = `radial-gradient(circle, #000 ${a}%, transparent ${b}%)`;
    return {
      maskImage: mask,
      WebkitMaskImage: mask,
      maskSize: "14px 14px",
      WebkitMaskSize: "14px 14px",
      maskRepeat: "repeat",
      WebkitMaskRepeat: "repeat",
    };
  }

  const w = (m * 10).toFixed(2);
  const mask = `repeating-linear-gradient(90deg, #000 0, #000 ${w}%, transparent ${w}%, transparent 10%)`;
  return { maskImage: mask, WebkitMaskImage: mask };
}

export default function MotionMask({ props, children }: AtomProps<"motion_mask">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 1800, autoplay: false });
  const m = clamp(clock ? clock.progress : local.progress, 0, 1);

  const rawShape = text(props.shape, "blob").toLowerCase();
  const requestedShape = VALID_SHAPES.has(rawShape) ? rawShape : "blob";
  const customPts = requestedShape === "path" ? sampleSafePath(text(props.d)) : null;
  const effectiveShape = requestedShape === "path" && !customPts ? "blob" : requestedShape;

  const blocks = list(props.blocks).slice(0, 6);
  const hasContent = hasBlocks(blocks) || blocks.length > 0 || Boolean(children);

  const maskStyle = buildMaskStyle(effectiveShape, m, customPts);

  const masked = (
    <div data-a2ui-motion className="relative w-full min-w-0" style={maskStyle}>
      <div className="flex min-w-0 flex-col gap-3">
        {blocks.length > 0 ? <AtomBlocks blocks={blocks} /> : null}
        {children}
      </div>
    </div>
  );

  if (clock?.controlled) {
    return masked;
  }

  if (!hasContent) {
    return (
      <AtomCard>
        <EmptyNote>No masked content provided.</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3">
        {masked}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="Mask reveal progress"
      />
    </AtomCard>
  );
}
