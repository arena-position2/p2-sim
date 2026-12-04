"use client";

import { useMemo, useState } from "react";
import { compact } from "../shared/chart";
import { AtomCard, clamp, EmptyNote, isRec, list, num, optNum, rec, seriesColor, text, type AtomProps } from "../shared";

const TM_W = 900;
const TM_H = 300;
const TM_HDR = 20;
const TM_PHI = (1 + Math.sqrt(5)) / 2;

type Rect = [number, number, number, number];

type TreemapItem = {
  category: string;
  name: string;
  value: number;
  path: string[];
  chain: string[];
};

type SpecNode = {
  name: string;
  children?: SpecNode[];
  value?: number;
  item?: TreemapItem;
  topColorIndex: number;
};

type LayoutNode = {
  src: SpecNode;
  depth: number;
  value: number;
  kids: LayoutNode[] | null;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};

type RenderTile = {
  key: string;
  name: string;
  group: string;
  value: number;
  share: number;
  color: string;
  rect: Rect;
  isLead: boolean;
};

type RenderGroupBox = {
  key: string;
  label: string;
  value: number;
  color: string;
  rect: Rect;
  isPill: boolean;
};

function tmDiv(a: number, b: number): number {
  return b ? a / b : Number.POSITIVE_INFINITY;
}

function squarify(vals: number[], x0: number, y0: number, x1: number, y1: number, parentValue?: number): Rect[] {
  const n = vals.length;
  const out: Rect[] = new Array(n);
  let value = parentValue ?? vals.reduce((acc, v) => acc + v, 0);
  let i0 = 0;
  let i1 = 0;
  let cx0 = x0;
  let cy0 = y0;

  while (i0 < n) {
    const dx = x1 - cx0;
    const dy = y1 - cy0;
    let sv = 0;
    do {
      sv = vals[i1] ?? 0;
      i1 += 1;
    } while (!sv && i1 < n);

    let mn = sv;
    let mx = sv;
    const alpha = tmDiv(Math.max(tmDiv(dy, dx), tmDiv(dx, dy)), value * TM_PHI);
    let beta = sv * sv * alpha;
    let mr = Math.max(tmDiv(mx, beta), tmDiv(beta, mn));

    while (i1 < n) {
      const nv = vals[i1] ?? 0;
      sv += nv;
      if (nv < mn) mn = nv;
      if (nv > mx) mx = nv;
      beta = sv * sv * alpha;
      const nr = Math.max(tmDiv(mx, beta), tmDiv(beta, mn));
      if (nr > mr) {
        sv -= nv;
        break;
      }
      mr = nr;
      i1 += 1;
    }

    const rx0 = cx0;
    const ry0 = cy0;
    if (dx < dy) {
      let ry1 = y1;
      if (value) {
        cy0 += (dy * sv) / value;
        ry1 = cy0;
      }
      const k = sv ? (x1 - rx0) / sv : 0;
      let px = rx0;
      for (let j = i0; j < i1; j += 1) {
        const nextX = px + (vals[j] ?? 0) * k;
        out[j] = [px, ry0, nextX, ry1];
        px = nextX;
      }
    } else {
      let rx1 = x1;
      if (value) {
        cx0 += (dx * sv) / value;
        rx1 = cx0;
      }
      const k = sv ? (y1 - ry0) / sv : 0;
      let py = ry0;
      for (let j = i0; j < i1; j += 1) {
        const nextY = py + (vals[j] ?? 0) * k;
        out[j] = [rx0, py, rx1, nextY];
        py = nextY;
      }
    }
    value -= sv;
    i0 = i1;
  }

  return out;
}

function buildHierarchy(spec: SpecNode, depth: number): LayoutNode {
  if (!spec.children || spec.children.length === 0) {
    return {
      src: spec,
      depth,
      value: spec.value ?? 0,
      kids: null,
      x0: 0,
      y0: 0,
      x1: 0,
      y1: 0,
    };
  }
  const kids = spec.children.map((child) => buildHierarchy(child, depth + 1));
  let sum = 0;
  for (let i = kids.length - 1; i >= 0; i -= 1) {
    sum += kids[i]?.value ?? 0;
  }
  kids.sort((a, b) => b.value - a.value);
  return {
    src: spec,
    depth,
    value: sum,
    kids,
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0,
  };
}

function layoutNested(rootSpec: SpecNode): LayoutNode[] {
  const top = buildHierarchy(rootSpec, 0);
  top.x0 = 0;
  top.y0 = 0;
  top.x1 = TM_W;
  top.y1 = TM_H;

  const pad: Record<number, number> = { 0: 0 };
  const out: LayoutNode[] = [];
  const stack: LayoutNode[] = [top];

  while (stack.length > 0) {
    const nd = stack.pop();
    if (!nd) continue;
    out.push(nd);
    const p = pad[nd.depth] ?? 0;
    let x0 = nd.x0 + p;
    let y0 = nd.y0 + p;
    let x1 = nd.x1 - p;
    let y1 = nd.y1 - p;
    if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
    if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
    nd.x0 = x0;
    nd.y0 = y0;
    nd.x1 = x1;
    nd.y1 = y1;

    if (nd.kids && nd.kids.length > 0) {
      const inner = 1;
      pad[nd.depth + 1] = inner;
      const outer = nd.depth > 0 ? 3 : 0;
      x0 += outer - inner;
      y0 += (nd.depth > 0 ? TM_HDR : 0) - inner;
      x1 -= outer - inner;
      y1 -= outer - inner;
      if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
      if (y1 < y0) y0 = y1 = (y0 + y1) / 2;

      const rects = squarify(
        nd.kids.map((k) => k.value),
        x0,
        y0,
        x1,
        y1,
        nd.value,
      );
      for (let i = 0; i < nd.kids.length; i += 1) {
        const kid = nd.kids[i];
        const r = rects[i];
        if (kid && r) {
          kid.x0 = r[0];
          kid.y0 = r[1];
          kid.x1 = r[2];
          kid.y1 = r[3];
        }
      }
      for (let i = nd.kids.length - 1; i >= 0; i -= 1) {
        const kid = nd.kids[i];
        if (kid) stack.push(kid);
      }
    }
  }

  return out;
}

function buildGroupTree(items: TreemapItem[]): SpecNode {
  const root: SpecNode = { name: "", children: [], topColorIndex: 0 };
  let topCount = 0;

  for (const item of items) {
    let cursor = root;
    for (const seg of item.chain) {
      const kids = cursor.children ?? [];
      let next = kids.find((child) => child.children && child.name === seg);
      if (!next) {
        const colorIdx = cursor === root ? topCount++ : cursor.topColorIndex;
        next = { name: seg, children: [], topColorIndex: colorIdx };
        kids.push(next);
        cursor.children = kids;
      }
      cursor = next;
    }
    const leafColor = cursor === root ? topCount++ : cursor.topColorIndex;
    const leaves = cursor.children ?? [];
    leaves.push({
      name: item.name,
      value: item.value,
      item,
      topColorIndex: leafColor,
    });
    cursor.children = leaves;
  }

  return root;
}

function pctStr(val: number, denom: number): string {
  return `${((val / denom) * 100).toFixed(3)}%`;
}

export default function Treemap({ props }: AtomProps<"treemap">) {
  const raw = rec(props);
  const title = text(props.title).slice(0, 80);
  const rawCap = optNum(props.max_items);
  const cap = rawCap !== undefined && Number.isInteger(rawCap) && rawCap >= 12 && rawCap <= 60 ? rawCap : 12;
  const version = optNum(props.version);

  const { items, totalCount, nested, total, tiles, boxes } = useMemo(() => {
    const rawItems = list(props.items ?? raw.data);
    const parsed: TreemapItem[] = [];
    for (const entry of rawItems.slice(0, cap)) {
      if (!isRec(entry)) continue;
      const value = clamp(num(entry.value, 0), 0, 1e12);
      if (value <= 0) continue;
      const category = text(entry.category ?? entry.group, "Other").slice(0, 20) || "Other";
      const name = text(entry.name ?? entry.label ?? entry.title, "Item").slice(0, 24);
      const rawPath = Array.isArray(entry.path)
        ? entry.path
            .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
            .slice(0, 3)
            .map((part) => part.trim().slice(0, 20))
        : [];
      parsed.push({
        category,
        name,
        value,
        path: rawPath,
        chain: rawPath.length > 0 ? rawPath : [category],
      });
    }

    const isNested = parsed.some((item) => item.path.length > 0);
    let filtered = parsed;
    const categories: string[] = [];
    if (!isNested) {
      for (const item of parsed) {
        if (!categories.includes(item.category) && categories.length < 4) {
          categories.push(item.category);
        }
      }
      filtered = parsed.filter((item) => categories.includes(item.category));
    }

    const sum = filtered.reduce((acc, item) => acc + item.value, 0) || 1;
    const outTiles: RenderTile[] = [];
    const outBoxes: RenderGroupBox[] = [];

    if (isNested) {
      const root = buildGroupTree(filtered);
      const nodes = layoutNested(root).slice(1);
      for (let idx = 0; idx < nodes.length; idx += 1) {
        const nd = nodes[idx];
        if (!nd) continue;
        const rect: Rect = [nd.x0, nd.y0, nd.x1, nd.y1];
        const col = seriesColor(nd.src.topColorIndex % 4);
        if (nd.kids && nd.kids.length > 0) {
          outBoxes.push({
            key: `box-${idx}-${nd.src.name}`,
            label: nd.src.name,
            value: nd.value,
            color: col,
            rect,
            isPill: false,
          });
        } else if (nd.src.item) {
          const item = nd.src.item;
          outTiles.push({
            key: `tile-${idx}-${item.name}`,
            name: item.name,
            group: item.chain.join(" / "),
            value: item.value,
            share: (item.value / sum) * 100,
            color: col,
            rect,
            isLead: false,
          });
        }
      }
    } else {
      const groups = categories.map((cat) => filtered.filter((item) => item.category === cat));
      const catRects = squarify(
        groups.map((group) => group.reduce((acc, item) => acc + item.value, 0)),
        0,
        0,
        TM_W,
        TM_H,
      );
      categories.forEach((cat, ci) => {
        const group = groups[ci] ?? [];
        const cr = catRects[ci];
        if (!cr || !group.length) return;
        const catTotal = group.reduce((acc, item) => acc + item.value, 0);
        const col = seriesColor(ci);
        const pillFits = cr[3] - cr[1] >= 40 && cr[2] - cr[0] >= 70;
        if (pillFits) {
          outBoxes.push({
            key: `pill-${ci}-${cat}`,
            label: cat,
            value: catTotal,
            color: col,
            rect: cr,
            isPill: true,
          });
        }
        const itemRects = squarify(
          group.map((item) => item.value),
          cr[0],
          cr[1],
          cr[2],
          cr[3],
        );
        group.forEach((item, k) => {
          const r = itemRects[k];
          if (!r) return;
          outTiles.push({
            key: `tile-${ci}-${k}-${item.name}`,
            name: item.name,
            group: cat,
            value: item.value,
            share: (item.value / sum) * 100,
            color: col,
            rect: r,
            isLead: pillFits && k === 0,
          });
        });
      });
    }

    return {
      items: filtered,
      totalCount: rawItems.length,
      nested: isNested,
      total: sum,
      tiles: outTiles,
      boxes: outBoxes,
    };
  }, [props.items, raw.data, cap]);

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  if (!items.length) {
    return <EmptyNote>No treemap items with positive values.</EmptyNote>;
  }

  const activeTile = tiles.find((tile) => tile.key === hoveredKey) ?? null;
  const omitted = Math.max(0, totalCount - cap);

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        activeTile
          ? `${activeTile.group} · ${activeTile.name}: ${compact(activeTile.value)} (${activeTile.share.toFixed(1)}%)`
          : `Total: ${compact(total)} across ${items.length} items`
      }
      bodyClassName="flex flex-col gap-2.5"
    >
      <div
        role="img"
        aria-label={`Treemap of ${items.length} items, total ${compact(total)}`}
        className="relative h-[300px] w-full overflow-hidden rounded-xl bg-[var(--aurora-inset)]"
      >
        {boxes
          .filter((box) => !box.isPill)
          .map((box) => {
            const [x0, y0, x1, y1] = box.rect;
            const w = x1 - x0;
            const h = y1 - y0;
            const showHeader = h >= 26 && w >= 60;
            return (
              <div
                key={box.key}
                title={`${box.label} ${compact(box.value)}`}
                className="pointer-events-none absolute box-border rounded-[6px] border bg-[var(--aurora-panel)]/50"
                style={{
                  left: pctStr(x0, TM_W),
                  top: pctStr(y0, TM_H),
                  width: pctStr(w, TM_W),
                  height: pctStr(h, TM_H),
                  borderColor: box.color,
                }}
              >
                {showHeader ? (
                  <div className="truncate px-1.5 pt-0.5 text-[11px] font-bold leading-[18px] text-[var(--aurora-text)]">
                    {box.label} <span className="font-mono font-normal opacity-75">{compact(box.value)}</span>
                  </div>
                ) : null}
              </div>
            );
          })}

        {tiles.map((tile) => {
          const [x0, y0, x1, y1] = tile.rect;
          const w = x1 - x0;
          const h = y1 - y0;
          const showLabel = w >= 64 && h >= (tile.isLead ? 48 : 30);
          const isHovered = hoveredKey === tile.key;
          return (
            <div
              key={tile.key}
              title={`${tile.group} — ${tile.name}: ${compact(tile.value)} (${tile.share.toFixed(1)}%)`}
              onMouseEnter={() => setHoveredKey(tile.key)}
              onMouseLeave={() => setHoveredKey(null)}
              className="absolute box-border overflow-hidden rounded-[6px] border border-[var(--aurora-panel)]/80 text-white transition-opacity duration-150"
              style={{
                left: pctStr(x0, TM_W),
                top: pctStr(y0, TM_H),
                width: pctStr(w, TM_W),
                height: pctStr(h, TM_H),
                background: tile.color,
                opacity: hoveredKey && !isHovered ? 0.72 : 1,
                padding: showLabel ? `${tile.isLead ? 24 : 6}px 8px 6px` : 0,
              }}
            >
              {showLabel ? (
                <div className="truncate text-[12px] font-bold leading-tight">
                  {tile.name} <span className="font-mono font-normal opacity-90">{compact(tile.value)}</span>
                </div>
              ) : null}
            </div>
          );
        })}

        {boxes
          .filter((box) => box.isPill)
          .map((box) => {
            const [x0, y0, x1] = box.rect;
            const w = x1 - x0;
            return (
              <div
                key={box.key}
                className="pointer-events-none absolute truncate rounded-br-[6px] bg-slate-900/65 px-2 py-0.5 text-[11px] font-bold text-white"
                style={{
                  left: pctStr(x0, TM_W),
                  top: pctStr(y0, TM_H),
                  maxWidth: pctStr(w, TM_W),
                }}
              >
                {box.label} {compact(box.value)}
              </div>
            );
          })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--aurora-text3)]">
        <span>Area shows share of the total.{nested ? " Boxes inside boxes are groups." : ""}</span>
        {omitted > 0 ? <span>{omitted} additional items omitted (cap {cap}).</span> : null}
        {version !== undefined && version > 1 ? <span>Rendered using treemap v1 layout.</span> : null}
      </div>

      <table className="sr-only">
        <thead>
          <tr>
            <th>Item</th>
            <th>{nested ? "Path" : "Category"}</th>
            <th>Value</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx}>
              <td>{item.name}</td>
              <td>{nested ? item.chain.join(" / ") : item.category}</td>
              <td>{compact(item.value)}</td>
              <td>{((item.value / total) * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  );
}
