"use client";

import { useEffect, useRef, useState } from "react";
import { bool, clamp, num, text, type AtomProps } from "../shared";
import {
  fitTextSize,
  hexToRgb,
  noise3D,
  parseHex6,
  parseTypeLines,
  parseTypePalette,
  pickFontStack,
  pickFontWeight,
} from "./_hl3-canvas-type";

const DENSITY_PER: Record<string, number> = { low: 220, normal: 120, high: 70 };
const SPEED_VAL: Record<string, number> = { slow: 0.5, normal: 0.9, fast: 1.5 };
const TRAIL_VAL: Record<string, number> = { short: 0.16, normal: 0.07, long: 0.035 };
const SCALE_VAL: Record<string, number> = { fine: 0.012, normal: 0.006, broad: 0.003 };

interface Particle {
  x: number;
  y: number;
  px: number;
  py: number;
  life: number;
  sv: number;
  ci: number;
}

export default function LightType({ props }: AtomProps<"light_type">) {
  const lines = parseTypeLines(props.text, "A2UI");
  const font = pickFontStack(props.font);
  const weight = pickFontWeight(props.weight);
  const palette = parseTypePalette(props.colors);
  const bg = parseHex6(props.background, "#070a12");
  const bgRgb = hexToRgb(bg);
  const height = clamp(Math.round(num(props.height, 320)), 160, 900);
  const interactive = bool(props.interactive, true);
  const glow = bool(props.glow, true);

  const per = DENSITY_PER[text(props.density, "normal").toLowerCase()] ?? 120;
  const spd = SPEED_VAL[text(props.speed, "normal").toLowerCase()] ?? 0.9;
  const trail = TRAIL_VAL[text(props.trail, "normal").toLowerCase()] ?? 0.07;
  const sc = SCALE_VAL[text(props.scale, "normal").toLowerCase()] ?? 0.006;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const linesKey = lines.join("\n");
  const palKey = palette.map((p) => p.hex).join(",");

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === "undefined") return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d", reducedMotion ? { willReadFrequently: true } : undefined);
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const activeLines = linesKey.split("\n");
    const activePal = palKey.split(",").map((hex) => ({ hex, rgb: hexToRgb(hex) }));

    let W = 0;
    let H = 0;
    let t = 0;
    let mx: number | null = null;
    let my: number | null = null;
    let mask = new Uint8Array(0);
    let pts: Particle[] = [];
    let N = 0;
    let fc: HTMLCanvasElement | null = null;
    let fx: CanvasRenderingContext2D | null = null;
    let raf = 0;
    let inView = true;
    let visible = typeof document === "undefined" || !document.hidden;

    const drawText = (target: CanvasRenderingContext2D, w: number, h: number) => {
      const fs = fitTextSize(target, activeLines, w * 0.86, h * 0.72, font, weight);
      target.font = `${weight} ${fs}px ${font}`;
      target.textAlign = "center";
      target.textBaseline = "middle";
      const lh = fs * 1.1;
      const y0 = h / 2 - (lh * (activeLines.length - 1)) / 2;
      for (let i = 0; i < activeLines.length; i += 1) {
        target.fillText(activeLines[i], w / 2, y0 + i * lh);
      }
    };

    const spawn = (p: Particle): Particle => {
      let tries = 0;
      do {
        p.x = Math.random() * W;
        p.y = Math.random() * H;
        tries += 1;
      } while (tries < 40 && !mask[Math.floor(p.y) * W + Math.floor(p.x)]);
      p.px = p.x;
      p.py = p.y;
      p.life = 60 + Math.random() * 140;
      p.sv = 0.6 + Math.random() * 0.7;
      p.ci = Math.floor(Math.min(0.999, p.x / Math.max(1, W)) * activePal.length);
      return p;
    };

    const init = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth || container.clientWidth || 600));
      const h = Math.max(1, Math.round(canvas.clientHeight || height));
      if (w === W && h === H) return;
      W = w;
      H = h;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const oc = document.createElement("canvas");
      oc.width = W;
      oc.height = H;
      const o = oc.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.fillStyle = "#fff";
      drawText(o, W, H);
      const imgData = o.getImageData(0, 0, W, H).data;
      mask = new Uint8Array(W * H);
      let on = 0;
      for (let i = 0; i < W * H; i += 1) {
        if (imgData[i * 4 + 3] > 100) {
          mask[i] = 1;
          on += 1;
        }
      }

      fc = document.createElement("canvas");
      fc.width = canvas.width;
      fc.height = canvas.height;
      fx = fc.getContext("2d", reducedMotion ? { willReadFrequently: true } : undefined);
      if (!fx) return;
      fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx.fillStyle = bg;
      fx.fillRect(0, 0, W, H);

      N = Math.min(3000, Math.max(40, Math.round(on / per)));
      pts = [];
      for (let j = 0; j < N; j += 1) {
        pts.push(spawn({ x: 0, y: 0, px: 0, py: 0, life: 0, sv: 1, ci: 0 }));
      }
    };

    const draw = () => {
      if (!fx || !fc || W <= 0 || H <= 0) return;
      t += 0.0028 * spd;

      fx.globalCompositeOperation = "source-over";
      fx.fillStyle = `rgba(${bgRgb},${trail})`;
      fx.fillRect(0, 0, W, H);

      fx.globalCompositeOperation = "lighter";
      fx.lineWidth = 1.2;
      fx.lineCap = "round";

      for (let i = 0; i < N; i += 1) {
        const p = pts[i];
        p.px = p.x;
        p.py = p.y;
        const a = noise3D(p.x * sc, p.y * sc, t) * 12.566;
        let vx = Math.cos(a);
        let vy = Math.sin(a);
        if (mx !== null && my !== null) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120 && d > 0.5) {
            const f = (1 - d / 120) * 1.3;
            const ca = Math.cos(f);
            const sa = Math.sin(f);
            const nx = vx * ca - vy * sa;
            vy = vx * sa + vy * ca;
            vx = nx;
          }
        }
        p.x += vx * spd * p.sv;
        p.y += vy * spd * p.sv;
        p.life -= 1;
        if (p.life < 0 || p.x < 0 || p.y < 0 || p.x >= W || p.y >= H || !mask[Math.floor(p.y) * W + Math.floor(p.x)]) {
          spawn(p);
        }
      }

      for (let ci = 0; ci < activePal.length; ci += 1) {
        fx.strokeStyle = `rgba(${activePal[ci].rgb},0.7)`;
        fx.beginPath();
        for (let i = 0; i < N; i += 1) {
          const p = pts[i];
          if (p.ci !== ci || (p.px === p.x && p.py === p.y)) continue;
          fx.moveTo(p.px, p.py);
          fx.lineTo(p.x, p.y);
        }
        fx.stroke();
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = "#fff";
      drawText(ctx, W, H);
      ctx.globalCompositeOperation = "source-in";
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(fc, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.globalCompositeOperation = "destination-over";
      if (glow && activePal[0]) {
        ctx.save();
        ctx.shadowColor = `rgba(${activePal[0].rgb},0.6)`;
        ctx.shadowBlur = 30;
        ctx.fillStyle = `rgba(${activePal[0].rgb},0.1)`;
        drawText(ctx, W, H);
        ctx.restore();
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    };

    init();
    setCanvasReady(true);

    if (reducedMotion) {
      for (let i = 0; i < 120; i += 1) draw();
      return;
    }

    const loop = () => {
      if (!inView || !visible) {
        raf = 0;
        return;
      }
      draw();
      raf = window.requestAnimationFrame(loop);
    };

    const startIfReady = () => {
      if (inView && visible && !raf) raf = window.requestAnimationFrame(loop);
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

    if (interactive) {
      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerleave", onPointerLeave);
    }

    const onVisibility = () => {
      visible = !document.hidden;
      startIfReady();
    };
    document.addEventListener("visibilitychange", onVisibility);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => init());
      resizeObserver.observe(container);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        startIfReady();
      });
      intersectionObserver.observe(canvas);
    }

    raf = window.requestAnimationFrame(loop);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (interactive) {
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerleave", onPointerLeave);
      }
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, [linesKey, palKey, bg, bgRgb, font, weight, height, per, spd, trail, sc, glow, interactive]);

  const gradient = `linear-gradient(90deg, ${palette.map((p) => p.hex).join(", ")})`;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)]"
      style={{ height, background: bg }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block size-full"
      />
      {!canvasReady ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center select-none"
          style={{ fontFamily: font, fontWeight: Number(weight) }}
        >
          {lines.map((line, i) => (
            <div
              key={i}
              className="max-w-full truncate text-[clamp(2rem,7vw,4.5rem)] leading-[1.1] tracking-tight text-transparent bg-clip-text"
              style={{
                backgroundImage: gradient,
                filter: glow ? `drop-shadow(0 0 24px rgba(${palette[0].rgb}, 0.5))` : undefined,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      ) : null}
      <span className="sr-only">{lines.join(" ")}</span>
    </div>
  );
}
