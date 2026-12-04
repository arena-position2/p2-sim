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

const MOTION_AMP: Record<string, number> = { subtle: 8, normal: 16, wild: 32 };
const SPEED_VAL: Record<string, number> = { slow: 0.5, normal: 1, fast: 1.8 };

interface Glyph {
  ch: string;
  x: number;
  y: number;
  i: number;
  ci: number;
}

export default function LivingType({ props }: AtomProps<"living_type">) {
  const lines = parseTypeLines(props.text, "A2UI");
  const font = pickFontStack(props.font);
  const weight = pickFontWeight(props.weight);
  const palette = parseTypePalette(props.colors);
  const bg = parseHex6(props.background, "#070a12");
  const height = clamp(Math.round(num(props.height, 240)), 160, 900);
  const interactive = bool(props.interactive, true);
  const amp = MOTION_AMP[text(props.motion, "normal").toLowerCase()] ?? 16;
  const spd = SPEED_VAL[text(props.speed, "normal").toLowerCase()] ?? 1;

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

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const activeLines = linesKey.split("\n");
    const activePal = palKey.split(",").map((hex) => ({ hex, rgb: hexToRgb(hex) }));

    let W = 0;
    let H = 0;
    let t = 0;
    let fs = 32;
    let glyphs: Glyph[] = [];
    let mx: number | null = null;
    let my: number | null = null;
    let raf = 0;
    let inView = true;
    let visible = typeof document === "undefined" || !document.hidden;

    const layout = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth || container.clientWidth || 600));
      const h = Math.max(1, Math.round(canvas.clientHeight || height));
      if (w === W && h === H) return;
      W = w;
      H = h;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fs = fitTextSize(ctx, activeLines, W * 0.84, H * 0.6, font, weight);
      ctx.font = `${weight} ${fs}px ${font}`;
      glyphs = [];
      const lh = fs * 1.15;
      const y0 = H / 2 - (lh * (activeLines.length - 1)) / 2;

      for (let li = 0; li < activeLines.length; li += 1) {
        const str = activeLines[li];
        const lineW = ctx.measureText(str).width;
        let x = W / 2 - lineW / 2;
        const y = y0 + li * lh;
        for (let i = 0; i < str.length; i += 1) {
          const ch = str.charAt(i);
          const cw = ctx.measureText(ch).width;
          glyphs.push({ ch, x: x + cw / 2, y, i: glyphs.length, ci: 0 });
          x += cw;
        }
      }
      for (const g of glyphs) {
        g.ci = Math.floor(Math.min(0.999, Math.max(0, g.x / Math.max(1, W))) * activePal.length);
      }
    };

    const draw = () => {
      if (W <= 0 || H <= 0) return;
      t += 0.0028 * spd;
      const tt = t * 4;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.font = `${weight} ${fs}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const g of glyphs) {
        if (g.ch === " ") continue;
        const n1 = noise3D(g.i * 0.35, tt, 3.1) - 0.5;
        const n2 = noise3D(g.i * 0.35, tt, 9.7) - 0.5;
        const n3 = noise3D(g.i * 0.35, tt, 5.5) - 0.5;
        let ox = reducedMotion ? 0 : n1 * amp * 0.6;
        let oy = reducedMotion ? 0 : n2 * amp * 1.2;
        const rot = reducedMotion ? 0 : n3 * amp * 0.005;
        let sc = reducedMotion ? 1 : 1 + n3 * amp * 0.004;

        if (!reducedMotion && mx !== null && my !== null) {
          const dx = mx - g.x;
          const dy = my - g.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 170 && d > 0.5) {
            const f = 1 - d / 170;
            ox += (dx / d) * f * amp;
            oy += (dy / d) * f * amp;
            sc += f * 0.22;
          }
        }
        ctx.save();
        ctx.translate(g.x + ox, g.y + oy);
        ctx.rotate(rot);
        ctx.scale(sc, sc);
        ctx.fillStyle = `rgb(${activePal[g.ci]?.rgb ?? "56,189,248"})`;
        ctx.fillText(g.ch, 0, 0);
        ctx.restore();
      }
    };

    layout();
    setCanvasReady(true);

    if (reducedMotion) {
      draw();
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
      resizeObserver = new ResizeObserver(() => layout());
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
  }, [linesKey, palKey, bg, font, weight, height, amp, spd, interactive]);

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
              className="max-w-full truncate text-[clamp(1.75rem,6vw,3.75rem)] leading-[1.15] tracking-tight text-transparent bg-clip-text"
              style={{ backgroundImage: gradient }}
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
