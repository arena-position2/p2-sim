"use client";

import { useEffect, useRef } from "react";
import { bool, clamp, color, list, num, Rich, text, useInView, type AtomProps } from "../shared";

function hexToRgbTuple(hex: string, fallback: string): string {
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const v = Number.parseInt(m[1], 16);
  return `${(v >> 16) & 255},${(v >> 8) & 255},${v & 255}`;
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);
  return lerp(
    lerp(lerp(n000, n100, ux), lerp(n010, n110, ux), uy),
    lerp(lerp(n001, n101, ux), lerp(n011, n111, ux), uy),
    uz,
  );
}

const DEFAULT_PALETTE = ["99,102,241", "168,85,247", "34,211,238"];
const DENSITY_MAP: Record<string, number> = { low: 260, normal: 500, high: 900 };
const SPEED_MAP: Record<string, number> = { slow: 0.6, normal: 1, fast: 1.6 };
const TRAIL_MAP: Record<string, number> = { short: 0.16, normal: 0.07, long: 0.035 };
const SIZE_MAP: Record<string, number> = { small: 0.5, normal: 0.78, large: 0.95 };

export default function OrbitMark({ props }: AtomProps<"orbit_mark">) {
  const title = text(props.title);
  const eyebrow = text(props.eyebrow);
  const body = text(props.body);
  const alignRaw = text(props.align, "left").toLowerCase();
  const align = alignRaw === "center" || alignRaw === "right" ? alignRaw : "left";
  const posRaw = text(props.mark_position, "center").toLowerCase();
  const markPos = posRaw === "left" || posRaw === "right" ? posRaw : "center";

  const bg = color(props.background, "#070a12");
  const bgRgb = hexToRgbTuple(bg, "7,10,18");
  const rawColors = list(props.colors)
    .slice(0, 4)
    .map((c) => hexToRgbTuple(text(c), ""))
    .filter(Boolean);
  const pal = rawColors.length > 0 ? rawColors : DEFAULT_PALETTE;
  const palKey = pal.join("|");

  const density = DENSITY_MAP[text(props.density, "normal").toLowerCase()] ?? 500;
  const speed = SPEED_MAP[text(props.speed, "normal").toLowerCase()] ?? 1;
  const trail = TRAIL_MAP[text(props.trail, "normal").toLowerCase()] ?? 0.07;
  const sizeFactor = SIZE_MAP[text(props.size, "normal").toLowerCase()] ?? 0.78;
  const showElectron = bool(props.electron, true);
  const interactive = bool(props.interactive, true);
  const height = clamp(Math.round(num(props.height, 360)), 200, 900);

  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = palKey.split("|");
    const p1 = palette[1] ?? palette[0];
    const rings = [
      { a: -0.5585, d: 1, c: Math.cos(-0.5585), s: Math.sin(-0.5585) },
      { a: 0.5585, d: -1, c: Math.cos(0.5585), s: Math.sin(0.5585) },
      { a: 1.5708, d: 1, c: Math.cos(1.5708), s: Math.sin(1.5708) },
    ];

    type Pt = { x: number; y: number; px: number; py: number; life: number; sv: number; ci: number };
    let pts: Pt[] = [];
    let W = 600;
    let H = height;
    let R = 120;
    let cx = 300;
    let cy = height / 2;
    let band = 20;
    let N = 0;
    let mx: number | null = null;
    let my: number | null = null;
    let t = 0;
    let raf = 0;

    const spawn = (p: Pt): Pt => {
      p.x = Math.random() * W;
      p.y = Math.random() * H;
      p.px = p.x;
      p.py = p.y;
      p.life = 120 + Math.random() * 240;
      p.sv = 0.7 + Math.random() * 0.6;
      p.ci = Math.floor(noise3(p.x * 0.002, p.y * 0.002, 7.3) * palette.length * 1.3) % palette.length;
      return p;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(240, rect.width || 600);
      H = Math.max(200, rect.height || height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * sizeFactor * 0.5;
      cx = W * (markPos === "left" ? 0.28 : markPos === "right" ? 0.72 : 0.5);
      cy = H * 0.5;
      band = R * 0.16;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      N = Math.round(density * Math.min(2, Math.max(0.35, (W * H) / 288000)));
      while (pts.length < N) {
        pts.push(spawn({ x: 0, y: 0, px: 0, py: 0, life: 0, sv: 1, ci: 0 }));
      }
      pts.length = N;
    };

    const step = () => {
      t += 0.004 * speed;
      const rx = R;
      const ry = R * 0.44;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(${bgRgb},${trail})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";

      for (let i = 0; i < N; i += 1) {
        const p = pts[i];
        p.px = p.x;
        p.py = p.y;
        const angle = noise3(p.x * 0.0034, p.y * 0.0034, t) * 12.566;
        let vx = Math.cos(angle);
        let vy = Math.sin(angle);
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < R * 0.16) {
          spawn(p);
          continue;
        }
        for (let j = 0; j < 3; j += 1) {
          const rg = rings[j];
          const lx = dx * rg.c + dy * rg.s;
          const ly = -dx * rg.s + dy * rg.c;
          const nr = Math.sqrt((lx * lx) / (rx * rx) + (ly * ly) / (ry * ry));
          const dd = (nr - 1) * (rx + ry) * 0.5;
          if (dd > -band && dd < band) {
            const w = 1 - Math.abs(dd) / band;
            const ph = Math.atan2(ly / ry, lx / rx);
            let tx = -rx * Math.sin(ph) * rg.d;
            let ty = ry * Math.cos(ph) * rg.d;
            const tl = Math.hypot(tx, ty) || 1;
            tx /= tl;
            ty /= tl;
            let px = lx / (rx * rx);
            let py = ly / (ry * ry);
            const pl = Math.hypot(px, py) || 1;
            px = (-px / pl) * (dd / band) * 0.8;
            py = (-py / pl) * (dd / band) * 0.8;
            const gx = (tx + px) * rg.c - (ty + py) * rg.s;
            const gy = (tx + px) * rg.s + (ty + py) * rg.c;
            vx = vx * (1 - w * 0.9) + gx * w * 1.4;
            vy = vy * (1 - w * 0.9) + gy * w * 1.4;
          }
        }
        if (interactive && mx !== null && my !== null) {
          const mdx = p.x - mx;
          const mdy = p.y - my;
          const md = Math.hypot(mdx, mdy);
          if (md < 140 && md > 0.5) {
            const f = (1 - md / 140) * 1.4;
            const ca = Math.cos(f);
            const sa = Math.sin(f);
            const nx = vx * ca - vy * sa;
            vy = vx * sa + vy * ca;
            vx = nx + (mdx / md) * f * 0.6;
            vy += (mdy / md) * f * 0.6;
          }
        }
        const mag = Math.hypot(vx, vy) || 1;
        const scale = (speed * 1.2 * p.sv) / mag;
        p.x += vx * scale;
        p.y += vy * scale;
        p.life -= 1;
        if (p.life < 0 || p.x < -2 || p.x > W + 2 || p.y < -2 || p.y > H + 2) {
          spawn(p);
        }
      }

      for (let ci = 0; ci < palette.length; ci += 1) {
        ctx.strokeStyle = `rgba(${palette[ci]},0.55)`;
        ctx.beginPath();
        for (let i = 0; i < N; i += 1) {
          const p = pts[i];
          if (p.ci !== ci || (p.px === p.x && p.py === p.y)) continue;
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55);
      grad.addColorStop(0, `rgba(${palette[0]},${0.7 * trail})`);
      grad.addColorStop(1, `rgba(${palette[0]},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = "source-over";
      for (let j = 0; j < 3; j += 1) {
        const rg = rings[j];
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rg.a, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${j === 1 ? p1 : palette[0]},${j === 2 ? 0.3 : 0.85})`;
        ctx.lineWidth = j === 2 ? 1.2 : 1.8;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${palette[0]})`;
      ctx.fill();

      if (showElectron) {
        const ph = t * 12;
        const lx = rx * Math.cos(ph);
        const ly = ry * Math.sin(ph);
        const rg = rings[0];
        const ex = cx + lx * rg.c - ly * rg.s;
        const ey = cy + lx * rg.s + ly * rg.c;
        ctx.beginPath();
        ctx.arc(ex, ey, Math.max(4, R * 0.1), 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${p1})`;
        ctx.fill();
      }
    };

    resize();

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      for (let k = 0; k < 40; k += 1) step();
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
        step();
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
  }, [bg, bgRgb, density, height, inView, interactive, markPos, palKey, showElectron, sizeFactor, speed, trail]);

  const hasOverlay = Boolean(eyebrow || title || body);
  const veil =
    align === "center"
      ? `radial-gradient(ellipse at center, rgba(${bgRgb},0.78) 0%, rgba(${bgRgb},0.3) 48%, rgba(${bgRgb},0) 78%)`
      : `linear-gradient(to ${align === "left" ? "right" : "left"}, rgba(${bgRgb},0.92) 0%, rgba(${bgRgb},0.55) 42%, rgba(${bgRgb},0) 72%)`;

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-white/10"
      style={{ height: `${height}px`, background: bg }}
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 block h-full w-full" />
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
            <div className={align === "center" ? "max-w-[82%]" : "max-w-[60%]"}>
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
