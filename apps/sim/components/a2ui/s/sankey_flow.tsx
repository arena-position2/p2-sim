"use client";

import { useId, useMemo, useState } from "react";
import {
  AtomCard,
  bool,
  color,
  EmptyNote,
  isRec,
  list,
  seriesColor,
  text,
  type AtomProps,
} from "../shared";

const SK_W = 640;
const SK_H = 340;
const SK_COL_W = 220;
const SK_NODE_W = 16;
const SK_PAD = 16;
const SK_ITER = 6;
const SK_MAXCOL = 15;

interface SkNode {
  id: string;
  label: string;
  layer: number;
  color: string;
  index: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  value: number;
  sourceLinks: SkLink[];
  targetLinks: SkLink[];
}

interface SkLink {
  source: SkNode;
  target: SkNode;
  value: number;
  color: string;
  index: number;
  width: number;
  y0: number;
  y1: number;
}

interface SkDropped {
  source: string;
  target: string;
  value: number;
}

interface SkModel {
  nodes: SkNode[];
  links: SkLink[];
  dropped: SkDropped[];
  ncols: number;
  w: number;
  h: number;
  padL: number;
  padR: number;
}

function skVal(v: unknown): number {
  if (v === undefined || v === null) return 1;
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const t = v.trim();
    if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) {
      const n = Number(t);
      return Number.isFinite(n) ? n : 0;
    }
  }
  return 0;
}

function skStr(v: unknown): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return "";
}

function skRound(x: number): number {
  if (!Number.isFinite(x)) return 0;
  return Math.max(-9e15, Math.min(9e15, Math.floor(x * 100 + 0.5)));
}

function skNum(x: number): string {
  const r = skRound(x);
  const a = Math.abs(r);
  const w = Math.floor(a / 100);
  const f = a % 100;
  let s = String(w);
  if (f) {
    s += `.${f < 10 ? `0${f}` : String(f)}`;
    if (f % 10 === 0) s = s.slice(0, -1);
  }
  return (r < 0 ? "-" : "") + s;
}

function skFmt(x: number): string {
  const r = skRound(x);
  const a = Math.abs(r);
  const w = Math.floor(a / 100);
  const f = a % 100;
  let s = String(w).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (f) {
    s += `.${f < 10 ? `0${f}` : String(f)}`;
    if (f % 10 === 0) s = s.slice(0, -1);
  }
  return (r < 0 ? "-" : "") + s;
}

function skShort(s: string): string {
  return s.length > 22 ? `${s.slice(0, 21)}…` : s;
}

function skColor(n: SkNode): string {
  return n.color ? color(n.color, seriesColor(n.layer)) : seriesColor(n.layer);
}

function skLayout(
  nodes: SkNode[],
  links: SkLink[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dx: number,
  dy: number,
  iterations: number,
): void {
  nodes.forEach((n, i) => {
    n.index = i;
    n.sourceLinks = [];
    n.targetLinks = [];
  });
  links.forEach((l, i) => {
    l.index = i;
    l.source.sourceLinks.push(l);
    l.target.targetLinks.push(l);
  });

  const sum = <T,>(arr: T[], fn: (d: T) => number): number => {
    let s = 0;
    for (const d of arr) {
      const v = fn(d);
      if (Number.isFinite(v)) s += v;
    }
    return s;
  };
  const valOf = (d: { value: number }) => d.value;
  const ascBreadth = (a: SkNode, b: SkNode) => a.y0 - b.y0;
  const ascSource = (a: SkLink, b: SkLink) => ascBreadth(a.source, b.source) || a.index - b.index;
  const ascTarget = (a: SkLink, b: SkLink) => ascBreadth(a.target, b.target) || a.index - b.index;

  for (const n of nodes) {
    n.value = Math.max(sum(n.sourceLinks, valOf), sum(n.targetLinks, valOf));
  }

  let nl = 1;
  for (const n of nodes) {
    if (n.layer + 1 > nl) nl = n.layer + 1;
  }
  const kx = nl > 1 ? (x1 - x0 - dx) / (nl - 1) : 0;
  const byLayer: SkNode[][] = [];
  for (const n of nodes) {
    if (!byLayer[n.layer]) byLayer[n.layer] = [];
    byLayer[n.layer].push(n);
    n.x0 = x0 + n.layer * kx;
    n.x1 = n.x0 + dx;
  }
  const columns = byLayer.filter((c) => c && c.length > 0);
  let maxLen = 0;
  for (const c of columns) {
    if (c.length > maxLen) maxLen = c.length;
  }
  const py = Math.min(dy, maxLen > 1 ? (y1 - y0) / (maxLen - 1) : Number.POSITIVE_INFINITY);

  const reorderLinks = (ns: SkNode[]) => {
    for (const n of ns) {
      n.sourceLinks.sort(ascTarget);
      n.targetLinks.sort(ascSource);
    }
  };
  const reorderNodeLinks = (n: SkNode) => {
    for (const l of n.targetLinks) l.source.sourceLinks.sort(ascTarget);
    for (const l of n.sourceLinks) l.target.targetLinks.sort(ascSource);
  };

  let ky = Number.POSITIVE_INFINITY;
  for (const c of columns) {
    const colSum = sum(c, valOf);
    if (colSum > 0) {
      const k = (y1 - y0 - (c.length - 1) * py) / colSum;
      if (k < ky) ky = k;
    }
  }
  if (!Number.isFinite(ky) || ky < 0) ky = 1;

  for (const ns of columns) {
    let y = y0;
    for (const n of ns) {
      n.y0 = y;
      n.y1 = y + n.value * ky;
      y = n.y1 + py;
      for (const l of n.sourceLinks) l.width = l.value * ky;
    }
    const gap = (y1 - y + py) / (ns.length + 1);
    ns.forEach((n, i) => {
      n.y0 += gap * (i + 1);
      n.y1 += gap * (i + 1);
    });
    reorderLinks(ns);
  }

  const targetTop = (source: SkNode, target: SkNode): number => {
    let y = source.y0 - ((source.sourceLinks.length - 1) * py) / 2;
    for (const l of source.sourceLinks) {
      if (l.target === target) break;
      y += l.width + py;
    }
    for (const l of target.targetLinks) {
      if (l.source === source) break;
      y -= l.width;
    }
    return y;
  };

  const sourceTop = (source: SkNode, target: SkNode): number => {
    let y = target.y0 - ((target.targetLinks.length - 1) * py) / 2;
    for (const l of target.targetLinks) {
      if (l.source === source) break;
      y += l.width + py;
    }
    for (const l of source.sourceLinks) {
      if (l.target === target) break;
      y -= l.width;
    }
    return y;
  };

  const collideDown = (ns: SkNode[], startY: number, startIdx: number, alpha: number) => {
    let y = startY;
    for (let i = startIdx; i < ns.length; i += 1) {
      const n = ns[i];
      const d = (y - n.y0) * alpha;
      if (d > 1e-6) {
        n.y0 += d;
        n.y1 += d;
      }
      y = n.y1 + py;
    }
  };

  const collideUp = (ns: SkNode[], startY: number, startIdx: number, alpha: number) => {
    let y = startY;
    for (let i = startIdx; i >= 0; i -= 1) {
      const n = ns[i];
      const d = (n.y1 - y) * alpha;
      if (d > 1e-6) {
        n.y0 -= d;
        n.y1 -= d;
      }
      y = n.y0 - py;
    }
  };

  const resolveCollisions = (ns: SkNode[], alpha: number) => {
    const i = ns.length >> 1;
    const subject = ns[i];
    if (!subject) return;
    collideUp(ns, subject.y0 - py, i - 1, alpha);
    collideDown(ns, subject.y1 + py, i + 1, alpha);
    collideUp(ns, y1, ns.length - 1, alpha);
    collideDown(ns, y0, 0, alpha);
  };

  const leftToRight = (alpha: number, beta: number) => {
    for (let i = 1; i < columns.length; i += 1) {
      const column = columns[i];
      for (const target of column) {
        let y = 0;
        let w = 0;
        for (const l of target.targetLinks) {
          const v = l.value * (target.layer - l.source.layer);
          y += targetTop(l.source, target) * v;
          w += v;
        }
        if (!(w > 0)) continue;
        const d = (y / w - target.y0) * alpha;
        target.y0 += d;
        target.y1 += d;
        reorderNodeLinks(target);
      }
      column.sort(ascBreadth);
      resolveCollisions(column, beta);
    }
  };

  const rightToLeft = (alpha: number, beta: number) => {
    for (let i = columns.length - 2; i >= 0; i -= 1) {
      const column = columns[i];
      for (const source of column) {
        let y = 0;
        let w = 0;
        for (const l of source.sourceLinks) {
          const v = l.value * (l.target.layer - source.layer);
          y += sourceTop(source, l.target) * v;
          w += v;
        }
        if (!(w > 0)) continue;
        const d = (y / w - source.y0) * alpha;
        source.y0 += d;
        source.y1 += d;
        reorderNodeLinks(source);
      }
      column.sort(ascBreadth);
      resolveCollisions(column, beta);
    }
  };

  let alpha = 1;
  for (let it = 0; it < iterations; it += 1) {
    const beta = Math.max(1 - alpha, (it + 1) / iterations);
    rightToLeft(alpha, beta);
    leftToRight(alpha, beta);
    alpha *= 0.99;
  }

  for (const n of nodes) {
    let a = n.y0;
    let b = a;
    for (const l of n.sourceLinks) {
      l.y0 = a + l.width / 2;
      a += l.width;
    }
    for (const l of n.targetLinks) {
      l.y1 = b + l.width / 2;
      b += l.width;
    }
  }
}

function buildSankeyModel(rawNodes: unknown, rawLinks: unknown): SkModel {
  const nList = list(rawNodes).filter(isRec);
  const lList = list(rawLinks).filter(isRec);
  const ids: string[] = [];
  const at = new Map<string, number>();
  const decl = new Map<string, Record<string, unknown>>();

  for (const n of nList) {
    const id = skStr(n.id);
    if (!id) continue;
    if (!at.has(id)) {
      at.set(id, ids.length);
      ids.push(id);
    }
    decl.set(id, n);
  }

  const flows: Array<{ s: number; t: number; value: number; color: string }> = [];
  for (const l of lList) {
    const s = skStr(l.source);
    const t = skStr(l.target);
    const v = skVal(l.value);
    if (!s || !t || !(v > 0)) continue;
    for (const id of [s, t]) {
      if (!at.has(id)) {
        at.set(id, ids.length);
        ids.push(id);
      }
    }
    const sIdx = at.get(s);
    const tIdx = at.get(t);
    if (sIdx === undefined || tIdx === undefined) continue;
    flows.push({
      s: sIdx,
      t: tIdx,
      value: v,
      color: typeof l.color === "string" && l.color ? l.color : "",
    });
  }

  const N = ids.length;
  const labelOf = (i: number): string => {
    const d = decl.get(ids[i]);
    if (d) {
      const lb = skStr(d.label);
      return lb !== "" ? lb : ids[i];
    }
    return ids[i].charAt(0).toUpperCase() + ids[i].slice(1).toLowerCase();
  };

  const dropped: SkDropped[] = [];
  const gone: boolean[] = Array.from({ length: flows.length }, () => false);

  const adj: number[][] = Array.from({ length: N }, () => []);
  for (const f of flows) adj[f.s].push(f.t);
  flows.forEach((f, k) => {
    const seen = new Set<number>();
    const stack = [f.t];
    let hit = false;
    while (stack.length && !hit) {
      const u = stack.pop();
      if (u === undefined) break;
      if (u === f.s) {
        hit = true;
        break;
      }
      if (seen.has(u)) continue;
      seen.add(u);
      for (const w of adj[u]) {
        if (!seen.has(w)) stack.push(w);
      }
    }
    if (hit) gone[k] = true;
  });

  const hint: number[] = [];
  for (let i = 0; i < N; i += 1) {
    const dn = decl.get(ids[i]);
    const c = dn?.column;
    hint.push(typeof c === "number" && Number.isFinite(c) ? Math.min(SK_MAXCOL, Math.max(0, Math.floor(c))) : -1);
  }

  let layer: number[] = [];
  let used: boolean[] = [];
  let ncols = 2;

  for (;;) {
    const live = flows.filter((_, k) => !gone[k]);
    used = Array.from({ length: N }, () => false);
    for (const f of live) {
      used[f.s] = true;
      used[f.t] = true;
    }
    const depth = Array.from({ length: N }, () => 0);
    const nOut = Array.from({ length: N }, () => 0);
    let cur: number[] = [];
    for (let i = 0; i < N; i += 1) {
      if (used[i]) cur.push(i);
    }
    for (const f of live) nOut[f.s] += 1;
    let x = 0;
    while (cur.length && x <= N + 1) {
      const nxt: number[] = [];
      const inN = new Set<number>();
      for (const u of cur) {
        depth[u] = x;
        for (const f of live) {
          if (f.s === u && !inN.has(f.t)) {
            inN.add(f.t);
            nxt.push(f.t);
          }
        }
      }
      x += 1;
      cur = nxt;
    }
    let md = 0;
    let mh = 0;
    for (let i = 0; i < N; i += 1) {
      if (used[i]) {
        if (depth[i] > md) md = depth[i];
        if (hint[i] > mh) mh = hint[i];
      }
    }
    ncols = Math.max(md + 1, mh + 1, 2);
    layer = [];
    for (let i = 0; i < N; i += 1) {
      layer.push(!used[i] ? -1 : hint[i] >= 0 ? Math.min(hint[i], ncols - 1) : nOut[i] ? depth[i] : ncols - 1);
    }
    let bad = false;
    flows.forEach((f, k) => {
      if (!gone[k] && layer[f.t] <= layer[f.s]) {
        gone[k] = true;
        bad = true;
      }
    });
    if (!bad) break;
  }

  let top = 0;
  for (let i = 0; i < N; i += 1) {
    if (layer[i] > top) top = layer[i];
  }
  ncols = Math.max(2, top + 1);

  flows.forEach((f, k) => {
    if (gone[k]) dropped.push({ source: labelOf(f.s), target: labelOf(f.t), value: f.value });
  });

  const nodes: SkNode[] = [];
  const map = new Map<number, number>();
  for (let i = 0; i < N; i += 1) {
    if (used[i]) {
      const d2 = decl.get(ids[i]);
      map.set(i, nodes.length);
      nodes.push({
        id: ids[i],
        label: labelOf(i),
        layer: layer[i],
        color: d2 && typeof d2.color === "string" && d2.color ? d2.color : "",
        index: 0,
        x0: 0,
        x1: 0,
        y0: 0,
        y1: 0,
        value: 0,
        sourceLinks: [],
        targetLinks: [],
      });
    }
  }

  const links: SkLink[] = [];
  flows.forEach((f, k) => {
    if (!gone[k]) {
      const sIdx = map.get(f.s);
      const tIdx = map.get(f.t);
      if (sIdx !== undefined && tIdx !== undefined) {
        links.push({
          source: nodes[sIdx],
          target: nodes[tIdx],
          value: f.value,
          color: f.color,
          index: 0,
          width: 0,
          y0: 0,
          y1: 0,
        });
      }
    }
  });

  const w = SK_W + SK_COL_W * (ncols - 2);
  const h = SK_H;
  const room = (l: number): number => {
    let m = 0;
    for (const n of nodes) {
      if (n.layer === l) {
        const c = Math.min(skShort(n.label).length, 22);
        if (c > m) m = c;
      }
    }
    return Math.min(190, Math.max(60, Math.ceil(m * 6.7) + 16));
  };
  const padL = room(0);
  const padR = room(ncols - 1);

  if (links.length) {
    skLayout(nodes, links, padL, 36, w - padR, h - 30, SK_NODE_W, SK_PAD, SK_ITER);
  }

  return { nodes, links, dropped, ncols, w, h, padL, padR };
}

export default function SankeyFlow({ props }: AtomProps<"sankey_flow">) {
  const title = text(props.title);
  const keyed = bool(props.keyed, false);
  const uid = useId().replace(/:/g, "");
  const [hoveredLink, setHoveredLink] = useState<number | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const model = useMemo(() => buildSankeyModel(props.nodes, props.links), [props.nodes, props.links]);

  if (!model.links.length && !model.dropped.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No flow data to display.</EmptyNote>
      </AtomCard>
    );
  }

  const activeLink = hoveredLink !== null ? model.links[hoveredLink] : null;
  const activeNode = hoveredNode !== null ? model.nodes.find((n) => n.id === hoveredNode) : null;

  const pairCounts = new Map<string, number>();
  const linkKeys = model.links.map((l) => {
    const base = `${l.source.id}>${l.target.id}`;
    const count = (pairCounts.get(base) ?? 0) + 1;
    pairCounts.set(base, count);
    return count > 1 ? `${base}#${count}` : base;
  });

  const subtitle = activeLink
    ? `${activeLink.source.label} → ${activeLink.target.label}: ${skFmt(activeLink.value)}`
    : activeNode
      ? `${activeNode.label}: ${skFmt(activeNode.value)}`
      : `${model.nodes.length} nodes · ${model.links.length} flows`;

  return (
    <AtomCard title={title || undefined} subtitle={model.links.length ? subtitle : undefined}>
      {model.links.length > 0 ? (
        <div className="w-full max-w-full overflow-x-auto">
          <svg
            role="img"
            aria-label={title || "Sankey flow chart"}
            viewBox={`0 0 ${model.w} ${model.h}`}
            className="block h-auto w-full min-w-[300px] overflow-visible"
          >
            <defs>
              {model.links.map((l, i) => {
                if (l.color) return null;
                return (
                  <linearGradient
                    key={`lg-${i}`}
                    id={`${uid}-lg-${i}`}
                    gradientUnits="userSpaceOnUse"
                    x1={skNum(l.source.x1)}
                    y1="0"
                    x2={skNum(l.target.x0)}
                    y2="0"
                  >
                    <stop offset="0%" stopColor={skColor(l.source)} />
                    <stop offset="100%" stopColor={skColor(l.target)} />
                  </linearGradient>
                );
              })}
              {model.nodes.map((n, i) => {
                const c = skColor(n);
                return (
                  <linearGradient key={`ng-${i}`} id={`${uid}-ng-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c} />
                    <stop offset="100%" stopColor={c} stopOpacity="0.65" />
                  </linearGradient>
                );
              })}
            </defs>

            <g>
              {model.links.map((l, i) => {
                const a = l.source.x1;
                const c = l.target.x0;
                const mx = (a + c) / 2;
                const d = `M${skNum(a)},${skNum(l.y0)}C${skNum(mx)},${skNum(l.y0)},${skNum(mx)},${skNum(l.y1)},${skNum(c)},${skNum(l.y1)}`;
                const stroke = l.color ? color(l.color, skColor(l.source)) : `url(#${uid}-lg-${i})`;
                const dimmed =
                  (hoveredLink !== null && hoveredLink !== i) ||
                  (hoveredNode !== null && l.source.id !== hoveredNode && l.target.id !== hoveredNode);
                const highlighted =
                  hoveredLink === i ||
                  (hoveredNode !== null && (l.source.id === hoveredNode || l.target.id === hoveredNode));
                return (
                  <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={Math.max(1, l.width)}
                    strokeOpacity={dimmed ? 0.12 : highlighted ? 0.72 : 0.38}
                    className="cursor-pointer transition-opacity duration-150"
                    data-cb={keyed ? "link" : undefined}
                    data-key={keyed ? linkKeys[i] : undefined}
                    onMouseEnter={() => setHoveredLink(i)}
                    onMouseLeave={() => setHoveredLink(null)}
                  >
                    <title>{`${l.source.label} → ${l.target.label}: ${skFmt(l.value)}`}</title>
                  </path>
                );
              })}
            </g>

            <g>
              {model.nodes.map((n, i) => {
                const h = Math.max(1, n.y1 - n.y0);
                const mid = n.y0 + h / 2;
                const first = n.layer === 0;
                const last = n.layer === model.ncols - 1;
                const left = first && !last;
                const ax = left ? n.x0 - 8 : n.x1 + 8;
                const anchor = left ? "end" : "start";
                const dimmed = hoveredNode !== null && hoveredNode !== n.id;

                return (
                  <g
                    key={n.id}
                    className="cursor-pointer transition-opacity duration-150"
                    opacity={dimmed ? 0.45 : 1}
                    onMouseEnter={() => setHoveredNode(n.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <rect
                      x={n.x0}
                      y={n.y0}
                      width={Math.max(1, n.x1 - n.x0)}
                      height={h}
                      rx={3}
                      ry={3}
                      fill={`url(#${uid}-ng-${i})`}
                      data-cb={keyed ? "node" : undefined}
                      data-key={keyed ? n.id : undefined}
                    >
                      <title>{`${n.label}: ${skFmt(n.value)}`}</title>
                    </rect>
                    <text
                      x={ax}
                      y={mid + 2}
                      textAnchor={anchor}
                      className="pointer-events-none fill-[var(--aurora-text)] font-mono text-[11px] font-bold"
                      data-cb={keyed ? "label" : undefined}
                      data-key={keyed ? n.id : undefined}
                    >
                      {skShort(n.label)}
                    </text>
                    <text
                      x={ax}
                      y={mid + 14}
                      textAnchor={anchor}
                      className="pointer-events-none fill-[var(--aurora-text3)] font-mono text-[9.5px]"
                    >
                      {skFmt(n.value)}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          <table className="sr-only">
            <thead>
              <tr>
                <th scope="col">Source</th>
                <th scope="col">Target</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {model.links.map((l, i) => (
                <tr key={i}>
                  <th scope="row">{l.source.label}</th>
                  <td>{l.target.label}</td>
                  <td>{skFmt(l.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {model.dropped.length > 0 ? (
        <div
          role="note"
          className="mt-3 rounded-xl border border-[var(--aurora-bad-text)]/30 bg-[var(--aurora-bad-bg)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--aurora-bad-text)]"
        >
          <strong>
            {model.dropped.length} flow{model.dropped.length === 1 ? "" : "s"} not shown.
          </strong>{" "}
          Flows that close a cycle or run backwards between columns are listed here:
          <ul className="mt-1.5 list-disc pl-5">
            {model.dropped.map((d, i) => (
              <li key={i}>
                {d.source} → {d.target}: {skFmt(d.value)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </AtomCard>
  );
}
