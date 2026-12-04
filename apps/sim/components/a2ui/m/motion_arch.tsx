"use client";

import { Fragment } from "react";
import { AtomCard, bool, clamp, color, EmptyNote, isRec, list, num, rec, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const KIND_GLYPH: Record<string, string> = {
  device: "▮",
  app: "◰",
  server: "≣",
  tool: "⚙",
  model: "✦",
  store: "◆",
  surface: "▣",
  user: "●",
};

const ID_RE = /^[a-z][a-z0-9_-]{0,31}$/;

type Pt = [number, number];
type Box = [number, number, number, number];
type CurveDef = { kind: "l"; pts: Pt[] } | { kind: "q"; pts: [Pt, Pt, Pt] };

function safeId(v: unknown, fallback: string): string {
  const s = text(v).trim();
  return ID_RE.test(s) ? s : fallback;
}

function parseXy(v: unknown, W: number, H: number): Pt | null {
  if (!isRec(v)) return null;
  if (typeof v.x !== "number" || typeof v.y !== "number") return null;
  if (!Number.isFinite(v.x) || !Number.isFinite(v.y)) return null;
  return [(clamp(v.x, 0, 100) * W) / 100, (clamp(v.y, 0, 100) * H) / 100];
}

function parsePoly(v: unknown, W: number, H: number): Pt[] | null {
  if (!Array.isArray(v)) return null;
  const out: Pt[] = [];
  for (const item of v.slice(0, 10)) {
    const pt = parseXy(item, W, H);
    if (pt && (!out.length || pt[0] !== out[out.length - 1][0] || pt[1] !== out[out.length - 1][1])) {
      out.push(pt);
    }
  }
  return out.length >= 2 ? out : null;
}

function roundedPolyPath(pts: Pt[], r: number): string {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const a = pts[i - 1];
    const c = pts[i];
    const z = pts[i + 1];
    const l1 = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const l2 = Math.hypot(z[0] - c[0], z[1] - c[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const cross = (c[0] - a[0]) * (z[1] - c[1]) - (c[1] - a[1]) * (z[0] - c[0]);
    if (rr < 0.5 || Math.abs(cross) < 0.01) {
      d += ` L${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    } else {
      const p1x = c[0] - ((c[0] - a[0]) / l1) * rr;
      const p1y = c[1] - ((c[1] - a[1]) / l1) * rr;
      const p2x = c[0] + ((z[0] - c[0]) / l2) * rr;
      const p2y = c[1] + ((z[1] - c[1]) / l2) * rr;
      d += ` L${p1x.toFixed(1)} ${p1y.toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
    }
  }
  const last = pts[pts.length - 1];
  return `${d} L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
}

function rim(bx: Box, dx: number, dy: number): Pt {
  const tx = dx === 0 ? 1e9 : bx[2] / Math.abs(dx);
  const ty = dy === 0 ? 1e9 : bx[3] / Math.abs(dy);
  const t = Math.min(tx, ty);
  return [bx[0] + dx * t, bx[1] + dy * t];
}

function arrowHeadPath(tip: Pt, frm: Pt): string {
  const hx = tip[0] - frm[0];
  const hy = tip[1] - frm[1];
  const hl = Math.hypot(hx, hy) || 1;
  const ux = hx / hl;
  const uy = hy / hl;
  const x1 = tip[0] - ux * 11 - uy * 6;
  const y1 = tip[1] - uy * 11 + ux * 6;
  const x2 = tip[0] - ux * 11 + uy * 6;
  const y2 = tip[1] - uy * 11 - ux * 6;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function pointOnPolyline(pts: Pt[], u: number): Pt {
  const segs: Array<{ a: Pt; b: Pt; len: number }> = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segs.push({ a: pts[i], b: pts[i + 1], len });
    total += len;
  }
  if (total <= 0) return pts[0];
  let dist = clamp(u, 0, 1) * total;
  for (const seg of segs) {
    if (dist <= seg.len || seg === segs[segs.length - 1]) {
      const t = seg.len > 0 ? clamp(dist / seg.len, 0, 1) : 0;
      return [seg.a[0] + (seg.b[0] - seg.a[0]) * t, seg.a[1] + (seg.b[1] - seg.a[1]) * t];
    }
    dist -= seg.len;
  }
  return pts[pts.length - 1];
}

function pointOnQuad(pts: [Pt, Pt, Pt], u: number): Pt {
  const t = clamp(u, 0, 1);
  const v = 1 - t;
  return [
    v * v * pts[0][0] + 2 * v * t * pts[1][0] + t * t * pts[2][0],
    v * v * pts[0][1] + 2 * v * t * pts[1][1] + t * t * pts[2][1],
  ];
}

export default function MotionArch({ props }: AtomProps<"motion_arch">) {
  const raw = rec(props);
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 3600, autoplay: false });
  const p = clock ? clock.progress : local.progress;

  const W = clamp(Math.round(num(props.w, 1000)), 200, 2000);
  const H = clamp(Math.round(num(props.h, 560)), 120, 2000);
  const size = clamp(Math.round(num(props.size, 17)), 8, 40);
  const rad = clamp(Math.round(num(props.radius, 10)), 0, 60);

  const acc = color(props.accent, "var(--aurora-accent)");
  const acc2 = color(props.accent2, "#2ac4ce");
  const ink = color(props.color, "var(--aurora-text)");
  const mute = color(props.mute, "var(--aurora-text3)");
  const fill = color(props.fill, "var(--aurora-panel)");
  const paper = color(props.background, "var(--aurora-card)");
  const label = text(props.label, "Architecture diagram").slice(0, 80);

  const tints: Record<string, string> = {
    device: acc,
    app: acc,
    surface: acc,
    server: acc2,
    tool: acc2,
    model: "#f0b45a",
    store: "#81c995",
    user: ink,
  };

  const groups = list(raw.groups).filter(isRec).slice(0, 4);
  const nodes = list(raw.nodes).filter(isRec).slice(0, 12);
  const edges = list(raw.edges).filter(isRec).slice(0, 16);
  const messages = list(raw.messages).filter(isRec).slice(0, 12);

  if (!nodes.length && !groups.length) {
    return (
      <AtomCard>
        <EmptyNote>No architecture nodes provided.</EmptyNote>
      </AtomCard>
    );
  }

  const win = (at: number, dur: number) => clamp((p - at) / Math.max(0.01, dur), 0, 1);

  const boxMap = new Map<string, Box>();
  const parsedNodes = nodes.map((n, i) => {
    const nid = safeId(n.id, `n${i}`);
    const kindRaw = text(n.kind, "server").toLowerCase();
    const kind = Object.hasOwn(KIND_GLYPH, kindRaw) ? kindRaw : "server";
    const cx = (clamp(num(n.x, 50), 0, 100) * W) / 100;
    const cy = (clamp(num(n.y, 50), 0, 100) * H) / 100;
    const nw = (clamp(num(n.w, 20), 4, 100) * W) / 100;
    const nh = (clamp(num(n.h, 15), 4, 100) * H) / 100;
    boxMap.set(nid, [cx, cy, nw / 2, nh / 2]);
    return {
      nid,
      kind,
      cx,
      cy,
      nw,
      nh,
      tint: tints[kind] ?? acc2,
      label: text(n.label).slice(0, 40),
      sub: text(n.sub).slice(0, 40),
      u: win(clamp(num(n.at, i * 0.05), 0, 1), clamp(num(n.dur, 0.08), 0.01, 1)),
    };
  });

  const curves: Array<CurveDef | null> = [];
  const parsedEdges = edges.map((e, i) => {
    const f = boxMap.get(safeId(e.from, ""));
    const t2 = boxMap.get(safeId(e.to, ""));
    if (!f || !t2 || f === t2) {
      curves.push(null);
      return null;
    }
    const poly = parsePoly(e.points, W, H);
    let d = "";
    let P: Pt[] = [];
    let ha: Pt;
    let hz: Pt;
    let lx: number;
    let ly: number;
    let l2up = (size - 4) * 1.15;

    if (poly) {
      P = poly;
      d = roundedPolyPath(P, rad);
      ha = P[1];
      hz = P[P.length - 2];
      curves.push({ kind: "l", pts: P });
      const lat = parseXy(e.label_at, W, H);
      if (lat) {
        lx = lat[0];
        ly = lat[1] + (size - 4) * 0.35;
        l2up = (size - 4) * 0.575;
      } else {
        const m = Math.floor(P.length / 2);
        lx = (P[m - 1][0] + P[m][0]) / 2;
        ly = (P[m - 1][1] + P[m][1]) / 2 - 10;
      }
    } else {
      const dx = t2[0] - f[0];
      const dy = t2[1] - f[1];
      const ln = Math.hypot(dx, dy) || 1;
      const bend = clamp(num(e.curve, 0), -100, 100) / 100;
      const a = rim(f, dx, dy);
      const z = rim(t2, -dx, -dy);
      const mx = (a[0] + z[0]) / 2;
      const my = (a[1] + z[1]) / 2;
      const c: Pt = [mx - (dy / ln) * bend * ln * 0.5, my + (dx / ln) * bend * ln * 0.5];
      P = [a, c, z];
      curves.push({ kind: "q", pts: [a, c, z] });
      d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${z[0].toFixed(1)} ${z[1].toFixed(1)}`;
      ha = c;
      hz = c;
      lx = 0.25 * a[0] + 0.5 * c[0] + 0.25 * z[0];
      ly = 0.25 * a[1] + 0.5 * c[1] + 0.25 * z[1] - 10;
    }

    const col = color(e.color, acc2);
    const dashed = text(e.style, "solid").toLowerCase() === "dashed";
    const both = bool(e.both, false);
    const u = win(clamp(num(e.at, 0.3 + i * 0.05), 0, 1), clamp(num(e.dur, 0.1), 0.01, 1));
    const el = text(e.label).slice(0, 48);
    const el2 = el ? text(e.label2).slice(0, 48) : "";

    return {
      key: i,
      d,
      P,
      ha,
      hz,
      lx,
      ly,
      l2up,
      col,
      dashed,
      both,
      u,
      el,
      el2,
      isPoly: Boolean(poly),
    };
  });

  const svg = (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full overflow-visible"
    >
      {groups.map((g, i) => {
        const gx = (clamp(num(g.x, 0), 0, 100) * W) / 100;
        const gy = (clamp(num(g.y, 0), 0, 100) * H) / 100;
        const gw = (clamp(num(g.w, 30), 1, 100) * W) / 100;
        const gh = (clamp(num(g.h, 30), 1, 100) * H) / 100;
        const u = win(clamp(num(g.at, 0), 0, 1), clamp(num(g.dur, 0.1), 0.01, 1));
        return (
          <g key={`g-${i}`} opacity={u}>
            <rect
              x={gx}
              y={gy}
              width={gw}
              height={gh}
              rx={18}
              fill="none"
              stroke={mute}
              strokeOpacity={0.45}
              strokeWidth={1.5}
              strokeDasharray="7 7"
            />
            <text
              x={gx + 16}
              y={gy + 24}
              fill={mute}
              fontSize={Math.max(9, size - 5)}
              fontWeight={700}
              letterSpacing="0.12em"
              style={{ fontFamily: "var(--font-mono, ui-monospace, monospace)" }}
            >
              {text(g.label).slice(0, 40).toUpperCase()}
            </text>
          </g>
        );
      })}

      {parsedNodes.map((n) => {
        const ix = -n.nw / 2 + n.nh * 0.42;
        const tx = ix + n.nh * 0.34;
        const sc = 0.86 + 0.14 * n.u;
        return (
          <g key={n.nid} opacity={n.u} transform={`translate(${n.cx.toFixed(1)}, ${n.cy.toFixed(1)}) scale(${sc.toFixed(4)})`}>
            <rect
              x={-n.nw / 2}
              y={-n.nh / 2}
              width={n.nw}
              height={n.nh}
              rx={14}
              fill={fill}
              stroke={n.tint}
              strokeWidth={1.6}
            />
            <circle cx={ix} cy={0} r={n.nh * 0.24} fill={n.tint} fillOpacity={0.18} />
            <text x={ix} y={size * 0.36} textAnchor="middle" fontSize={size} fill={n.tint}>
              {KIND_GLYPH[n.kind]}
            </text>
            <text
              x={tx}
              y={n.sub ? -3 : size * 0.36}
              fontSize={size}
              fontWeight={700}
              fill={ink}
            >
              {n.label}
            </text>
            {n.sub ? (
              <text
                x={tx}
                y={size * 1.05}
                fontSize={Math.max(9, size - 5)}
                fill={mute}
                style={{ fontFamily: "var(--font-mono, ui-monospace, monospace)" }}
              >
                {n.sub}
              </text>
            ) : null}
          </g>
        );
      })}

      {parsedEdges.map((e) => {
        if (!e) return null;
        const headOpacity = clamp(e.u * 12 - 11, 0, 1);
        return (
          <g key={`e-${e.key}`}>
            <path
              d={e.d}
              pathLength={1}
              fill="none"
              stroke={e.col}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray={e.dashed ? "0.012 0.012" : "1"}
              strokeDashoffset={e.dashed ? undefined : 1 - e.u}
              opacity={e.dashed ? e.u : 1}
            />
            <path
              d={arrowHeadPath(e.P[e.P.length - 1], e.hz)}
              fill="none"
              stroke={e.col}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={headOpacity}
            />
            {e.both ? (
              <path
                d={arrowHeadPath(e.P[0], e.ha)}
                fill="none"
                stroke={e.col}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={headOpacity}
              />
            ) : null}
            {!e.isPoly && e.el ? (
              <text
                x={e.lx}
                y={e.el2 ? e.ly - e.l2up : e.ly}
                textAnchor="middle"
                fontSize={Math.max(9, size - 4)}
                fill={ink}
                stroke={paper}
                strokeWidth={6}
                strokeLinejoin="round"
                opacity={e.u}
                style={{ paintOrder: "stroke", fontFamily: "var(--font-mono, ui-monospace, monospace)" }}
              >
                {e.el2 ? (
                  <>
                    <tspan x={e.lx}>{e.el}</tspan>
                    <tspan x={e.lx} dy={(size - 4) * 1.15}>
                      {e.el2}
                    </tspan>
                  </>
                ) : (
                  e.el
                )}
              </text>
            ) : null}
          </g>
        );
      })}

      {messages.map((m, i) => {
        const idx = Math.round(num(m.edge, -1));
        const C = idx >= 0 && idx < curves.length ? curves[idx] : null;
        if (!C) return null;
        const u = win(clamp(num(m.at, 0.6 + i * 0.08), 0, 1), clamp(num(m.dur, 0.12), 0.01, 1));
        const chipOpacity = clamp(Math.min(u * 10, (1 - u) * 10), 0, 1);
        const back = bool(m.back, false);
        const txt = text(m.text, "payload").slice(0, 40);
        const cw = txt.length * Math.max(9, size - 4) * 0.62 + 22;
        const mc = color(m.color, acc);
        const pt =
          C.kind === "l"
            ? pointOnPolyline(back ? [...C.pts].reverse() : C.pts, u)
            : pointOnQuad(back ? [C.pts[2], C.pts[1], C.pts[0]] : C.pts, u);
        return (
          <g key={`m-${i}`} transform={`translate(${pt[0].toFixed(1)}, ${pt[1].toFixed(1)})`} opacity={chipOpacity}>
            <rect x={-cw / 2} y={-14} width={cw} height={28} rx={14} fill={mc} />
            <text
              x={0}
              y={5}
              textAnchor="middle"
              fontSize={Math.max(9, size - 4)}
              fontWeight={700}
              fill="#0b1018"
              style={{ fontFamily: "var(--font-mono, ui-monospace, monospace)" }}
            >
              {txt}
            </text>
          </g>
        );
      })}

      {parsedEdges.map((e) => {
        if (!e || !e.isPoly || !e.el) return null;
        return (
          <Fragment key={`late-${e.key}`}>
            <text
              x={e.lx}
              y={e.el2 ? e.ly - e.l2up : e.ly}
              textAnchor="middle"
              fontSize={Math.max(9, size - 4)}
              fill={ink}
              stroke={paper}
              strokeWidth={6}
              strokeLinejoin="round"
              opacity={e.u}
              style={{ paintOrder: "stroke", fontFamily: "var(--font-mono, ui-monospace, monospace)" }}
            >
              {e.el2 ? (
                <>
                  <tspan x={e.lx}>{e.el}</tspan>
                  <tspan x={e.lx} dy={(size - 4) * 1.15}>
                    {e.el2}
                  </tspan>
                </>
              ) : (
                e.el
              )}
            </text>
          </Fragment>
        );
      })}
    </svg>
  );

  if (clock?.controlled) {
    return (
      <div data-a2ui-motion className="w-full min-w-0">
        {svg}
      </div>
    );
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div data-a2ui-motion className="w-full min-w-0 overflow-hidden rounded-xl bg-[var(--aurora-inset)] p-2">
        {svg}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label={`${label} progress`}
      />
    </AtomCard>
  );
}
