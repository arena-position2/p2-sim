"use client";

import { useMemo, useState } from "react";
import {
  AtomCard,
  cnTab,
  EmptyNote,
  isRec,
  optNum,
  seriesColor,
  text,
  type AtomProps,
} from "../shared";

const MAX_NODES = 40;
const MAX_LINKS = 120;
const SVG_W = 640;

type SortOrder = "input" | "group" | "degree";

interface ArcNode {
  id: string;
  label: string;
  group: string;
  deg: number;
  color: string;
}

interface ArcLink {
  s: number;
  t: number;
  v: number;
  sid: string;
  tid: string;
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function formatVal(v: number, unit: string): string {
  const formatted = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, "");
  return unit ? `${formatted} ${unit}` : formatted;
}

export default function ArcDiagram({ props, emit }: AtomProps<"arc_diagram">) {
  const title = text(props.title).slice(0, 80);
  const unit = text(props.unit).slice(0, 12);
  const rawOrder = text(props.order).toLowerCase();
  const initialOrder: SortOrder =
    rawOrder === "group" || rawOrder === "degree" ? rawOrder : "input";

  const [order, setOrder] = useState<SortOrder>(initialOrder);
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [hoveredLink, setHoveredLink] = useState<number | null>(null);

  const parsed = useMemo(() => {
    const rawNodes = Array.isArray(props.nodes) ? props.nodes : [];
    const nodes: ArcNode[] = [];
    const idMap = new Map<string, number>();
    let leftOut = 0;

    for (const item of rawNodes.slice(0, MAX_NODES)) {
      const id = isRec(item) && typeof item.id === "string" ? item.id.slice(0, 40) : "";
      if (!id || idMap.has(id)) {
        leftOut += 1;
        continue;
      }
      const labRaw = isRec(item) && typeof item.label === "string" ? item.label : "";
      const grpRaw = isRec(item) && typeof item.group === "string" ? item.group.trim() : "";
      idMap.set(id, nodes.length);
      nodes.push({
        id,
        label: (labRaw || id).slice(0, 24),
        group: grpRaw.slice(0, 20),
        deg: 0,
        color: "var(--aurora-text3)",
      });
    }
    const nBeyond = Math.max(0, rawNodes.length - MAX_NODES);

    const rawLinks = Array.isArray(props.links) ? props.links : [];
    const links: ArcLink[] = [];
    let dropped = 0;

    for (const item of rawLinks.slice(0, MAX_LINKS)) {
      if (!isRec(item)) {
        dropped += 1;
        continue;
      }
      const sRaw = typeof item.source === "string" ? item.source.slice(0, 40) : "";
      const tRaw = typeof item.target === "string" ? item.target.slice(0, 40) : "";
      const vRaw = item.value === undefined || item.value === null ? 1 : item.value;
      const vNum = typeof vRaw === "number" ? vRaw : Number.NaN;
      const sIdx = idMap.get(sRaw);
      const tIdx = idMap.get(tRaw);

      if (
        sIdx === undefined ||
        tIdx === undefined ||
        sIdx === tIdx ||
        !Number.isFinite(vNum) ||
        vNum <= 0
      ) {
        dropped += 1;
        continue;
      }
      links.push({ s: sIdx, t: tIdx, v: Math.min(vNum, 1e12), sid: sRaw, tid: tRaw });
    }
    const lBeyond = Math.max(0, rawLinks.length - MAX_LINKS);

    for (const link of links) {
      nodes[link.s].deg += 1;
      nodes[link.t].deg += 1;
    }

    const groups: string[] = [];
    for (const nd of nodes) {
      if (nd.group && !groups.includes(nd.group)) groups.push(nd.group);
    }
    for (const nd of nodes) {
      nd.color = nd.group ? seriesColor(groups.indexOf(nd.group)) : "var(--aurora-text3)";
    }

    const notes: string[] = [];
    if (leftOut) {
      notes.push(
        `${plural(leftOut, "node entry was", "node entries were")} left out (not a node, no id, or duplicate id).`,
      );
    }
    if (nBeyond) {
      notes.push(`${plural(nBeyond, "node", "nodes")} beyond the first ${MAX_NODES} not drawn.`);
    }
    if (dropped) {
      notes.push(
        `${plural(dropped, "link was", "links were")} dropped (invalid, self-link, unknown node, or non-positive value).`,
      );
    }
    if (lBeyond) {
      notes.push(`${plural(lBeyond, "link", "links")} beyond the first ${MAX_LINKS} not drawn.`);
    }
    const ver = optNum(props.version);
    if (ver !== undefined && Number.isInteger(ver) && ver > 1) {
      notes.push(`Version ${ver} payload rendered using version 1 rules.`);
    }

    return { nodes, links, groups, notes };
  }, [props.nodes, props.links, props.version]);

  const { nodes, links, groups, notes } = parsed;

  if (nodes.length < 2) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>An arc diagram needs at least 2 nodes.</EmptyNote>
        {notes.length > 0 ? (
          <ul className="mt-2 space-y-1 text-[11px] text-[var(--aurora-text3)]">
            {notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        ) : null}
      </AtomCard>
    );
  }

  const orderedIdx = Array.from({ length: nodes.length }, (_, i) => i);
  if (order === "group") {
    orderedIdx.sort((a, b) => {
      if (nodes[a].group !== nodes[b].group) return nodes[a].group < nodes[b].group ? -1 : 1;
      if (nodes[a].label !== nodes[b].label) return nodes[a].label < nodes[b].label ? -1 : 1;
      return a - b;
    });
  } else if (order === "degree") {
    orderedIdx.sort((a, b) => nodes[b].deg - nodes[a].deg || a - b);
  }

  const n = nodes.length;
  const step = SVG_W / n;
  const xs = new Array<number>(n).fill(0);
  orderedIdx.forEach((nodeIdx, pos) => {
    xs[nodeIdx] = (pos + 0.5) * step;
  });

  let maxSpan = 0;
  for (const link of links) {
    maxSpan = Math.max(maxSpan, Math.abs(xs[link.t] - xs[link.s]));
  }
  const baseY = Math.max(48, maxSpan / 2 + 16);
  const labelSpace = Math.min(110, Math.max(54, Math.max(...nodes.map((nd) => nd.label.length)) * 5.6 + 18));
  const svgH = baseY + labelSpace;

  const vals = links.map((l) => l.v);
  const vmin = vals.length ? Math.min(...vals) : 0;
  const vmax = vals.length ? Math.max(...vals) : 0;
  const dotR = Math.min(6.5, Math.max(3, (SVG_W / n) * 0.28));

  let topNode = nodes[orderedIdx[0]];
  for (const i of orderedIdx) {
    if (nodes[i].deg > topNode.deg) topNode = nodes[i];
  }
  const ariaLabel = `Arc diagram of ${n} nodes and ${plural(links.length, "link", "links")}.${
    links.length ? ` Most connected: ${topNode.label}, ${plural(topNode.deg, "link", "links")}.` : ""
  }`;

  const labelStep = n > 28 ? 2 : 1;
  const activeLinkObj = hoveredLink !== null ? links[hoveredLink] : null;
  const activeNodeObj = activeNode !== null ? nodes[activeNode] : null;

  return (
    <AtomCard
      as="figure"
      title={title || undefined}
      actions={
        <div className="flex items-center gap-1" role="group" aria-label="Node sort order">
          {(["input", "group", "degree"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setOrder(mode);
                emit("change");
              }}
              aria-pressed={order === mode}
              className={cnTab(order === mode)}
            >
              {mode}
            </button>
          ))}
        </div>
      }
      bodyClassName="flex flex-col gap-3"
    >
      <div className="w-full overflow-x-auto">
        <svg
          role="img"
          aria-label={ariaLabel}
          viewBox={`0 0 ${SVG_W} ${svgH.toFixed(1)}`}
          className="block h-auto w-full min-w-[280px]"
        >
          <line
            x1={0}
            y1={baseY}
            x2={SVG_W}
            y2={baseY}
            stroke="var(--aurora-line2)"
            strokeWidth={1}
          />
          <g>
            {links.map((link, idx) => {
              const lo = Math.min(xs[link.s], xs[link.t]);
              const hi = Math.max(xs[link.s], xs[link.t]);
              const r = (hi - lo) / 2;
              const sw = vmin === vmax ? 2 : 1 + (5 * (link.v - vmin)) / (vmax - vmin);
              const connected =
                activeNode === null || link.s === activeNode || link.t === activeNode;
              const isHovered = hoveredLink === idx;
              return (
                <path
                  key={idx}
                  d={`M${lo.toFixed(2)},${baseY.toFixed(2)}A${r.toFixed(2)},${r.toFixed(2)},0,0,1,${hi.toFixed(2)},${baseY.toFixed(2)}`}
                  fill="none"
                  stroke={nodes[link.s].color}
                  strokeWidth={isHovered ? sw + 1.2 : sw}
                  strokeOpacity={
                    isHovered ? 0.95 : activeNode !== null ? (connected ? 0.85 : 0.12) : 0.55
                  }
                  strokeLinecap="round"
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => setHoveredLink(idx)}
                  onMouseLeave={() => setHoveredLink(null)}
                >
                  <title>{`${nodes[link.s].label} to ${nodes[link.t].label}: ${formatVal(link.v, unit)}`}</title>
                </path>
              );
            })}
          </g>
          <g>
            {orderedIdx.map((nodeIdx, pos) => {
              const nd = nodes[nodeIdx];
              const isSelected = activeNode === nodeIdx;
              const dimmed =
                activeNode !== null &&
                !isSelected &&
                !links.some(
                  (l) => (l.s === activeNode && l.t === nodeIdx) || (l.t === activeNode && l.s === nodeIdx),
                );
              const showLabel = pos === 0 || pos % labelStep === 0 || isSelected;
              return (
                <g
                  key={nd.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setActiveNode((prev) => (prev === nodeIdx ? null : nodeIdx));
                    emit("select");
                  }}
                >
                  <circle
                    cx={xs[nodeIdx]}
                    cy={baseY}
                    r={isSelected ? dotR + 2 : dotR}
                    fill={nd.color}
                    fillOpacity={dimmed ? 0.3 : 1}
                    stroke={isSelected ? "var(--aurora-text)" : "none"}
                    strokeWidth={isSelected ? 1.5 : 0}
                  >
                    <title>{`${nd.label}${nd.group ? ` (${nd.group})` : ""}: ${plural(nd.deg, "link", "links")}`}</title>
                  </circle>
                  {showLabel ? (
                    <text
                      x={xs[nodeIdx]}
                      y={baseY + dotR + 8}
                      transform={`rotate(65 ${xs[nodeIdx].toFixed(1)} ${(baseY + dotR + 8).toFixed(1)})`}
                      textAnchor="start"
                      fontSize={10.5}
                      fill={dimmed ? "var(--aurora-text3)" : "var(--aurora-text2)"}
                      fontWeight={isSelected ? 700 : 500}
                    >
                      {nd.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {activeLinkObj || activeNodeObj ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1.5 text-[12px] text-[var(--aurora-text2)]">
          {activeLinkObj ? (
            <span>
              <strong className="text-[var(--aurora-text)]">{nodes[activeLinkObj.s].label}</strong>
              {" → "}
              <strong className="text-[var(--aurora-text)]">{nodes[activeLinkObj.t].label}</strong>
              {`: ${formatVal(activeLinkObj.v, unit)}`}
            </span>
          ) : activeNodeObj ? (
            <span>
              <strong className="text-[var(--aurora-text)]">{activeNodeObj.label}</strong>
              {activeNodeObj.group ? ` (${activeNodeObj.group})` : ""}
              {` — ${plural(activeNodeObj.deg, "connection", "connections")}`}
            </span>
          ) : null}
          {activeNodeObj ? (
            <button
              type="button"
              onClick={() => setActiveNode(null)}
              className="cursor-pointer text-[11px] font-medium text-[var(--aurora-accent)] hover:underline"
            >
              Clear filter
            </button>
          ) : null}
        </div>
      ) : null}

      {groups.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[var(--aurora-text2)]">
          {groups.map((g, idx) => (
            <span key={g} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seriesColor(idx) }}
              />
              {g}
            </span>
          ))}
          {nodes.some((nd) => !nd.group) ? (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-[var(--aurora-text3)]" />
              No group
            </span>
          ) : null}
        </div>
      ) : null}

      {notes.length > 0 ? (
        <ul className="space-y-0.5 text-[11px] text-[var(--aurora-text3)]">
          {notes.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      ) : null}
    </AtomCard>
  );
}
