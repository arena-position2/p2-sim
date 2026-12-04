"use client";

import { useState } from "react";
import { AtomCard, EmptyNote, itemsOf, pick, text, type AtomProps } from "../shared";

type FlatNode = {
  id: string;
  label: string;
  depth: number;
  parent: number;
  kids: number[];
  width: number;
};

const MAX_NODES = 30;
const MAX_KIDS = 6;
const MAX_DEPTH = 3;

function measureBoxWidth(label: string, bold: boolean): number {
  const charW = bold ? 9.2 : 8.2;
  const full = Math.ceil(label.length * charW) + 24;
  const longestWord = label.split(/\s+/).reduce((m, w) => Math.max(m, w.length), 0);
  const wordW = Math.ceil(longestWord * charW) + 24;
  return Math.max(76, Math.min(full, Math.max(120, Math.min(152, wordW))));
}

function layoutTidy(
  flat: FlatNode[],
  kids: number[][],
  root: number,
  clusterMode: boolean,
): { xs: number[]; rows: number[] } {
  const n = kids.length;
  const xs = new Array<number>(n).fill(0);
  const rows = new Array<number>(n).fill(0);
  let maxDepth = 0;

  const setDepth = (u: number, d: number) => {
    rows[u] = d;
    if (d > maxDepth) maxDepth = d;
    for (const c of kids[u]) setDepth(c, d + 1);
  };
  setDepth(root, 0);

  let leafCursor = 0;
  const place = (u: number): number => {
    const ch = kids[u];
    const w = u < flat.length ? flat[u].width : 96;
    if (!ch.length) {
      if (clusterMode) rows[u] = maxDepth;
      const cx = leafCursor + w / 2;
      leafCursor += w + 18;
      xs[u] = cx;
      return cx;
    }
    const first = place(ch[0]);
    let last = first;
    for (let i = 1; i < ch.length; i += 1) {
      last = place(ch[i]);
    }
    const mid = (first + last) / 2;
    xs[u] = mid;
    return mid;
  };
  place(root);

  return { xs, rows };
}

function layoutRadial(
  kids: number[][],
  root: number,
): { angles: number[]; radii: number[]; depths: number[] } {
  const n = kids.length;
  const depths = new Array<number>(n).fill(0);
  let maxDepth = 0;
  const walkDepth = (u: number, d: number) => {
    depths[u] = d;
    if (d > maxDepth) maxDepth = d;
    for (const c of kids[u]) walkDepth(c, d + 1);
  };
  walkDepth(root, 0);

  const leaves: number[] = [];
  const collectLeaves = (u: number) => {
    if (!kids[u].length) {
      leaves.push(u);
      return;
    }
    for (const c of kids[u]) collectLeaves(c);
  };
  collectLeaves(root);

  const leafAngle = new Map<number, number>();
  const leafCount = Math.max(leaves.length, 1);
  leaves.forEach((u, idx) => {
    leafAngle.set(u, (idx / leafCount) * Math.PI * 2);
  });

  const angles = new Array<number>(n).fill(0);
  const assignAngle = (u: number): number => {
    const ch = kids[u];
    if (!ch.length) {
      const a = leafAngle.get(u) ?? 0;
      angles[u] = a;
      return a;
    }
    const vals = ch.map((c) => assignAngle(c));
    const avg = (vals[0] + vals[vals.length - 1]) / 2;
    angles[u] = avg;
    return avg;
  };
  assignAngle(root);

  const maxR = maxDepth <= 1 ? 0.25 : maxDepth === 2 ? 0.31 : 0.34;
  const radii = depths.map((d) => (maxDepth > 0 ? (d / maxDepth) * maxR : 0));
  return { angles, radii, depths };
}

export default function OrgChart({ props, emit }: AtomProps<"org_chart">) {
  const title = text(props.title);
  const rawNodes = itemsOf(props, "nodes").slice(0, MAX_NODES);
  const layoutRaw = text(props.layout, "tree").toLowerCase();
  const mode: "tree" | "cluster" | "radial" =
    layoutRaw === "cluster" || layoutRaw === "radial" ? layoutRaw : "tree";
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const parsed = rawNodes.map((n, idx) => ({
    id: text(n.id).slice(0, 24) || `n${idx}`,
    label: pick(n, "label", "name", "title").slice(0, 28) || `Node ${idx + 1}`,
    parentId: text(n.parent_id).slice(0, 24),
  }));

  const flat: FlatNode[] = [];
  const build = (pid: string, depth: number, par: number): number[] => {
    const out: number[] = [];
    if (depth > MAX_DEPTH) return out;
    for (const node of parsed) {
      if (node.parentId === pid && node.id !== pid && out.length < MAX_KIDS) {
        const idx = flat.length;
        const entry: FlatNode = {
          id: node.id,
          label: node.label,
          depth,
          parent: par,
          kids: [],
          width: measureBoxWidth(node.label, depth === 0),
        };
        flat.push(entry);
        out.push(idx);
        entry.kids = build(node.id, depth + 1, idx);
      }
    }
    return out;
  };

  const top = build("", 0, -1);

  if (!flat.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No hierarchy nodes</EmptyNote>
      </AtomCard>
    );
  }

  const total = flat.length;
  const kids = flat.map((f) => f.kids);
  const virt = top.length !== 1;
  let root = top[0];
  if (virt) {
    kids.push(top);
    root = total;
  }

  const ancestorSet = new Set<number>();
  if (selectedIdx !== null) {
    let cur = selectedIdx;
    while (cur >= 0) {
      ancestorSet.add(cur);
      cur = flat[cur]?.parent ?? -1;
    }
  }

  if (mode === "radial") {
    const { angles, radii } = layoutRadial(kids, root);
    const size = 540;
    const cx = size / 2;
    const cy = size / 2;

    const polar = (a: number, r: number): [number, number] => [
      cx + Math.cos(a - Math.PI / 2) * r * size,
      cy + Math.sin(a - Math.PI / 2) * r * size,
    ];

    return (
      <AtomCard title={title || undefined} bodyClassName="overflow-x-auto">
        <div className="mx-auto aspect-square w-full max-w-[540px] min-w-[300px]">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="h-full w-full"
            role="img"
            aria-label={title || "Radial organization chart"}
          >
            {flat.map((node, i) => {
              if (node.parent < 0) return null;
              const p = node.parent;
              const [x0, y0] = polar(angles[p], radii[p]);
              const [x1, y1] = polar(angles[i], radii[i]);
              const rMid = (radii[p] + radii[i]) / 2;
              const [c1x, c1y] = polar(angles[p], rMid);
              const [c2x, c2y] = polar(angles[i], rMid);
              const hi = ancestorSet.has(i) && ancestorSet.has(p);
              return (
                <path
                  key={`e-${i}`}
                  d={`M${x0.toFixed(1)} ${y0.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`}
                  fill="none"
                  stroke={hi ? "var(--aurora-accent)" : "var(--aurora-line2)"}
                  strokeWidth={hi ? 2.5 : 1.5}
                />
              );
            })}

            {flat.map((node, i) => {
              const [nx, ny] = polar(angles[i], radii[i]);
              const isRoot = i === root && !virt;
              const isSelected = selectedIdx === i;
              const deg = (angles[i] * 180) / Math.PI - 90;
              const flip = Math.cos(angles[i] - Math.PI / 2) < 0;
              const rot = isRoot ? 0 : flip ? deg - 180 : deg;
              const dx = isRoot ? 0 : flip ? -10 : 10;
              const anchor = isRoot ? "middle" : flip ? "end" : "start";

              return (
                <g
                  key={`n-${i}`}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedIdx(isSelected ? null : i);
                    emit("select");
                  }}
                >
                  <circle
                    cx={nx}
                    cy={ny}
                    r={isRoot ? 7 : 5}
                    fill={isRoot || isSelected ? "var(--aurora-accent)" : "var(--aurora-card)"}
                    stroke={ancestorSet.has(i) ? "var(--aurora-accent)" : "var(--aurora-text3)"}
                    strokeWidth={2}
                  />
                  <text
                    x={isRoot ? nx : 0}
                    y={isRoot ? ny + 18 : 0}
                    transform={isRoot ? undefined : `translate(${nx.toFixed(1)}, ${ny.toFixed(1)}) rotate(${rot.toFixed(1)})`}
                    dx={dx}
                    dy={isRoot ? 0 : "0.35em"}
                    textAnchor={anchor}
                    className="fill-[var(--aurora-text)] text-[11px]"
                    style={{ fontWeight: isRoot || isSelected ? 700 : 500 }}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </AtomCard>
    );
  }

  const { xs, rows } = layoutTidy(flat, kids, root, mode === "cluster");
  const shift = virt ? 1 : 0;
  const lo = Math.min(...flat.map((f, i) => xs[i] - f.width / 2));
  const hi = Math.max(...flat.map((f, i) => xs[i] + f.width / 2));
  const padX = 16;
  const chartW = Math.max(280, Math.ceil(hi - lo + padX * 2));
  const boxH = 44;
  const gapY = 30;
  const rowStep = boxH + gapY;
  const tiers = Math.max(...rows.slice(0, total)) + 1 - shift;
  const chartH = Math.max(boxH + 16, tiers * rowStep - gapY + 16);

  return (
    <AtomCard title={title || undefined} bodyClassName="overflow-x-auto pb-1">
      <div
        className="relative mx-auto"
        style={{ width: `${chartW}px`, height: `${chartH}px` }}
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {flat.map((node, i) => {
            if (node.parent < 0) return null;
            const p = node.parent;
            const x0 = xs[p] - lo + padX;
            const y0 = (rows[p] - shift) * rowStep + 8 + boxH;
            const x1 = xs[i] - lo + padX;
            const y1 = (rows[i] - shift) * rowStep + 8;
            const midY = y0 + gapY / 2;
            const hiEdge = ancestorSet.has(i) && ancestorSet.has(p);
            return (
              <path
                key={`e-${i}`}
                d={`M${x0.toFixed(1)} ${y0} V${midY} H${x1.toFixed(1)} V${y1}`}
                fill="none"
                stroke={hiEdge ? "var(--aurora-accent)" : "var(--aurora-line2)"}
                strokeWidth={hiEdge ? 2.2 : 1.5}
              />
            );
          })}
        </svg>

        {flat.map((node, i) => {
          const left = xs[i] - lo + padX - node.width / 2;
          const topPx = (rows[i] - shift) * rowStep + 8;
          const isRoot = node.depth === 0;
          const isSelected = selectedIdx === i;
          const inPath = ancestorSet.has(i);

          return (
            <button
              key={`n-${i}`}
              type="button"
              onClick={() => {
                setSelectedIdx(isSelected ? null : i);
                emit("select");
              }}
              className={
                "absolute flex cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-[12px] leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] " +
                (isSelected
                  ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)] font-bold text-[var(--aurora-accent)] shadow-sm"
                  : isRoot
                    ? "border-[var(--aurora-accent)]/40 bg-[var(--aurora-selected)]/70 font-bold text-[var(--aurora-text)]"
                    : inPath
                      ? "border-[var(--aurora-accent)]/50 bg-[var(--aurora-glass2)] font-semibold text-[var(--aurora-text)]"
                      : "border-[var(--aurora-line2)] bg-[var(--aurora-card)] font-medium text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/40")
              }
              style={{
                left: `${left}px`,
                top: `${topPx}px`,
                width: `${node.width}px`,
                height: `${boxH}px`,
              }}
            >
              <span className="line-clamp-2 break-words">{node.label}</span>
            </button>
          );
        })}
      </div>
    </AtomCard>
  );
}
