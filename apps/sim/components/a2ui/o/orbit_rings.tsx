"use client";

import { useEffect, useRef } from "react";
import { bool, clamp, color, isRec, list, num, Rich, text, useInView, type AtomProps } from "../shared";

type RingSpec = { label: string; items: string[] };

const DEFAULT_RINGS: RingSpec[] = [
  { label: "tools", items: ["search", "code", "browser"] },
  { label: "data", items: ["docs", "sheets", "crm", "mail"] },
  { label: "surfaces", items: ["web", "chat", "slides", "email", "pdf"] },
];

const DEFAULT_PALETTE = ["56,189,248", "129,140,248", "244,114,182"];
const SPEED_MAP: Record<string, number> = { slow: 0.5, normal: 1, fast: 1.8 };

function hexToRgbTuple(hex: string, fallback: string): string {
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const v = Number.parseInt(m[1], 16);
  return `${(v >> 16) & 255},${(v >> 8) & 255},${v & 255}`;
}

function parseRings(raw: unknown): RingSpec[] {
  const out: RingSpec[] = [];
  for (const entry of list(raw)) {
    if (out.length >= 3) break;
    if (!isRec(entry)) continue;
    const items: string[] = [];
    for (const item of list(entry.items)) {
      if (items.length >= 6) break;
      const s = text(item).trim().slice(0, 24);
      if (s) items.push(s);
    }
    if (!items.length) continue;
    out.push({
      label: text(entry.label).trim().slice(0, 24),
      items,
    });
  }
  return out.length > 0 ? out : DEFAULT_RINGS;
}

export default function OrbitRings({ props }: AtomProps<"orbit_rings">) {
  const centerLabel = text(props.center, "agent").trim().slice(0, 24) || "agent";
  const rings = parseRings(props.rings);
  const ringsKey = JSON.stringify(rings);
  const title = text(props.title);
  const eyebrow = text(props.eyebrow);
  const body = text(props.body);

  const alignRaw = text(props.align, "left").toLowerCase();
  const align = alignRaw === "center" || alignRaw === "right" ? alignRaw : "left";
  const posRaw = text(props.position, "right").toLowerCase();
  const pos = posRaw === "left" || posRaw === "center" ? posRaw : "right";

  const bg = color(props.background, "#070a12");
  const bgRgb = hexToRgbTuple(bg, "7,10,18");
  const rawColors = list(props.colors)
    .slice(0, 4)
    .map((c) => hexToRgbTuple(text(c), ""))
    .filter(Boolean);
  const pal = rawColors.length > 0 ? rawColors : DEFAULT_PALETTE;
  const palKey = pal.join("|");

  const speed = SPEED_MAP[text(props.speed, "normal").toLowerCase()] ?? 1;
  const height = clamp(Math.round(num(props.height, 420)), 240, 900);
  const interactive = bool(props.interactive, true);

  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = palKey.split("|");
    const parsedRings: RingSpec[] = JSON.parse(ringsKey);

    type Sat = { r: number; l: string; ph: number; a: number; dp: number; x: number; y: number };
    let W = 640;
    let H = height;
    let cx = W * 0.7;
    let cy = H * 0.5;
    let R = 140;
    let tv = 0.42;
    let yw = 0;
    let RR: number[] = [];
    let SA: Sat[] = [];
    let mx: number | null = null;
    let my: number | null = null;
    let t = 0;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(260, rect.width || 640);
      H = Math.max(240, rect.height || height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cx = W * (pos === "left" ? 0.3 : pos === "right" ? 0.7 : 0.5);
      cy = H * 0.5;
      R = Math.min(W * (pos === "center" ? 0.34 : 0.24), H * 0.42);
      const n = parsedRings.length;
      RR = [];
      SA = [];
      for (let i = 0; i < n; i += 1) {
        RR.push(n > 1 ? R * (0.55 + (0.45 * i) / (n - 1)) : R * 0.8);
        const its = parsedRings[i].items;
        for (let j = 0; j < its.length; j += 1) {
          SA.push({
            r: i,
            l: its[j],
            ph: (j / its.length) * Math.PI * 2 + i * 0.9,
            a: 0,
            dp: 0,
            x: 0,
            y: 0,
          });
        }
      }
    };

    const pt = (i: number, a: number): [number, number] => {
      const e = RR[i] ?? R * 0.8;
      const ex = e * Math.cos(a);
      const ey = e * tv * Math.sin(a);
      const ra = -0.32 + i * 0.32 + yw;
      const c = Math.cos(ra);
      const s = Math.sin(ra);
      return [cx + ex * c - ey * s, cy + ex * s + ey * c];
    };

    const drawSat = (s: Sat) => {
      const i = s.r;
      const dn = s.dp * 0.5 + 0.5;
      const col = palette[i % palette.length];
      const dr = i % 2 ? -1 : 1;
      let q: [number, number] = [s.x, s.y];
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (let stepIdx = 1; stepIdx <= 10; stepIdx += 1) {
        const p = pt(i, s.a - dr * stepIdx * 0.05);
        ctx.strokeStyle = `rgba(${col},${((1 - stepIdx / 10) * (0.15 + 0.4 * dn)).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(q[0], q[1]);
        ctx.lineTo(p[0], p[1]);
        ctx.stroke();
        q = p;
      }
      ctx.fillStyle = `rgba(${col},${(0.18 + 0.12 * dn).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, (3 + 1.8 * dn) * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${col},${(0.6 + 0.4 * dn).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3 + 1.8 * dn, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `600 ${(10 + 1.6 * dn).toFixed(1)}px system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = s.x >= cx ? "left" : "right";
      ctx.fillStyle = `rgba(255,255,255,${(0.35 + 0.6 * dn).toFixed(3)})`;
      ctx.fillText(s.l, s.x + (s.x >= cx ? 1 : -1) * (9 + 2 * dn), s.y);
    };

    const drawFrame = () => {
      const tt = 0.42 + (interactive && my !== null ? (my / H - 0.5) * 0.36 : 0);
      tv += (tt - tv) * 0.06;
      const ty = interactive && mx !== null ? (mx / W - 0.5) * 0.5 : 0;
      yw += (ty - yw) * 0.06;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.65);
      g.addColorStop(0, `rgba(${palette[0]},0.32)`);
      g.addColorStop(1, `rgba(${palette[0]},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.65, 0, Math.PI * 2);
      ctx.fill();

      const n = parsedRings.length;
      for (let i = 0; i < n; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, RR[i], RR[i] * tv, -0.32 + i * 0.32 + yw, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${palette[i % palette.length]},0.32)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (const s of SA) {
        s.a = s.ph + (t * 3.2) / Math.pow(s.r + 1, 1.3) * (s.r % 2 ? -1 : 1);
        const [x, y] = pt(s.r, s.a);
        s.x = x;
        s.y = y;
        s.dp = Math.sin(s.a);
      }

      const sorted = [...SA].sort((a, b) => a.dp - b.dp);
      for (const s of sorted) if (s.dp < 0) drawSat(s);

      const nr = Math.max(6, R * 0.08);
      const ng = ctx.createRadialGradient(cx, cy, 0, cx, cy, nr * 3.2);
      ng.addColorStop(0, `rgba(${palette[0]},0.55)`);
      ng.addColorStop(1, `rgba(${palette[0]},0)`);
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(cx, cy, nr * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgb(${palette[0]})`;
      ctx.beginPath();
      ctx.arc(cx, cy, nr, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillText(centerLabel, cx, cy + nr + 12);

      for (const s of sorted) if (s.dp >= 0) drawSat(s);

      ctx.font = "700 9px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < n; i += 1) {
        if (!parsedRings[i].label) continue;
        const p = pt(i, Math.PI / 2);
        ctx.fillStyle = `rgba(${palette[i % palette.length]},0.82)`;
        ctx.fillText(parsedRings[i].label.toUpperCase(), p[0], p[1] + 12);
      }
    };

    resize();

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      drawFrame();
      return;
    }

    const onMove = (event: PointerEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      mx = event.clientX - rect.left;
      my = event.clientY - rect.top;
    };
    const onLeave = () => {
      mx = null;
      my = null;
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);

    const loop = () => {
      if (inView && document.visibilityState !== "hidden") {
        t += 0.005 * speed;
        drawFrame();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, [bg, centerLabel, height, inView, interactive, palKey, pos, ringsKey, speed]);

  const hasOverlay = Boolean(eyebrow || title || body);
  const veil =
    align === "center"
      ? `radial-gradient(ellipse at center, rgba(${bgRgb},0.78) 0%, rgba(${bgRgb},0.28) 48%, rgba(${bgRgb},0) 78%)`
      : `linear-gradient(to ${align === "left" ? "right" : "left"}, rgba(${bgRgb},0.92) 0%, rgba(${bgRgb},0.55) 40%, rgba(${bgRgb},0) 70%)`;

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-white/10"
      style={{ height: `${height}px`, background: bg }}
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 block h-full w-full" />
      <span className="sr-only">
        {centerLabel}: {rings.map((r) => `${r.label} (${r.items.join(", ")})`).join("; ")}
      </span>
      {hasOverlay ? (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: veil }} />
          <div
            className={`pointer-events-none relative z-10 flex h-full flex-col justify-center px-6 py-8 sm:px-10 ${
              align === "center"
                ? "items-center text-center"
                : align === "right"
                  ? "items-end text-right"
                  : "items-start text-left"
            }`}
          >
            <div className={align === "center" ? "max-w-[82%]" : "max-w-[54%]"}>
              {eyebrow ? (
                <div
                  className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em]"
                  style={{ color: `rgb(${pal[0]})` }}
                >
                  {eyebrow}
                </div>
              ) : null}
              {title ? (
                <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[28px]">
                  {title}
                </h2>
              ) : null}
              {body ? (
                <div className="mt-2 text-white/80">
                  <Rich value={body} className="text-[14px] leading-relaxed [&_p]:text-white/80" />
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
