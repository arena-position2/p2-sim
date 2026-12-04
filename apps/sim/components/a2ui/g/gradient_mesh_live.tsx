"use client";

import { useEffect, useMemo, useRef } from "react";
import { bool, clamp, list, num, Rich, text, useInView, type AtomProps } from "../shared";

const DEFAULT_HEX_PALETTE = ["#38bdf8", "#818cf8", "#f472b6"];

function safeHex(value: unknown, fallback: string): string {
  const raw = text(value).trim();
  return /^#[0-9a-f]{6}$/i.test(raw) ? raw : fallback;
}

function hexToRgbString(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

function hash3(ix: number, iy: number, iz: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 1274126177);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** 3D value noise matching the source canvas kit. */
function valueNoise(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);

  const c000 = hash3(ix, iy, iz);
  const c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz);
  const c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1);
  const c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1);
  const c111 = hash3(ix + 1, iy + 1, iz + 1);

  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;

  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;

  return y0 + (y1 - y0) * fz;
}

const DENSITY_MAP: Record<string, number> = { low: 3, normal: 4, high: 6 };
const SPEED_MAP: Record<string, number> = { slow: 0.5, normal: 1, fast: 1.8 };
const MOTION_MAP: Record<string, number> = { subtle: 0.14, normal: 0.22, wild: 0.34 };

export default function GradientMeshLive({ props }: AtomProps<"gradient_mesh_live">) {
  const title = text(props.title);
  const eyebrow = text(props.eyebrow);
  const body = text(props.body);
  const rawAlign = text(props.align, "left").toLowerCase();
  const align: "left" | "center" | "right" =
    rawAlign === "center" ? "center" : rawAlign === "right" ? "right" : "left";
  const bg = safeHex(props.background, "#070a12");
  const bgRgb = hexToRgbString(bg);
  const height = clamp(Math.round(num(props.height, 360)), 200, 900);
  const blobCount = DENSITY_MAP[text(props.density, "normal").toLowerCase()] ?? 4;
  const speed = SPEED_MAP[text(props.speed, "normal").toLowerCase()] ?? 1;
  const ampRatio = MOTION_MAP[text(props.motion, "normal").toLowerCase()] ?? 0.22;
  const interactive = bool(props.interactive, true);

  const palette = useMemo(() => {
    const valid = list(props.colors)
      .map((entry) => text(entry).trim())
      .filter((entry) => /^#[0-9a-f]{6}$/i.test(entry))
      .slice(0, 4);
    const chosen = valid.length ? valid : DEFAULT_HEX_PALETTE;
    return chosen.map(hexToRgbString);
  }, [props.colors]);

  const [inViewRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = canvas.clientWidth || 640;
    let H = canvas.clientHeight || height;
    let bx: number[] = [];
    let by: number[] = [];
    let R = 0;
    let amp = 0;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, canvas.clientWidth || 640);
      H = Math.max(1, canvas.clientHeight || height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      R = Math.max(W, H) * 0.42;
      amp = Math.min(W, H) * ampRatio;
      bx = [];
      by = [];
      for (let i = 0; i < blobCount; i += 1) {
        const ang = i * 2.399963;
        const rad = Math.sqrt((i + 0.5) / blobCount);
        bx.push(W * 0.5 + Math.cos(ang) * rad * W * 0.42);
        by.push(H * 0.5 + Math.sin(ang) * rad * H * 0.42);
      }
    };

    const draw = (t: number) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      const mx = interactive ? pointerRef.current.x : null;
      const my = interactive ? pointerRef.current.y : null;

      for (let i = 0; i < blobCount; i += 1) {
        let x = bx[i] + (valueNoise(i * 11.3, 0, t) - 0.5) * 2 * amp;
        let y = by[i] + (valueNoise(i * 11.3 + 50, 0, t) - 0.5) * 2 * amp;
        const rr = R * (0.82 + 0.32 * valueNoise(i * 7.1, 3.3, t));

        if (mx !== null && my !== null) {
          const dx = mx - x;
          const dy = my - y;
          const dist = Math.hypot(dx, dy);
          if (dist < rr * 0.9 && dist > 0.5) {
            const f = (1 - dist / (rr * 0.9)) * amp;
            x += (dx / dist) * f;
            y += (dy / dist) * f;
          }
        }

        const rgb = palette[i % palette.length];
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
        g.addColorStop(0, `rgba(${rgb}, 0.85)`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    setup();
    draw(1.8);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        setup();
        draw(1.8);
      });
      ro.observe(canvas);
    }

    if (reducedMotion || !inView) {
      return () => ro?.disconnect();
    }

    let raf = 0;
    let simT = 1.8;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        simT += dt * 0.25 * speed;
        draw(simT);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [bg, blobCount, speed, ampRatio, palette, height, interactive, inView]);

  const hasCopy = Boolean(eyebrow || title || body);
  const veil =
    align === "center"
      ? `radial-gradient(ellipse at center, rgba(${bgRgb}, 0.75) 0%, rgba(${bgRgb}, 0.25) 45%, rgba(${bgRgb}, 0) 75%)`
      : `linear-gradient(to ${align === "left" ? "right" : "left"}, rgba(${bgRgb}, 0.92) 0%, rgba(${bgRgb}, 0.55) 38%, rgba(${bgRgb}, 0) 68%)`;

  return (
    <section
      ref={inViewRef}
      className="relative my-2 min-w-0 overflow-hidden rounded-2xl border border-white/10"
      style={{ height, background: bg }}
      onPointerMove={(e) => {
        if (!interactive) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
      }}
      onPointerLeave={() => {
        pointerRef.current.x = null;
        pointerRef.current.y = null;
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
      />
      {hasCopy ? (
        <>
          <div className="pointer-events-none absolute inset-0" style={{ background: veil }} />
          <div
            className={`pointer-events-none absolute inset-0 flex flex-col justify-center px-6 py-8 sm:px-10 ${
              align === "center"
                ? "items-center text-center"
                : align === "right"
                  ? "items-end text-right"
                  : "items-start text-left"
            }`}
          >
            <div className={align === "center" ? "max-w-[82%]" : "max-w-[62%]"}>
              {eyebrow ? (
                <div
                  className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: `rgb(${palette[0]})` }}
                >
                  {eyebrow}
                </div>
              ) : null}
              {title ? (
                <h2 className="mb-2.5 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white sm:text-[32px]">
                  {title}
                </h2>
              ) : null}
              {body ? (
                <div className="text-[15px] leading-relaxed text-white/80">
                  <Rich value={body} className="text-[15px] text-white/80" />
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
