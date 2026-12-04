"use client";

import { useEffect, useRef } from "react";
import { bool, clamp, num, Rich, text, type AtomProps } from "../shared";

const DEFAULT_PALETTE = ["56,189,248", "129,140,248", "244,114,182"];
const HEX6 = /^#[0-9a-f]{6}$/i;

const DENSITY_MAP: Record<string, number> = { low: 350, normal: 650, high: 1100 };
const SPEED_MAP: Record<string, number> = { slow: 0.6, normal: 1, fast: 1.6 };
const TRAIL_MAP: Record<string, number> = { short: 0.16, normal: 0.07, long: 0.035 };
const SCALE_MAP: Record<string, number> = { fine: 0.006, normal: 0.0034, broad: 0.0019 };

function parseHex6(value: unknown, fallback: string): string {
  const raw = text(value).trim();
  return HEX6.test(raw) ? raw.toLowerCase() : fallback;
}

function hexToRgb(hex: string): string {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

function parsePalette(colors: unknown): string[] {
  if (!Array.isArray(colors)) return DEFAULT_PALETTE;
  const out: string[] = [];
  for (const item of colors) {
    if (out.length >= 4) break;
    const raw = text(item).trim();
    if (HEX6.test(raw)) out.push(hexToRgb(raw.toLowerCase()));
  }
  return out.length ? out : DEFAULT_PALETTE;
}

// Seeded 3D value noise matching the source canvas kit.
const PERM = (() => {
  const p = new Uint8Array(512);
  for (let i = 0; i < 256; i += 1) p[i] = i;
  let s = 1337;
  for (let i = 255; i > 0; i -= 1) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 256; i += 1) p[i + 256] = p[i];
  return p;
})();

function hash3(x: number, y: number, z: number): number {
  return PERM[(PERM[(PERM[x & 255] + y) & 255] + z) & 255] / 255;
}

function fade(v: number): number {
  return v * v * (3 - 2 * v);
}

function lerp(a: number, b: number, v: number): number {
  return a + (b - a) * v;
}

function noise3(x: number, y: number, z: number): number {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const Z = Math.floor(z);
  const xf = x - X;
  const yf = y - Y;
  const zf = z - Z;
  const u = fade(xf);
  const v = fade(yf);
  const w = fade(zf);
  return lerp(
    lerp(
      lerp(hash3(X, Y, Z), hash3(X + 1, Y, Z), u),
      lerp(hash3(X, Y + 1, Z), hash3(X + 1, Y + 1, Z), u),
      v,
    ),
    lerp(
      lerp(hash3(X, Y, Z + 1), hash3(X + 1, Y, Z + 1), u),
      lerp(hash3(X, Y + 1, Z + 1), hash3(X + 1, Y + 1, Z + 1), u),
      v,
    ),
    w,
  );
}

interface StreamParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  life: number;
  sv: number;
  ci: number;
}

export default function FlowField({ props }: AtomProps<"flow_field">) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const bg = parseHex6(props.background, "#070a12");
  const bgRgb = hexToRgb(bg);
  const palette = parsePalette(props.colors);
  const paletteKey = palette.join("|");

  const densityKey = text(props.density, "normal").toLowerCase();
  const speedKey = text(props.speed, "normal").toLowerCase();
  const trailKey = text(props.trail, "normal").toLowerCase();
  const scaleKey = text(props.scale, "normal").toLowerCase();
  const focusRaw = text(props.focus, "right").toLowerCase();
  const alignRaw = text(props.align, "left").toLowerCase();

  const baseCount = DENSITY_MAP[densityKey] ?? DENSITY_MAP.normal;
  const speed = SPEED_MAP[speedKey] ?? SPEED_MAP.normal;
  const trail = TRAIL_MAP[trailKey] ?? TRAIL_MAP.normal;
  const fieldScale = SCALE_MAP[scaleKey] ?? SCALE_MAP.normal;
  const focus = focusRaw === "left" || focusRaw === "center" || focusRaw === "none" ? focusRaw : "right";
  const align = alignRaw === "center" || alignRaw === "right" ? alignRaw : "left";
  const height = clamp(Math.round(num(props.height, 360)), 200, 900);
  const interactive = bool(props.interactive, true);

  const eyebrow = text(props.eyebrow);
  const title = text(props.title);
  const body = text(props.body);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const pal = paletteKey.split("|");
    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d", reducedMotion ? { willReadFrequently: true } : undefined);
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let heightPx = 0;
    let t = 0;
    let mx: number | null = null;
    let my: number | null = null;
    let fx = 0;
    let fy = 0;
    let fr = 0;
    let count = 0;
    const pts: StreamParticle[] = [];

    const updateFocus = () => {
      if (focus === "none") {
        fr = 0;
        return;
      }
      fx = width * (focus === "left" ? 0.26 : focus === "center" ? 0.5 : 0.74);
      fy = heightPx * 0.5;
      fr = Math.min(width, heightPx) * 0.11;
    };

    const spawn = (p: StreamParticle): StreamParticle => {
      p.x = Math.random() * width;
      p.y = Math.random() * heightPx;
      p.px = p.x;
      p.py = p.y;
      p.life = 90 + Math.random() * 180;
      p.sv = 0.7 + Math.random() * 0.6;
      p.ci = Math.floor(noise3(p.x * fieldScale * 0.6, p.y * fieldScale * 0.6, 7.3) * pal.length * 1.3) % pal.length;
      return p;
    };

    const init = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, heightPx);
      updateFocus();
      count = Math.min(1600, Math.round(baseCount * Math.min(2, Math.max(0.35, (width * heightPx) / 288000))));
      while (pts.length < count) {
        pts.push(spawn({ x: 0, y: 0, px: 0, py: 0, life: 0, sv: 1, ci: 0 }));
      }
      pts.length = count;
    };

    const draw = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(${bgRgb},${trail})`;
      ctx.fillRect(0, 0, width, heightPx);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";

      for (let i = 0; i < count; i += 1) {
        const p = pts[i];
        p.px = p.x;
        p.py = p.y;
        const a = noise3(p.x * fieldScale, p.y * fieldScale, t) * 12.566;
        let vx = Math.cos(a);
        let vy = Math.sin(a);

        if (fr > 0) {
          const dx = fx - p.x;
          const dy = fy - p.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < fr * 0.35) {
            spawn(p);
            continue;
          }
          const pull = 0.22 + 0.5 * Math.max(0, 1 - d / (fr * 4));
          vx += (dx / d) * pull;
          vy += (dy / d) * pull;
        }

        if (mx !== null && my !== null) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140 && d > 0.5) {
            const f = (1 - d / 140) * 1.4;
            const ca = Math.cos(f);
            const sa = Math.sin(f);
            const nx = vx * ca - vy * sa;
            vy = vx * sa + vy * ca;
            vx = nx + (dx / d) * f * 0.6;
            vy += (dy / d) * f * 0.6;
          }
        }

        const mag = Math.sqrt(vx * vx + vy * vy) || 1;
        const stepLen = (speed * 1.25 * p.sv) / mag;
        p.x += vx * stepLen;
        p.y += vy * stepLen;

        p.life -= 1;
        if (p.life < 0 || p.x < -2 || p.x > width + 2 || p.y < -2 || p.y > heightPx + 2) {
          spawn(p);
        }
      }

      for (let ci = 0; ci < pal.length; ci += 1) {
        ctx.strokeStyle = `rgba(${pal[ci]},0.55)`;
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          const p = pts[i];
          if (p.ci !== ci || (p.px === p.x && p.py === p.y)) continue;
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      if (fr > 0) {
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr * 2.2);
        g.addColorStop(0, `rgba(${pal[0]},${0.5 * trail})`);
        g.addColorStop(0.35, `rgba(${pal[0]},${0.12 * trail})`);
        g.addColorStop(1, `rgba(${pal[0]},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, fr * 2.2, 0, 6.2832);
        ctx.fill();
      }
    };

    const resize = () => {
      const w = canvas.clientWidth || 600;
      const h = canvas.clientHeight || height;
      if (w === width && h === heightPx) return;
      width = w;
      heightPx = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    };

    const step = () => {
      t += 0.0028 * speed;
      draw();
    };

    resize();

    if (reducedMotion) {
      for (let i = 0; i < 220; i += 1) step();
      return;
    }

    let raf = 0;
    let visible = true;

    const loop = () => {
      if (!visible || document.hidden) {
        raf = 0;
        return;
      }
      step();
      raf = requestAnimationFrame(loop);
    };

    const startIfNeeded = () => {
      if (visible && !document.hidden && !raf) {
        raf = requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      mx = null;
      my = null;
    };

    const onVisibilityChange = () => {
      if (!document.hidden) startIfNeeded();
    };

    if (interactive) {
      wrap.addEventListener("pointermove", onPointerMove);
      wrap.addEventListener("pointerleave", onPointerLeave);
    }
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) startIfNeeded();
      });
      observer.observe(canvas);
    }

    raf = requestAnimationFrame(loop);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (interactive) {
        wrap.removeEventListener("pointermove", onPointerMove);
        wrap.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [baseCount, bg, bgRgb, fieldScale, focus, height, interactive, paletteKey, speed, trail]);

  const hasCopy = Boolean(eyebrow || title || body);
  const veil =
    align === "center"
      ? `radial-gradient(ellipse at center, rgba(${bgRgb},0.75) 0%, rgba(${bgRgb},0.25) 45%, rgba(${bgRgb},0) 75%)`
      : `linear-gradient(to ${align === "left" ? "right" : "left"}, rgba(${bgRgb},0.92) 0%, rgba(${bgRgb},0.55) 38%, rgba(${bgRgb},0) 68%)`;

  const focusX = focus === "left" ? "26%" : focus === "center" ? "50%" : "74%";
  const ssrGlow =
    focus !== "none"
      ? `radial-gradient(circle at ${focusX} 50%, rgba(${palette[0]},0.22) 0%, rgba(${palette[1] ?? palette[0]},0.08) 32%, transparent 65%)`
      : undefined;

  return (
    <section
      ref={wrapRef}
      data-a2ui-motion
      className="relative min-w-0 overflow-hidden rounded-2xl border border-white/10"
      style={{ height: `${height}px`, backgroundColor: bg, backgroundImage: ssrGlow }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />
      {hasCopy ? (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: veil }} />
          <div
            className={`pointer-events-none absolute inset-0 flex flex-col justify-center p-6 sm:p-10 ${
              align === "center" ? "items-center text-center" : align === "right" ? "items-end text-right" : "items-start text-left"
            }`}
          >
            <div className={align === "center" ? "max-w-[80%]" : "max-w-full sm:max-w-[58%]"}>
              {eyebrow ? (
                <div
                  className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: `rgb(${palette[0]})` }}
                >
                  {eyebrow}
                </div>
              ) : null}
              {title ? (
                <h2 className="mb-3 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white sm:text-[32px]">
                  {title}
                </h2>
              ) : null}
              {body ? <Rich value={body} className="text-[15px] leading-relaxed text-white/80" /> : null}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
