"use client";

import { useMemo, useState } from "react";
import {
  AtomCard,
  EmptyNote,
  isRec,
  list,
  num,
  seriesColor,
  text,
  type AtomProps,
} from "../shared";
import { compact } from "../shared/chart";

interface PackInputItem {
  name: string;
  value: number;
  path: string[];
}

interface TreeNode {
  name: string;
  chain: string[];
  value: number;
  topColorIndex: number;
  children: TreeNode[];
  x: number;
  y: number;
  r: number;
}

interface PlacedCircle {
  name: string;
  fullPath: string;
  value: number;
  depth: number;
  isGroup: boolean;
  colorIndex: number;
  x: number;
  y: number;
  r: number;
}

interface Circle {
  x: number;
  y: number;
  r: number;
}

const MAX_ITEMS = 60;
const CANVAS = 520;

function dist2(a: Circle, b: Circle): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function enclose2(a: Circle, b: Circle): Circle {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  if (d + a.r <= b.r) return { ...b };
  if (d + b.r <= a.r) return { ...a };
  const r = (d + a.r + b.r) / 2;
  const ratio = d > 0 ? (r - a.r) / d : 0;
  return { x: a.x + dx * ratio, y: a.y + dy * ratio, r };
}

function enclosingCircle(circles: Circle[]): Circle {
  if (!circles.length) return { x: 0, y: 0, r: 0 };
  if (circles.length === 1) return { ...circles[0] };

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const c of circles) {
    if (c.x - c.r < minX) minX = c.x - c.r;
    if (c.x + c.r > maxX) maxX = c.x + c.r;
    if (c.y - c.r < minY) minY = c.y - c.r;
    if (c.y + c.r > maxY) maxY = c.y + c.r;
  }
  let cx = (minX + maxX) / 2;
  let cy = (minY + maxY) / 2;
  let r = 0;
  for (const c of circles) {
    const d = Math.hypot(c.x - cx, c.y - cy) + c.r;
    if (d > r) r = d;
  }

  // Refine center with a few iterations toward farthest circle
  for (let iter = 0; iter < 8; iter += 1) {
    let farthest = circles[0];
    let maxD = -1;
    for (const c of circles) {
      const d = Math.hypot(c.x - cx, c.y - cy) + c.r;
      if (d > maxD) {
        maxD = d;
        farthest = c;
      }
    }
    const dx = farthest.x - cx;
    const dy = farthest.y - cy;
    const len = Math.hypot(dx, dy);
    if (len > 1e-6) {
      const step = (maxD - r) * 0.25;
      cx += (dx / len) * step;
      cy += (dy / len) * step;
    }
    let nextR = 0;
    for (const c of circles) {
      const d = Math.hypot(c.x - cx, c.y - cy) + c.r;
      if (d > nextR) nextR = d;
    }
    r = nextR;
  }

  if (circles.length === 2) {
    const exact = enclose2(circles[0], circles[1]);
    if (exact.r < r) return exact;
  }
  return { x: cx, y: cy, r };
}

function placeTangent(a: Circle, b: Circle, c: Circle): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1e-9) {
    c.x = a.x + a.r + c.r;
    c.y = a.y;
    return;
  }
  const a2 = (a.r + c.r) ** 2;
  const b2 = (b.r + c.r) ** 2;
  const x = (d2 + a2 - b2) / (2 * d2);
  const y = Math.sqrt(Math.max(0, a2 / d2 - x * x));
  c.x = a.x + x * dx - y * dy;
  c.y = a.y + x * dy + y * dx;
}

function packSiblings(nodes: TreeNode[], pad: number): number {
  const n = nodes.length;
  if (!n) return 0;
  nodes.sort((a, b) => b.r - a.r);

  const placed: Circle[] = [];
  for (let i = 0; i < n; i += 1) {
    const r = nodes[i].r + pad;
    if (i === 0) {
      placed.push({ x: 0, y: 0, r });
    } else if (i === 1) {
      placed.push({ x: placed[0].r + r, y: 0, r });
    } else {
      let best: Circle | null = null;
      let bestDist = Infinity;
      const cand: Circle = { x: 0, y: 0, r };

      for (let a = 0; a < placed.length; a += 1) {
        for (let b = a + 1; b < placed.length; b += 1) {
          for (const [first, second] of [
            [placed[a], placed[b]],
            [placed[b], placed[a]],
          ]) {
            placeTangent(first, second, cand);
            let overlaps = false;
            for (let k = 0; k < placed.length; k += 1) {
              if (k === a || k === b) continue;
              const minD = placed[k].r + cand.r - 1e-3;
              if (dist2(placed[k], cand) < minD * minD) {
                overlaps = true;
                break;
              }
            }
            if (!overlaps) {
              const d = cand.x * cand.x + cand.y * cand.y;
              if (d < bestDist) {
                bestDist = d;
                best = { x: cand.x, y: cand.y, r };
              }
            }
          }
        }
      }

      if (!best) {
        const last = placed[placed.length - 1];
        best = { x: last.x + last.r + r, y: last.y, r };
      }
      placed.push(best);
    }
  }

  const bound = enclosingCircle(placed);
  for (let i = 0; i < n; i += 1) {
    nodes[i].x = placed[i].x - bound.x;
    nodes[i].y = placed[i].y - bound.y;
  }
  return bound.r;
}

function packTree(node: TreeNode): number {
  if (!node.children.length) {
    node.r = Math.sqrt(Math.max(1e-6, node.value));
    return node.r;
  }
  for (const child of node.children) {
    packTree(child);
  }
  const avgR =
    node.children.reduce((acc, c) => acc + c.r, 0) / Math.max(1, node.children.length);
  const pad = avgR * 0.08;
  node.r = packSiblings(node.children, pad) + pad * 2.5;
  return node.r;
}

function flattenTree(
  node: TreeNode,
  cx: number,
  cy: number,
  scaleFactor: number,
  depth: number,
  out: PlacedCircle[],
): void {
  const x = cx + node.x * scaleFactor;
  const y = cy + node.y * scaleFactor;
  const r = node.r * scaleFactor;

  if (depth > 0 && r > 0.5) {
    out.push({
      name: node.name,
      fullPath: node.chain.join(" / "),
      value: node.value,
      depth,
      isGroup: node.children.length > 0,
      colorIndex: node.topColorIndex,
      x,
      y,
      r,
    });
  }

  for (const child of node.children) {
    flattenTree(child, x, y, scaleFactor, depth + 1, out);
  }
}

export default function CirclePack({ props }: AtomProps<"circle_pack">) {
  const title = text(props.title).slice(0, 80);
  const unit = text(props.unit).slice(0, 12);
  const [hovered, setHovered] = useState<PlacedCircle | null>(null);

  const packed = useMemo(() => {
    const raw = Array.isArray(props.items) ? props.items : list(props.items);
    const notes: string[] = [];
    const items: PackInputItem[] = [];
    let dropped = 0;

    for (let i = 0; i < Math.min(raw.length, MAX_ITEMS); i += 1) {
      const entry = raw[i];
      if (!isRec(entry)) {
        dropped += 1;
        continue;
      }
      const val = num(entry.value, Number.NaN);
      if (!Number.isFinite(val) || val <= 0) {
        dropped += 1;
        continue;
      }
      const name = (text(entry.name ?? entry.label ?? entry.title) || `Item ${i + 1}`).slice(0, 24);
      const rawPath = Array.isArray(entry.path) ? entry.path : [];
      const path = rawPath
        .slice(0, 3)
        .map((seg) => text(seg).trim().slice(0, 20))
        .filter(Boolean);
      items.push({ name, value: val, path });
    }

    if (dropped > 0) {
      notes.push(`${dropped} item${dropped === 1 ? "" : "s"} without a positive value were omitted.`);
    }
    if (raw.length > MAX_ITEMS) {
      notes.push(`Showing the first ${MAX_ITEMS} of ${raw.length} items.`);
    }

    if (items.length < 2) {
      return { error: "A circle pack needs at least 2 items with a value above 0.", circles: [] as PlacedCircle[], total: 0, notes };
    }

    const root: TreeNode = { name: "root", chain: [], value: 0, topColorIndex: 0, children: [], x: 0, y: 0, r: 0 };
    const topNames: string[] = [];

    for (const item of items) {
      let cur = root;
      cur.value += item.value;
      const topKey = item.path[0] ?? item.name;
      let topIdx = topNames.indexOf(topKey);
      if (topIdx === -1) {
        topIdx = topNames.length;
        topNames.push(topKey);
      }

      for (let d = 0; d < item.path.length; d += 1) {
        const seg = item.path[d];
        let child = cur.children.find((c) => c.name === seg && c.children.length > 0);
        if (!child) {
          child = {
            name: seg,
            chain: item.path.slice(0, d + 1),
            value: 0,
            topColorIndex: topIdx,
            children: [],
            x: 0,
            y: 0,
            r: 0,
          };
          cur.children.push(child);
        }
        child.value += item.value;
        cur = child;
      }

      cur.children.push({
        name: item.name,
        chain: [...item.path, item.name],
        value: item.value,
        topColorIndex: topIdx,
        children: [],
        x: 0,
        y: 0,
        r: 0,
      });
    }

    packTree(root);
    const scaleFactor = root.r > 0 ? (CANVAS / 2 - 12) / root.r : 1;
    const circles: PlacedCircle[] = [];
    flattenTree(root, CANVAS / 2, CANVAS / 2, scaleFactor, 0, circles);

    return { error: "", circles, total: root.value, notes, topNames };
  }, [props.items]);

  const fmt = (v: number) => `${compact(v)}${unit ? ` ${unit}` : ""}`;

  if (packed.error || !packed.circles.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>{packed.error || "No items to pack"}</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        hovered
          ? `${hovered.fullPath}: ${fmt(hovered.value)} (${((hovered.value / packed.total) * 100).toFixed(1)}%)`
          : `Total ${fmt(packed.total)} · area proportional to value`
      }
      bodyClassName="flex flex-col items-center gap-3"
    >
      <div className="w-full max-w-[460px]">
        <svg
          viewBox={`0 0 ${CANVAS} ${CANVAS}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Circle packing of ${packed.circles.filter((c) => !c.isGroup).length} items, total ${fmt(packed.total)}`}
        >
          {packed.circles.map((circle, idx) => {
            const base = seriesColor(circle.colorIndex);
            const isHovered = hovered === circle;
            const tip = `${circle.fullPath}: ${fmt(circle.value)} (${((circle.value / packed.total) * 100).toFixed(1)}%)`;

            if (circle.isGroup) {
              return (
                <g
                  key={idx}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(circle)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <circle
                    cx={circle.x}
                    cy={circle.y}
                    r={circle.r}
                    fill={`color-mix(in srgb, ${base} 8%, transparent)`}
                    stroke={base}
                    strokeWidth={isHovered ? 2.2 : 1.3}
                    strokeOpacity={0.7}
                  >
                    <title>{tip}</title>
                  </circle>
                  {circle.r > 42 ? (
                    <text
                      x={circle.x}
                      y={circle.y - circle.r + 14}
                      textAnchor="middle"
                      className="pointer-events-none fill-[var(--aurora-text)] text-[10.5px] font-bold"
                    >
                      {circle.name.length > 16 ? `${circle.name.slice(0, 15)}…` : circle.name}
                    </text>
                  ) : null}
                </g>
              );
            }

            const showLabel = circle.r >= 22;
            const showValue = circle.r >= 34;
            const maxChars = Math.max(4, Math.floor((circle.r * 1.6) / 6.5));
            const shortName =
              circle.name.length > maxChars ? `${circle.name.slice(0, maxChars - 1)}…` : circle.name;

            return (
              <g
                key={idx}
                className="cursor-pointer transition-opacity duration-150"
                onMouseEnter={() => setHovered(circle)}
                onMouseLeave={() => setHovered(null)}
              >
                <circle
                  cx={circle.x}
                  cy={circle.y}
                  r={circle.r}
                  fill={base}
                  fillOpacity={isHovered ? 0.95 : 0.78}
                  stroke="var(--aurora-panel)"
                  strokeWidth={isHovered ? 2 : 1}
                >
                  <title>{tip}</title>
                </circle>
                {showLabel ? (
                  <text
                    x={circle.x}
                    y={showValue ? circle.y - 4 : circle.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="pointer-events-none fill-white text-[11px] font-semibold"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.45)" }}
                  >
                    {shortName}
                  </text>
                ) : null}
                {showValue ? (
                  <text
                    x={circle.x}
                    y={circle.y + 10}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="pointer-events-none fill-white/90 text-[9.5px] font-medium"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.45)" }}
                  >
                    {fmt(circle.value)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      {packed.topNames && packed.topNames.length > 1 ? (
        <div className="flex w-full flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] text-[var(--aurora-text2)]">
          {packed.topNames.slice(0, 10).map((name, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: seriesColor(idx) }}
              />
              <span>{name}</span>
            </span>
          ))}
        </div>
      ) : null}

      {packed.notes.length ? (
        <p className="text-[11px] text-[var(--aurora-text3)]">{packed.notes.join(" ")}</p>
      ) : null}
    </AtomCard>
  );
}
