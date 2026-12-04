"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  bool,
  clamp,
  list,
  num,
  Rich,
  text,
  useInView,
  type AtomProps,
} from "../shared";

const DEFAULT_PALETTE = ["#38bdf8", "#818cf8", "#f472b6"];

const DENSITY_MAP: Record<string, number> = {
  low: 220,
  normal: 400,
  high: 620,
};

const SPEED_MAP: Record<string, number> = {
  slow: 0.6,
  normal: 1,
  fast: 1.7,
};

const TRAIL_MAP: Record<string, number> = {
  short: 0.16,
  normal: 0.07,
  long: 0.035,
};

function parseHex(value: unknown, fallback: string): string {
  const s = text(value).trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s;
  if (/^#[0-9a-f]{3}$/i.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  }
  return fallback;
}

function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  const r = Number.parseInt(h.slice(0, 2), 16);
  const g = Number.parseInt(h.slice(2, 4), 16);
  const b = Number.parseInt(h.slice(4, 6), 16);
  return `${r},${g},${b}`;
}

type Streak = {
  a: number;
  r: number;
  ci: number;
  sv: number;
};

export default function SignalTunnel({ props }: AtomProps<"signal_tunnel">) {
  const title = text(props.title);
  const eyebrow = text(props.eyebrow);
  const body = text(props.body);

  const alignKey = text(props.align, "left").toLowerCase();
  const align: "left" | "center" | "right" =
    alignKey === "center" || alignKey === "right" ? alignKey : "left";

  const dirKey = text(props.direction, "in").toLowerCase();
  const direction: "in" | "out" = dirKey === "out" ? "out" : "in";

  const posKey = text(props.position, "right").toLowerCase();
  const position: "left" | "center" | "right" =
    posKey === "left" || posKey === "center" ? posKey : "right";

  const bgHex = parseHex(props.background, "#070a12");
  const bgRgb = hexToRgb(bgHex);

  const paletteHex = useMemo(() => {
    const raw = list(props.colors)
      .map((c) => parseHex(c, ""))
      .filter(Boolean)
      .slice(0, 4);
    return raw.length ? raw : DEFAULT_PALETTE;
  }, [props.colors]);

  const paletteRgb = useMemo(() => paletteHex.map(hexToRgb), [paletteHex]);

  const density = DENSITY_MAP[text(props.density, "normal").toLowerCase()] ?? DENSITY_MAP.normal;
  const speed = SPEED_MAP[text(props.speed, "normal").toLowerCase()] ?? SPEED_MAP.normal;
  const trail = TRAIL_MAP[text(props.trail, "normal").toLowerCase()] ?? TRAIL_MAP.normal;
  const height = Math.round(clamp(num(props.height, 360), 200, 900));
  const interactive = bool(props.interactive, true);

  const [wrapRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const dirSign = direction === "out" ? 1 : -1;
    let width = 0;
    let h = height;
    let cx = 0;
    let cy = 0;
    let maxR = 1;
    let pts: Streak[] = [];
    let rafId = 0;

    const spawn = (p: Streak): Streak => {
      const a = Math.random() * Math.PI * 2;
      p.a = a;
      p.r =
        dirSign < 0
          ? maxR * (0.45 + Math.random() * 0.55)
          : maxR * 0.02 * (0.2 + Math.random());
      p.ci = Math.floor(((a / (Math.PI * 2)) % 1) * paletteRgb.length);
      p.sv = 0.7 + Math.random() * 0.6;
      return p;
    };

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width || 640));
      h = Math.max(200, Math.floor(rect.height || height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cx = width * (position === "left" ? 0.26 : position === "center" ? 0.5 : 0.74);
      cy = h * 0.5;
      maxR = Math.hypot(Math.max(cx, width - cx), cy) * 1.05;

      const count = Math.min(
        650,
        Math.max(80, Math.round(density * Math.min(2, Math.max(0.35, (width * h) / 288000)))),
      );
      pts = [];
      for (let i = 0; i < count; i += 1) {
        pts.push(spawn({ a: 0, r: 0, ci: 0, sv: 1 }));
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, width, h);
    };

    const step = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(${bgRgb},${trail})`;
      ctx.fillRect(0, 0, width, h);

      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1.3;
      ctx.lineCap = "round";

      const mx = interactive ? pointerRef.current.x : null;
      const my = interactive ? pointerRef.current.y : null;

      for (let i = 0; i < pts.length; i += 1) {
        const p = pts[i];
        const px = cx + Math.cos(p.a) * p.r;
        const py = cy + Math.sin(p.a) * p.r;
        let f = 1 - p.r / maxR;
        f = 0.6 + f * f * 3.2;
        p.r += dirSign * speed * f * p.sv * 2.2;

        if (p.r < maxR * 0.015 || p.r > maxR) {
          spawn(p);
          continue;
        }

        let x = cx + Math.cos(p.a) * p.r;
        let y = cy + Math.sin(p.a) * p.r;

        if (mx !== null && my !== null) {
          const dx = x - mx;
          const dy = y - my;
          const d = Math.hypot(dx, dy);
          if (d < 120 && d > 0.5) {
            const push = (1 - d / 120) * 4;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
        }

        const alpha = (0.35 + 0.55 * (p.r / maxR)).toFixed(3);
        ctx.strokeStyle = `rgba(${paletteRgb[p.ci] ?? paletteRgb[0]},${alpha})`;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      const glowR = maxR * 0.16;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      grad.addColorStop(0, `rgba(${paletteRgb[0]},0.85)`);
      grad.addColorStop(1, `rgba(${paletteRgb[0]},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    };

    init();

    // Pre-simulate a still frame so initial render and reduced-motion look rich immediately
    const preFrames = reducedMotion ? 80 : 24;
    for (let i = 0; i < preFrames; i += 1) step();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            init();
            for (let i = 0; i < 20; i += 1) step();
          })
        : null;
    ro?.observe(canvas);

    if (!reducedMotion && inView) {
      const loop = () => {
        if (!document.hidden) step();
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [bgHex, bgRgb, density, direction, height, inView, interactive, paletteRgb, position, speed, trail]);

  const hasCopy = Boolean(eyebrow || title || body);
  const veilGradient =
    align === "right"
      ? `linear-gradient(270deg, rgba(${bgRgb},0.88) 0%, rgba(${bgRgb},0.6) 45%, rgba(${bgRgb},0) 100%)`
      : align === "center"
        ? `radial-gradient(ellipse at center, rgba(${bgRgb},0.78) 0%, rgba(${bgRgb},0.25) 70%, rgba(${bgRgb},0) 100%)`
        : `linear-gradient(90deg, rgba(${bgRgb},0.88) 0%, rgba(${bgRgb},0.6) 45%, rgba(${bgRgb},0) 100%)`;

  const justifyClass =
    align === "right" ? "items-end text-right" : align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <section
      ref={wrapRef}
      data-a2ui-motion
      className="relative w-full overflow-hidden rounded-2xl border border-white/10"
      style={{
        height,
        background: `radial-gradient(circle at ${position === "left" ? "26%" : position === "center" ? "50%" : "74%"} 50%, rgba(${paletteRgb[0]},0.22), ${bgHex} 60%)`,
      }}
      onPointerMove={
        interactive
          ? (e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            }
          : undefined
      }
      onPointerLeave={
        interactive
          ? () => {
              pointerRef.current = { x: null, y: null };
            }
          : undefined
      }
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full block" />

      {hasCopy ? (
        <div
          className={`relative z-10 flex size-full flex-col justify-center px-6 py-8 sm:px-10 ${justifyClass}`}
          style={{ background: veilGradient }}
        >
          <div className="max-w-[32rem]">
            {eyebrow ? (
              <div
                className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: paletteHex[0] }}
              >
                {eyebrow}
              </div>
            ) : null}
            {title ? (
              <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[30px]">
                {title}
              </h2>
            ) : null}
            {body ? (
              <Rich value={body} className="mt-2.5 text-[14px] leading-relaxed text-slate-300" />
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
