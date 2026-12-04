"use client";

import { useEffect, useRef } from "react";
import { bool, clamp, list, num, Rich, text, useInView, type AtomProps } from "../shared";

const DEFAULT_PALETTE: Array<[number, number, number]> = [
  [56, 189, 248],
  [129, 140, 248],
  [244, 114, 182],
];

const HEX_RE = /^#([0-9a-f]{6})$/i;

function parseHexRgb(value: unknown): [number, number, number] | null {
  const s = text(value).trim();
  const m = s.match(HEX_RE);
  if (!m) return null;
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function safeHex(value: unknown, fallback: string): string {
  const s = text(value).trim();
  return HEX_RE.test(s) ? s : fallback;
}

function hash3(ix: number, iy: number, iz: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise3D(x: number, y: number, z: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const fz = smooth(z - z0);

  const c000 = hash3(x0, y0, z0);
  const c100 = hash3(x0 + 1, y0, z0);
  const c010 = hash3(x0, y0 + 1, z0);
  const c110 = hash3(x0 + 1, y0 + 1, z0);
  const c001 = hash3(x0, y0, z0 + 1);
  const c101 = hash3(x0 + 1, y0, z0 + 1);
  const c011 = hash3(x0, y0 + 1, z0 + 1);
  const c111 = hash3(x0 + 1, y0 + 1, z0 + 1);

  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;

  const y0v = x00 + (x10 - x00) * fy;
  const y1v = x01 + (x11 - x01) * fy;
  return y0v + (y1v - y0v) * fz;
}

const DENSITY_MAP: Record<string, number> = { low: 22, normal: 34, high: 48 };
const SPEED_MAP: Record<string, number> = { slow: 0.5, normal: 1, fast: 1.8 };
const RELIEF_MAP: Record<string, number> = { low: 0.18, normal: 0.3, high: 0.46 };
const SCALE_MAP: Record<string, number> = { fine: 5, normal: 3.2, broad: 2 };

export default function WaveTerrain({ props }: AtomProps<"wave_terrain">) {
  const [viewRef, inView] = useInView<HTMLElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseXRef = useRef<number | null>(null);

  const title = text(props.title);
  const eyebrow = text(props.eyebrow);
  const body = text(props.body);
  const alignRaw = text(props.align, "left").toLowerCase();
  const align = alignRaw === "center" || alignRaw === "right" ? alignRaw : "left";

  const bg = safeHex(props.background, "#070a12");
  const bgRgb = parseHexRgb(bg) ?? [7, 10, 18];

  const parsedPalette = list(props.colors)
    .map(parseHexRgb)
    .filter((c): c is [number, number, number] => c !== null)
    .slice(0, 4);
  const palette = parsedPalette.length ? parsedPalette : DEFAULT_PALETTE;
  const palKey = palette.map((c) => c.join(",")).join("|");

  const rows = DENSITY_MAP[text(props.density, "normal").toLowerCase()] ?? 34;
  const speed = SPEED_MAP[text(props.speed, "normal").toLowerCase()] ?? 1;
  const amp = RELIEF_MAP[text(props.relief, "normal").toLowerCase()] ?? 0.3;
  const fx = SCALE_MAP[text(props.scale, "normal").toLowerCase()] ?? 3.2;
  const height = Math.round(clamp(num(props.height, 380), 200, 900));
  const interactive = bool(props.interactive, true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = palKey.split("|").map((p) => p.split(",").map(Number) as [number, number, number]);
    const M = 64;
    const px = new Float32Array(M + 1);
    const py = new Float32Array(M + 1);
    let shift = 0;
    let width = 0;
    let hPx = height;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      hPx = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(hPx * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const colorAt = (q: number, alpha: number) => {
      const len = pal.length;
      if (len === 1) return `rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},${alpha.toFixed(3)})`;
      const f = q * (len - 1);
      const a = Math.floor(f);
      const b = Math.min(len - 1, a + 1);
      const m = f - a;
      const A = pal[a];
      const B = pal[b];
      const r = Math.round(A[0] + (B[0] - A[0]) * m);
      const g = Math.round(A[1] + (B[1] - A[1]) * m);
      const bl = Math.round(A[2] + (B[2] - A[2]) * m);
      return `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
    };

    const draw = (t: number) => {
      const s = t * 24;
      const i0 = Math.floor(s);
      const fr = s - i0;
      const hy = hPx * 0.36;
      const target = interactive && mouseXRef.current !== null ? mouseXRef.current / width - 0.5 : 0;
      shift += (target - shift) * 0.06;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, hPx);

      const g = ctx.createLinearGradient(0, hy - hPx * 0.3, 0, hy + hPx * 0.04);
      g.addColorStop(0, `rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},0)`);
      g.addColorStop(1, `rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},0.22)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, hy - hPx * 0.3, width, hPx * 0.34);

      ctx.lineJoin = "round";
      for (let j = rows; j >= 0; j -= 1) {
        const idx = i0 + j;
        const d = (j - fr) / rows;
        const q = Math.max(0, Math.min(1, 1 - d));
        const gy = hy + (hPx * 1.02 - hy) * q * q;
        const sc = 0.2 + 1.5 * q;

        for (let m = 0; m <= M; m += 1) {
          const u = m / M;
          let e = Math.min(1, Math.abs(u - 0.5) * 2.4);
          e = 0.1 + 0.9 * e ** 1.4;
          const h = valueNoise3D(u * fx, idx * 0.21, t * 0.6 + 3.7);
          px[m] = width * 0.5 + (u - 0.5) * width * sc + shift * width * 0.35 * (1 - q);
          py[m] = gy - h * amp * hPx * e * (0.25 + q * 1.1);
        }

        ctx.beginPath();
        ctx.moveTo(px[0], py[0]);
        for (let m = 1; m <= M; m += 1) ctx.lineTo(px[m], py[m]);
        ctx.lineTo(px[M], hPx + 2);
        ctx.lineTo(px[0], hPx + 2);
        ctx.closePath();
        ctx.fillStyle = bg;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(px[0], py[0]);
        for (let m = 1; m <= M; m += 1) ctx.lineTo(px[m], py[m]);
        ctx.strokeStyle = colorAt(q, 0.25 + 0.7 * q);
        ctx.lineWidth = 0.7 + 1.5 * q;
        ctx.stroke();
      }
    };

    resize();
    draw(1);

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let last = performance.now();
    let elapsed = 1;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (inView && !document.hidden) {
        elapsed += dt * speed * 0.12;
        draw(elapsed);
      }
      rafId = requestAnimationFrame(tick);
    };

    if (!reducedMotion && typeof requestAnimationFrame !== "undefined") {
      rafId = requestAnimationFrame(tick);
    }

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      resize();
      draw(elapsed);
    }) : null;
    ro?.observe(canvas);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [bg, palKey, rows, speed, amp, fx, height, interactive, inView]);

  const primaryRgb = palette[0].join(",");
  const hasCopy = Boolean(eyebrow || title || body);
  const veilGradient =
    align === "center"
      ? `radial-gradient(ellipse 68% 72% at 50% 50%, rgba(${bgRgb.join(",")},0.74) 0%, rgba(${bgRgb.join(",")},0.2) 70%, transparent 100%)`
      : align === "right"
        ? `linear-gradient(270deg, rgba(${bgRgb.join(",")},0.84) 0%, rgba(${bgRgb.join(",")},0.48) 45%, transparent 100%)`
        : `linear-gradient(90deg, rgba(${bgRgb.join(",")},0.84) 0%, rgba(${bgRgb.join(",")},0.48) 45%, transparent 100%)`;

  return (
    <section
      ref={viewRef}
      data-a2ui-motion
      className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)]"
      style={{
        height,
        background: `radial-gradient(circle at 50% 35%, rgba(${primaryRgb},0.22), ${bg} 65%)`,
      }}
      onPointerMove={
        interactive
          ? (e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              mouseXRef.current = e.clientX - rect.left;
            }
          : undefined
      }
      onPointerLeave={
        interactive
          ? () => {
              mouseXRef.current = null;
            }
          : undefined
      }
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />
      {hasCopy ? (
        <div
          className={`relative z-10 flex size-full flex-col justify-center p-6 sm:p-10 ${
            align === "center" ? "items-center text-center" : align === "right" ? "items-end text-right" : "items-start text-left"
          }`}
          style={{ background: veilGradient }}
        >
          <div className="max-w-[36rem]">
            {eyebrow ? (
              <div
                className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: `rgb(${primaryRgb})` }}
              >
                {eyebrow}
              </div>
            ) : null}
            {title ? (
              <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[32px]">{title}</h2>
            ) : null}
            {body ? <Rich value={body} className="mt-2.5 text-white/80" /> : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
