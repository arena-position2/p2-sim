"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { bool, clamp, color, isRec, list, num, optNum, rec, text, useInView, type AtomProps } from "../shared";

type SimNode = {
  id: string;
  label: string;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  pinned: boolean;
};

type SimEdge = {
  s: number;
  t: number;
  label: string;
};

const VIEW_W = 600;
const MAX_NODES = 40;
const MAX_EDGES = 120;
const DEFAULT_NODES = ["Web", "API", "Database", "Auth", "Cache", "Queue"];
const DEFAULT_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [1, 3],
  [1, 4],
  [0, 3],
  [1, 5],
];

function parseGraph(props: Record<string, unknown>, viewH: number, restLength: number) {
  const rawNodes = Array.isArray(props.nodes) && props.nodes.length ? props.nodes : null;
  const sourceNodes = rawNodes ?? DEFAULT_NODES;

  const idMap = new Map<string, number>();
  const nodes: SimNode[] = sourceNodes.slice(0, MAX_NODES).map((entry, i) => {
    const obj: Record<string, unknown> = isRec(entry) ? entry : { id: entry, label: entry };
    const id = text(obj.id) || String(i);
    const label = (text(obj.label) || id).slice(0, 24);
    const sz = optNum(obj.size);
    const r = sz && sz >= 8 && sz <= 44 ? sz : 22;
    if (!idMap.has(id)) idMap.set(id, i);
    const angle = (i / Math.max(1, Math.min(sourceNodes.length, MAX_NODES))) * Math.PI * 2;
    const spread = Math.min(VIEW_W, viewH) * 0.28;
    return {
      id,
      label,
      r,
      x: VIEW_W / 2 + Math.cos(angle) * spread,
      y: viewH / 2 + Math.sin(angle) * spread,
      vx: 0,
      vy: 0,
      pinned: false,
    };
  });

  const resolveRef = (val: unknown): number => {
    if (typeof val === "boolean" || val === null || val === undefined) return -1;
    if (typeof val === "number" && Number.isInteger(val) && val >= 0 && val < nodes.length) return val;
    const s = text(val);
    if (!s) return -1;
    const mapped = idMap.get(s);
    if (mapped !== undefined) return mapped;
    if (/^\d{1,4}$/.test(s)) {
      const idx = Number(s);
      if (idx >= 0 && idx < nodes.length) return idx;
    }
    return -1;
  };

  const rawEdges = Array.isArray(props.edges)
    ? props.edges
    : rawNodes
      ? []
      : DEFAULT_EDGES.map(([a, b]) => ({ a, b }));

  const edges: SimEdge[] = [];
  for (const item of list(rawEdges).slice(0, MAX_EDGES)) {
    if (!isRec(item)) continue;
    const sRaw = item.a ?? item.from ?? item.source;
    const tRaw = item.b ?? item.to ?? item.target;
    const s = resolveRef(sRaw);
    const t = resolveRef(tRaw);
    if (s < 0 || t < 0 || s === t) continue;
    edges.push({ s, t, label: text(item.label).slice(0, 24) });
  }

  // Run deterministic warm-up ticks so SSR and reduced-motion show a settled layout.
  const settled = nodes.map((n) => ({ ...n }));
  for (let tick = 0; tick < 90; tick += 1) {
    stepPhysics(settled, edges, VIEW_W, viewH, restLength);
  }
  for (const n of settled) {
    n.vx = 0;
    n.vy = 0;
  }

  return { initialNodes: settled, edges };
}

function stepPhysics(nodes: SimNode[], edges: SimEdge[], w: number, h: number, restLength: number) {
  const charge = 2400;
  const stiffness = 0.025;
  const gravity = 0.008;
  const damping = 0.82;

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const d2 = Math.max(dx * dx + dy * dy, 120);
      const d = Math.sqrt(d2);
      const force = Math.min(charge / d2, 8);
      const fx = (dx / d) * force;
      const fy = (dy / d) * force;
      if (!nodes[i].pinned) {
        nodes[i].vx += fx;
        nodes[i].vy += fy;
      }
      if (!nodes[j].pinned) {
        nodes[j].vx -= fx;
        nodes[j].vy -= fy;
      }
    }
  }

  for (const edge of edges) {
    const a = nodes[edge.s];
    const b = nodes[edge.t];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const force = stiffness * (d - restLength);
    const fx = (dx / d) * force;
    const fy = (dy / d) * force;
    if (!a.pinned) {
      a.vx += fx;
      a.vy += fy;
    }
    if (!b.pinned) {
      b.vx -= fx;
      b.vy -= fy;
    }
  }

  for (const node of nodes) {
    if (node.pinned) continue;
    node.vx += (w / 2 - node.x) * gravity;
    node.vy += (h / 2 - node.y) * gravity;
    node.vx *= damping;
    node.vy *= damping;
    node.x = clamp(node.x + node.vx, node.r + 14, w - node.r - 14);
    node.y = clamp(node.y + node.vy, node.r + 14, h - node.r - 24);
  }
}

export default function SpringNodes({ props }: AtomProps<"spring_nodes">) {
  const raw = rec(props);
  const accent = color(props.colour ?? raw.color, "#818cf8");
  const bg = color(props.bg, "#0f172a");
  const height = Math.round(clamp(num(props.height, 360), 180, 720));
  const restLength = clamp(num(props.rest_length ?? raw.rest_len, 110), 40, 260);
  const interactive = bool(props.interactive, false);

  const { initialNodes, edges } = useMemo(
    () => parseGraph(raw, height, restLength),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.nodes, props.edges, height, restLength],
  );

  const [inViewRef, inView] = useInView<HTMLElement>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const simRef = useRef<SimNode[]>(initialNodes.map((n) => ({ ...n })));
  const dragRef = useRef<number>(-1);
  const [positions, setPositions] = useState<Array<{ x: number; y: number; pinned: boolean }>>(() =>
    initialNodes.map((n) => ({ x: n.x, y: n.y, pinned: false })),
  );

  useEffect(() => {
    simRef.current = initialNodes.map((n) => ({ ...n }));
    setPositions(initialNodes.map((n) => ({ x: n.x, y: n.y, pinned: false })));
  }, [initialNodes]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") return;
    if (!inView) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    if (reduced) return;

    let rafId = 0;
    let active = true;

    const tick = () => {
      if (!active) return;
      const nodes = simRef.current;
      stepPhysics(nodes, edges, VIEW_W, height, restLength);

      let energy = 0;
      for (const n of nodes) energy += Math.abs(n.vx) + Math.abs(n.vy);

      setPositions(nodes.map((n) => ({ x: n.x, y: n.y, pinned: n.pinned })));

      if (dragRef.current >= 0 || energy > 0.08) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (interactive) {
      // Give a slight gentle impulse on mount when live interaction is enabled.
      for (let i = 0; i < simRef.current.length; i += 1) {
        simRef.current[i].vx += Math.cos(i * 1.7) * 1.6;
        simRef.current[i].vy += Math.sin(i * 1.7) * 1.6;
      }
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [edges, height, inView, interactive, restLength]);

  const wakeLoop = () => {
    if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    if (reduced) return;
    stepPhysics(simRef.current, edges, VIEW_W, height, restLength);
    setPositions(simRef.current.map((n) => ({ x: n.x, y: n.y, pinned: n.pinned })));
  };

  const toSvgPoint = (event: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * height,
    };
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const pt = toSvgPoint(event);
    if (!pt) return;
    const nodes = simRef.current;
    for (let i = 0; i < nodes.length; i += 1) {
      const dx = pt.x - nodes[i].x;
      const dy = pt.y - nodes[i].y;
      if (dx * dx + dy * dy <= (nodes[i].r + 6) * (nodes[i].r + 6)) {
        dragRef.current = i;
        nodes[i].pinned = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        setPositions(nodes.map((n) => ({ x: n.x, y: n.y, pinned: n.pinned })));
        break;
      }
    }
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const idx = dragRef.current;
    if (idx < 0) return;
    const pt = toSvgPoint(event);
    if (!pt) return;
    const node = simRef.current[idx];
    if (!node) return;
    node.x = clamp(pt.x, node.r + 12, VIEW_W - node.r - 12);
    node.y = clamp(pt.y, node.r + 12, height - node.r - 22);
    node.vx = 0;
    node.vy = 0;
    wakeLoop();
  };

  const handlePointerUp = () => {
    const idx = dragRef.current;
    if (idx >= 0 && simRef.current[idx]) {
      simRef.current[idx].pinned = false;
    }
    dragRef.current = -1;
    setPositions(simRef.current.map((n) => ({ x: n.x, y: n.y, pinned: n.pinned })));
  };

  return (
    <figure ref={inViewRef} className="relative min-w-0 overflow-hidden rounded-2xl border border-slate-800" style={{ background: bg }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${height}`}
        role="img"
        aria-label={`Force-directed graph with ${initialNodes.length} nodes and ${edges.length} links.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="block h-auto w-full touch-none select-none cursor-grab active:cursor-grabbing"
      >
        {edges.map((edge, index) => {
          const a = positions[edge.s] ?? initialNodes[edge.s];
          const b = positions[edge.t] ?? initialNodes[edge.t];
          if (!a || !b) return null;
          return (
            <g key={`e-${index}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={accent} strokeOpacity={0.55} strokeWidth={1.6} />
              {edge.label ? (
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 5}
                  textAnchor="middle"
                  fontSize={10}
                  fill="#cbd5e1"
                  stroke={bg}
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {edge.label}
                </text>
              ) : null}
            </g>
          );
        })}

        {initialNodes.map((node, index) => {
          const p = positions[index] ?? node;
          return (
            <g key={node.id}>
              <circle cx={p.x} cy={p.y} r={node.r * 1.45} fill={accent} fillOpacity={0.12} />
              <circle
                cx={p.x}
                cy={p.y}
                r={node.r}
                fill={bg}
                stroke={accent}
                strokeWidth={p.pinned ? 2.5 : 1.75}
              />
              <circle cx={p.x} cy={p.y} r={node.r} fill={accent} fillOpacity={0.22} />
              <text
                x={p.x}
                y={p.y + node.r + 14}
                textAnchor="middle"
                fontSize={12}
                fontWeight={600}
                fill="#f8fafc"
                stroke={bg}
                strokeWidth={3}
                paintOrder="stroke"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <ul className="sr-only">
        {initialNodes.map((node, i) => {
          const connected = edges
            .filter((e) => e.s === i || e.t === i)
            .map((e) => initialNodes[e.s === i ? e.t : e.s]?.label)
            .filter(Boolean);
          return (
            <li key={node.id}>
              {node.label}: {connected.length ? `linked to ${connected.join(", ")}` : "no links"}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
