"use client";

import type { CSSProperties } from "react";
import { AtomCard, clamp, color, isRec, list, num, optNum, rec, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const STATES = new Set(["idle", "active", "done", "warn", "error"]);
const VALID_ID = /^[A-Za-z][A-Za-z0-9_]{0,23}$/;
const P0 = 0.3;
const P1 = 0.92;

interface Station {
  id: string;
  x: number;
  y: number;
  label: string;
  state: string;
  dwell: number;
  on: boolean;
  reach: number;
  leave: number;
}

interface Seg {
  leg: number;
  from: string;
  to: string;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  cx: number;
  cy: number;
  hasArc: boolean;
  len: number;
  color: string;
  back: boolean;
  s: number;
  w: number;
}

interface Building {
  x: number;
  y: number;
  w: number;
  h: number;
  ht: number;
}

interface CameraKey {
  at: number;
  turn: number;
  tilt: number;
  zoom: number;
}

function mercatorY(lat: number): number {
  const rad = (clamp(lat, -85, 85) * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-6) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function parseHhmm(raw: string): number | null {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

function formatClock(clockObj: Record<string, unknown>, p: number): string | null {
  const unit = text(clockObj.unit, "hhmm").toLowerCase();
  const q = clamp((p - P0) / (P1 - P0), 0, 1);
  if (unit === "s" || unit === "ms") {
    const maxVal = unit === "s" ? 86400 : 3600000;
    const fromVal = optNum(clockObj.from);
    const toVal = optNum(clockObj.to);
    if (fromVal === undefined || toVal === undefined) return null;
    const f = Math.floor(fromVal);
    const t = Math.floor(toVal);
    if (f < 0 || t < f || t > maxVal) return null;
    const cur = Math.round(f + (t - f) * q);
    return `${cur} ${unit}`;
  }
  const f = parseHhmm(text(clockObj.from));
  const t = parseHhmm(text(clockObj.to));
  if (f === null || t === null) return null;
  const span = t >= f ? t - f : 1440 - f + t;
  const cur = (f + Math.round(span * q)) % 1440;
  const hh = String(Math.floor(cur / 60)).padStart(2, "0");
  const mm = String(cur % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function MotionMap3d({ props }: AtomProps<"motion_map3d">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 4200, autoplay: false });
  const p = clamp(clock ? clock.progress : local.progress, 0, 1);

  const acc = color(props.color, "#38bdf8");
  const tiltTarget = clamp(num(props.tilt, 55), 0, 75);
  const camObj = rec(props.camera);
  const z0 = clamp(num(camObj.from, 0.55), 0.3, 3);
  const z1 = clamp(num(camObj.to, 1.0), 0.3, 3);
  const seed = clamp(Math.round(num(props.seed, 7)), 0, 9999);

  // Camera keys
  const camKeys: CameraKey[] = [];
  for (const item of list(camObj.keys).slice(0, 8)) {
    if (!isRec(item)) continue;
    const at = optNum(item.at);
    if (at === undefined || at < 0 || at > 1) continue;
    if (camKeys.length > 0 && at <= camKeys[camKeys.length - 1].at) continue;
    const prev = camKeys[camKeys.length - 1] ?? { at: 0, turn: 22, tilt: tiltTarget, zoom: z1 };
    camKeys.push({
      at,
      turn: clamp(num(item.turn, prev.turn), -180, 180),
      tilt: clamp(num(item.tilt, prev.tilt), 0, 75),
      zoom: clamp(num(item.zoom, prev.zoom), 0.3, 3),
    });
  }

  // Ground window (for lon/lat projection)
  let gw: [number, number, number, number] | null = null;
  if (isRec(props.ground)) {
    const win = list(props.ground.window);
    if (win.length === 4) {
      const l0 = optNum(win[0]);
      const l1 = optNum(win[1]);
      const a0 = optNum(win[2]);
      const a1 = optNum(win[3]);
      if (
        l0 !== undefined &&
        l1 !== undefined &&
        a0 !== undefined &&
        a1 !== undefined &&
        l0 < l1 &&
        a0 < a1 &&
        l0 >= -180 &&
        l1 <= 180 &&
        a0 >= -85 &&
        a1 <= 85
      ) {
        gw = [l0, l1, mercatorY(a0), mercatorY(a1)];
      }
    }
  }

  // Stations
  const stations: Station[] = [];
  const byId = new Map<string, Station>();
  for (const [i, item] of list(props.stations).slice(0, 24).entries()) {
    if (!isRec(item)) continue;
    const rawId = text(item.id);
    const sid = VALID_ID.test(rawId) ? rawId : `s${i + 1}`;
    if (byId.has(sid)) continue;
    const label = (text(item.label) || sid).slice(0, 24);
    let sx: number;
    let sy: number;
    const slon = optNum(item.lon);
    const slat = optNum(item.lat);
    if (gw && slon !== undefined && slat !== undefined) {
      sx = clamp(((slon - gw[0]) / (gw[1] - gw[0])) * 100, 0, 100);
      sy = clamp(((gw[3] - mercatorY(slat)) / (gw[3] - gw[2])) * 100, 0, 100);
    } else {
      sx = clamp(num(item.x, 50), 0, 100);
      sy = clamp(num(item.y, 50), 0, 100);
    }
    const rawState = text(item.state, "idle").toLowerCase();
    const st: Station = {
      id: sid,
      x: sx,
      y: sy,
      label,
      state: STATES.has(rawState) ? rawState : "idle",
      dwell: clamp(num(item.dwell, 0), 0, 0.3),
      on: false,
      reach: P0,
      leave: P1,
    };
    byId.set(sid, st);
    stations.push(st);
  }

  // Arc
  const rawArc = rec(props).arc;
  const arcVal =
    rawArc === true ? 0.25 : typeof rawArc === "number" && Number.isFinite(rawArc) ? clamp(rawArc, 0, 0.6) : 0;

  // Legs / route
  const cleanRoute = (raw: unknown): string[] => {
    const out: string[] = [];
    for (const entry of list(raw).slice(0, 32)) {
      const id = text(entry);
      if (byId.has(id) && (out.length === 0 || out[out.length - 1] !== id)) {
        out.push(id);
      }
    }
    return out;
  };

  interface LegSpec {
    route: string[];
    color: string;
    back: boolean;
  }
  const legs: LegSpec[] = [];
  if (Array.isArray(props.legs)) {
    for (const item of props.legs.slice(0, 4)) {
      if (!isRec(item)) continue;
      const rt = cleanRoute(item.route);
      const back = item.back === true;
      if (back) rt.reverse();
      if (rt.length >= 2) {
        legs.push({ route: rt, color: item.color ? color(item.color, acc) : acc, back });
      }
    }
  }
  if (!legs.length) {
    const rt = cleanRoute(props.route);
    if (rt.length >= 2) legs.push({ route: rt, color: acc, back: false });
  }

  // Segments
  const segs: Seg[] = [];
  legs.forEach((leg, legIdx) => {
    for (let i = 0; i < leg.route.length - 1; i += 1) {
      const a = byId.get(leg.route[i]);
      const b = byId.get(leg.route[i + 1]);
      if (!a || !b) continue;
      const slen = Math.hypot(b.x - a.x, b.y - a.y);
      let cx = 0;
      let cy = 0;
      const hasArc = arcVal > 0 && slen > 0;
      if (hasArc) {
        const sign = leg.back ? -1 : 1;
        const nx = (-(b.y - a.y) / slen) * sign;
        const ny = ((b.x - a.x) / slen) * sign;
        cx = 0.5 * (a.x + b.x) + nx * arcVal * slen;
        cy = 0.5 * (a.y + b.y) + ny * arcVal * slen;
      }
      segs.push({
        leg: legIdx,
        from: leg.route[i],
        to: leg.route[i + 1],
        ax: a.x,
        ay: a.y,
        bx: b.x,
        by: b.y,
        cx,
        cy,
        hasArc,
        len: slen,
        color: leg.color,
        back: leg.back,
        s: P0,
        w: 0.1,
      });
    }
  });

  const totalLen = segs.reduce((sum, s) => sum + s.len, 0);
  const W = P1 - P0;
  const dw = segs.length > 0 ? Math.min(0.04, (W * 0.3) / Math.max(1, segs.length - 1)) : 0.04;
  const totDrawOrig = W - dw * Math.max(0, segs.length - 1);
  let dwellArr = segs.map((s) => byId.get(s.to)?.dwell ?? 0);
  const sumDwell = dwellArr.reduce((a, b) => a + b, 0);
  if (sumDwell > 0.5 * W && sumDwell > 0) {
    const sc = (0.5 * W) / sumDwell;
    dwellArr = dwellArr.map((d) => d * sc);
  }
  const drawAvail = Math.max(0.05, totDrawOrig - dwellArr.reduce((a, b) => a + b, 0));

  let cum = 0;
  let cumDwell = 0;
  segs.forEach((s, i) => {
    const share = totalLen > 0 ? s.len / totalLen : 1 / Math.max(1, segs.length);
    s.s = P0 + dw * i + drawAvail * cum + cumDwell;
    s.w = Math.max(0.005, drawAvail * share);
    cum += share;
    cumDwell += dwellArr[i] ?? 0;
  });

  // Station reach/leave timing
  legs.forEach((leg, legIdx) => {
    const legSegs = segs.filter((s) => s.leg === legIdx);
    leg.route.forEach((rid, j) => {
      const st = byId.get(rid);
      if (!st || !legSegs.length) return;
      const r =
        legIdx === 0 && j === 0
          ? P0 - dw
          : j === 0
            ? legSegs[0].s
            : legSegs[j - 1].s + legSegs[j - 1].w;
      const lv = j < leg.route.length - 1 ? legSegs[j].s : r + 0.05;
      if (!st.on) {
        st.on = true;
        st.reach = r;
      }
      st.leave = lv;
    });
  });

  // Buildings
  const buildings: Building[] = [];
  const rawBlocks = Array.isArray(props.blocks) ? props.blocks : [];
  const rawCities = Array.isArray(props.cities) ? props.cities : [];

  if (rawBlocks.length > 0) {
    for (const item of rawBlocks.slice(0, 200)) {
      if (!isRec(item)) continue;
      buildings.push({
        x: clamp(num(item.x, 0), 0, 100),
        y: clamp(num(item.y, 0), 0, 100),
        w: clamp(num(item.w, 8), 1, 100),
        h: clamp(num(item.h, 8), 1, 100),
        ht: clamp(num(item.height, 6), 0, 40),
      });
    }
  } else if (rawCities.length > 0) {
    rawCities.slice(0, 8).forEach((item, ci) => {
      if (!isRec(item)) return;
      const cx = clamp(num(item.x, 0), 0, 100);
      const cy = clamp(num(item.y, 0), 0, 100);
      const cw = clamp(num(item.w, 12), 1, 100);
      const ch = clamp(num(item.h, 12), 1, 100);
      const count = clamp(Math.round(num(item.count, 4)), 1, 24);
      const height = clamp(num(item.height, 8), 1, 40);
      let rs = ((clamp(Math.round(num(item.seed, seed + ci)), 0, 9999) * 7919 + 104729) % 2147483646) + 1;
      const rnd = () => {
        rs = (rs * 16807) % 2147483647;
        return rs / 2147483647;
      };
      const G = Math.ceil(Math.sqrt(count));
      const cellW = cw / G;
      const cellH = ch / G;
      const bw = cellW * 0.6;
      const bh = cellH * 0.6;
      let placed = 0;
      for (let gy = 0; gy < G && placed < count; gy += 1) {
        for (let gx = 0; gx < G && placed < count; gx += 1) {
          const bx = cx + (gx + 0.2) * cellW + (rnd() - 0.5) * cellW * 0.3;
          const by = cy + (gy + 0.2) * cellH + (rnd() - 0.5) * cellH * 0.3;
          const bht = height * (0.45 + 0.55 * rnd());
          const skip = segs.some((s) => segDist(bx + bw / 2, by + bh / 2, s.ax, s.ay, s.bx, s.by) < 1.5);
          if (!skip) buildings.push({ x: bx, y: by, w: bw, h: bh, ht: bht });
          placed += 1;
        }
      }
    });
  } else if (!gw) {
    let rs = ((seed * 7919 + 104729) % 2147483646) + 1;
    const rnd = () => {
      rs = (rs * 16807) % 2147483647;
      return rs / 2147483647;
    };
    const N = 7;
    const cell = 100 / N;
    for (let gy = 0; gy < N; gy += 1) {
      for (let gx = 0; gx < N; gx += 1) {
        const r1 = rnd();
        const r2 = rnd();
        const r3 = rnd();
        const r4 = rnd();
        const bw = cell - 3 - r2 * 4;
        const bh = cell - 3 - r3 * 4;
        const bx = gx * cell + 1.5;
        const by = gy * cell + 1.5;
        const cx = bx + bw / 2;
        const cy = by + bh / 2;
        if (r1 < 0.12) continue;
        let dm = 1000;
        for (const s of segs) dm = Math.min(dm, segDist(cx, cy, s.ax, s.ay, s.bx, s.by));
        for (const st of stations) dm = Math.min(dm, Math.hypot(st.x - cx, st.y - cy) - 3);
        if (dm < 7) continue;
        const distCenter = Math.hypot(cx - 50, cy - 50) / 70.7;
        const ht = (3 + (1 - distCenter) * 14 * r4 + r4 * 4) * clamp((dm - 7) / 18, 0.2, 1);
        buildings.push({ x: bx, y: by, w: bw, h: bh, ht });
      }
    }
  }

  // Camera pose at progress p
  let camTilt = tiltTarget * clamp(p / P0, 0, 1);
  let camTurn = 22 * clamp(p / P0, 0, 1);
  let camZoom = z0 + (z1 - z0) * clamp(p / P0, 0, 1);
  if (camKeys.length > 0) {
    if (p <= camKeys[0].at) {
      camTurn = camKeys[0].turn;
      camTilt = camKeys[0].tilt;
      camZoom = camKeys[0].zoom;
    } else if (p >= camKeys[camKeys.length - 1].at) {
      const last = camKeys[camKeys.length - 1];
      camTurn = last.turn;
      camTilt = last.tilt;
      camZoom = last.zoom;
    } else {
      for (let i = 0; i < camKeys.length - 1; i += 1) {
        const a = camKeys[i];
        const b = camKeys[i + 1];
        if (p >= a.at && p <= b.at) {
          const u = (p - a.at) / Math.max(1e-4, b.at - a.at);
          camTurn = a.turn + (b.turn - a.turn) * u;
          camTilt = a.tilt + (b.tilt - a.tilt) * u;
          camZoom = a.zoom + (b.zoom - a.zoom) * u;
          break;
        }
      }
    }
  }

  // Travelling messages
  const activeMessages: Array<{ text: string; x: number; y: number; color: string; opacity: number }> = [];
  for (const item of list(props.messages).slice(0, 12)) {
    if (!isRec(item)) continue;
    const legIdx = clamp(Math.round(num(item.leg, 0)), 0, Math.max(0, legs.length - 1));
    const leg = legs[legIdx];
    const msgText = text(item.text).trim().slice(0, 24);
    if (!leg || !msgText) continue;
    const legSegs = segs.filter((s) => s.leg === legIdx);
    if (!legSegs.length) continue;
    const start = optNum(item.at) !== undefined ? clamp(num(item.at, 0), 0, 1) : legSegs[0].s;
    const dur = Math.max(0.05, legSegs[legSegs.length - 1].s + legSegs[legSegs.length - 1].w - legSegs[0].s);
    const a = start + dur > 1 ? Math.max(0, 1 - dur) : start;
    const q = clamp((p - a) / dur, 0, 1);
    const op = clamp((p - a) * 40, 0, 1) * (1 - clamp((p - (a + dur)) * 40, 0, 1));
    if (op <= 0.01) continue;
    const ordered = item.back === true ? [...legSegs].reverse() : legSegs;
    const segIdx = Math.min(ordered.length - 1, Math.floor(q * ordered.length));
    const localT = q * ordered.length - segIdx;
    const sg = ordered[segIdx];
    const ax = item.back === true ? sg.bx : sg.ax;
    const ay = item.back === true ? sg.by : sg.ay;
    const bx = item.back === true ? sg.ax : sg.bx;
    const by = item.back === true ? sg.ay : sg.by;
    const mx = sg.hasArc
      ? (1 - localT) * (1 - localT) * ax + 2 * (1 - localT) * localT * sg.cx + localT * localT * bx
      : ax + (bx - ax) * localT;
    const my = sg.hasArc
      ? (1 - localT) * (1 - localT) * ay + 2 * (1 - localT) * localT * sg.cy + localT * localT * by
      : ay + (by - ay) * localT;
    activeMessages.push({ text: msgText, x: mx, y: my, color: leg.color, opacity: op });
  }

  const clockLabel = isRec(props.clock) ? formatClock(props.clock, p) : null;

  const planeStyle: CSSProperties = {
    transform: `scale(${camZoom.toFixed(3)}) rotateX(${camTilt.toFixed(1)}deg) rotateZ(${camTurn.toFixed(1)}deg)`,
    transformStyle: "preserve-3d",
  };

  const billboardInverse = `rotateZ(${(-camTurn).toFixed(1)}deg) rotateX(${(-camTilt).toFixed(1)}deg)`;

  const stage = (
    <div
      data-a2ui-motion
      role="img"
      aria-label={
        stations.length
          ? `3D map with ${stations.length} stations: ${stations.map((s) => `${s.label} (${s.state})`).join(", ")}`
          : "3D city map"
      }
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[#0b1220]"
      style={{ perspective: "900px" }}
    >
      {clockLabel ? (
        <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-md border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-sky-300 backdrop-blur-sm">
          {clockLabel}
        </div>
      ) : null}

      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative size-[76%] rounded-lg border border-slate-700/60 bg-slate-900/95 shadow-2xl"
          style={{
            ...planeStyle,
            backgroundImage:
              "linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)",
            backgroundSize: "10% 10%",
          }}
        >
          {/* Extruded city blocks */}
          {buildings.map((b, i) => {
            const zPx = Math.max(2, Math.round(b.ht * 1.4));
            return (
              <div
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute border border-slate-600/50 bg-slate-800/90"
                style={{
                  left: `${b.x.toFixed(1)}%`,
                  top: `${b.y.toFixed(1)}%`,
                  width: `${b.w.toFixed(1)}%`,
                  height: `${b.h.toFixed(1)}%`,
                  transform: `translateZ(${zPx}px)`,
                  boxShadow: `0 ${Math.round(zPx * 0.45)}px ${Math.round(zPx * 0.8)}px rgba(2,6,23,0.65)`,
                }}
              />
            );
          })}

          {/* Route segments */}
          {segs.length > 0 ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full"
              style={{ transform: "translateZ(2px)" }}
            >
              {segs.map((s, idx) => {
                const ox = s.back && s.len > 0 ? (-(s.by - s.ay) / s.len) * 1.2 : 0;
                const oy = s.back && s.len > 0 ? ((s.bx - s.ax) / s.len) * 1.2 : 0;
                const d = s.hasArc
                  ? `M${(s.ax + ox).toFixed(1)},${(s.ay + oy).toFixed(1)} Q${(s.cx + ox).toFixed(1)},${(s.cy + oy).toFixed(1)} ${(s.bx + ox).toFixed(1)},${(s.by + oy).toFixed(1)}`
                  : `M${(s.ax + ox).toFixed(1)},${(s.ay + oy).toFixed(1)} L${(s.bx + ox).toFixed(1)},${(s.by + oy).toFixed(1)}`;
                const drawn = clamp((p - s.s) / s.w, 0, 1);
                return (
                  <path
                    key={idx}
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray: "1 1",
                      strokeDashoffset: 1 - drawn,
                    }}
                  />
                );
              })}
            </svg>
          ) : null}

          {/* Station pins & labels */}
          {stations.map((st) => {
            let currentState = st.state;
            if (st.on) {
              if (p < st.reach) currentState = "idle";
              else if (p < st.leave) currentState = "active";
              else currentState = st.state;
            }
            const pinColor =
              currentState === "error"
                ? "#ef4444"
                : currentState === "warn"
                  ? "#f59e0b"
                  : currentState === "done"
                    ? "#10b981"
                    : currentState === "active"
                      ? acc
                      : "#64748b";
            const glyph = currentState === "warn" ? "!" : currentState === "error" ? "×" : "";
            return (
              <div
                key={st.id}
                className="pointer-events-none absolute"
                style={{
                  left: `${st.x.toFixed(1)}%`,
                  top: `${st.y.toFixed(1)}%`,
                  transform: "translate(-50%, -50%) translateZ(18px)",
                  transformStyle: "preserve-3d",
                }}
              >
                <div className="flex flex-col items-center gap-1" style={{ transform: billboardInverse }}>
                  <span
                    className="flex size-5 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-lg"
                    style={{ background: pinColor }}
                  >
                    {glyph}
                  </span>
                  <span className="whitespace-nowrap rounded bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-100 shadow">
                    {st.label}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Travelling message chips */}
          {activeMessages.map((m, i) => (
            <div
              key={i}
              className="pointer-events-none absolute"
              style={{
                left: `${m.x.toFixed(1)}%`,
                top: `${m.y.toFixed(1)}%`,
                opacity: m.opacity,
                transform: "translate(-50%, -50%) translateZ(24px)",
                transformStyle: "preserve-3d",
              }}
            >
              <div style={{ transform: billboardInverse }}>
                <span
                  className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow-md"
                  style={{ background: m.color }}
                >
                  {m.text}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {!stations.length ? (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] text-slate-300">
          No stations to show
        </div>
      ) : null}
    </div>
  );

  if (clock?.controlled) {
    return stage;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      {stage}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="3D map timeline progress"
      />
    </AtomCard>
  );
}
