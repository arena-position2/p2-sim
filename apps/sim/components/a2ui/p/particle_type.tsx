"use client";

import { useEffect, useRef, useState } from "react";
import { bool, clamp, color, list, num, text, useInView, type AtomProps } from "../shared";

const DEFAULT_COLORS = ["#38bdf8", "#818cf8", "#f472b6"];

const FONT_STACK: Record<string, string> = {
  sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  display: "'Arial Black', system-ui, -apple-system, sans-serif",
};

const WEIGHT_MAP: Record<string, number> = {
  regular: 500,
  bold: 700,
  black: 900,
};

const DENSITY_CAP: Record<string, number> = {
  low: 1200,
  normal: 2400,
  high: 4200,
};

const DOT_RADIUS: Record<string, number> = {
  fine: 1.1,
  normal: 1.5,
  bold: 2.1,
};

type GlyphParticle = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  color: string;
};

export default function ParticleType({ props }: AtomProps<"particle_type">) {
  const rawText = text(props.text, "A2UI");
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 3);
  const displayLines = lines.length ? lines : ["A2UI"];
  const linesKey = displayLines.join("\n");

  const fontKey = text(props.font, "sans").trim().toLowerCase();
  const fontFamily = FONT_STACK[fontKey] ?? FONT_STACK.sans;
  const weightKey = text(props.weight, "black").trim().toLowerCase();
  const fontWeight = WEIGHT_MAP[weightKey] ?? 900;
  const densityKey = text(props.density, "normal").trim().toLowerCase();
  const cap = DENSITY_CAP[densityKey] ?? 2400;
  const dotKey = text(props.dot, "normal").trim().toLowerCase();
  const dotRadius = DOT_RADIUS[dotKey] ?? 1.5;
  const bg = color(props.background, "#070a12");
  const height = clamp(Math.round(num(props.height, 320)), 160, 900);
  const interactive = bool(props.interactive, true);

  const rawColors = list(props.colors)
    .map((c) => color(c, ""))
    .filter(Boolean)
    .slice(0, 4);
  const palette = rawColors.length ? rawColors : DEFAULT_COLORS;
  const paletteKey = palette.join("|");

  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: -9999, y: -9999, active: false });
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colors = paletteKey.split("|");
    const textLines = linesKey.split("\n");
    let particles: GlyphParticle[] = [];
    let width = 0;
    let h = 0;
    let raf = 0;

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = h;
      const octx = off.getContext("2d");
      if (!octx) return;

      const maxChars = Math.max(1, ...textLines.map((l) => l.length));
      const padX = Math.max(24, width * 0.08);
      const padY = Math.max(20, h * 0.14);
      const availW = Math.max(60, width - padX * 2);
      const availH = Math.max(40, h - padY * 2);
      let fontSize = Math.min(availH / (textLines.length * 1.15), (availW / maxChars) * 1.65);
      fontSize = clamp(Math.floor(fontSize), 20, 180);

      octx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      const widest = Math.max(1, ...textLines.map((l) => octx.measureText(l).width));
      if (widest > availW) {
        fontSize = Math.max(16, Math.floor((fontSize * availW) / widest));
        octx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      }

      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#ffffff";
      const lineH = fontSize * 1.12;
      const startY = h / 2 - ((textLines.length - 1) * lineH) / 2;
      textLines.forEach((line, idx) => {
        octx.fillText(line, width / 2, startY + idx * lineH);
      });

      const img = octx.getImageData(0, 0, width, h).data;
      const hits: Array<[number, number]> = [];
      const coarse = Math.max(2, Math.floor(Math.sqrt((width * h) / (cap * 6))));
      for (let y = 0; y < h; y += coarse) {
        for (let x = 0; x < width; x += coarse) {
          if (img[(y * width + x) * 4 + 3] > 128) hits.push([x, y]);
        }
      }

      const stride = Math.max(1, Math.ceil(hits.length / cap));
      const next: GlyphParticle[] = [];
      for (let i = 0; i < hits.length; i += stride) {
        const [tx, ty] = hits[i];
        const ratio = clamp(tx / Math.max(1, width), 0, 0.9999);
        const col = colors[Math.floor(ratio * colors.length)] ?? DEFAULT_COLORS[0];
        next.push({
          x: reduced ? tx : Math.random() * width,
          y: reduced ? ty : Math.random() * h,
          tx,
          ty,
          vx: 0,
          vy: 0,
          color: col,
        });
      }
      particles = next;
    };

    const drawFrame = () => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, h);
      const ptr = pointerRef.current;
      const repelR = 84;

      for (const p of particles) {
        if (!reduced) {
          p.vx += (p.tx - p.x) * 0.08;
          p.vy += (p.ty - p.y) * 0.08;
          if (interactive && ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.1 && distSq < repelR * repelR) {
              const dist = Math.sqrt(distSq);
              const force = ((repelR - dist) / repelR) * 7.5;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    buildParticles();
    drawFrame();
    setCanvasReady(true);

    if (reduced || !inView) return;

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(buildParticles) : null;
    ro?.observe(canvas);

    const loop = () => {
      if (!document.hidden) drawFrame();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [bg, cap, dotRadius, fontFamily, fontWeight, inView, interactive, linesKey, paletteKey]);

  const gradientCss =
    palette.length === 1 ? palette[0] : `linear-gradient(90deg, ${palette.join(", ")})`;

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      onMouseMove={(e) => {
        if (!interactive) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative flex min-w-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)]"
      style={{ height, backgroundColor: bg }}
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
      <div
        className={canvasReady ? "sr-only" : "relative z-10 select-text px-6 text-center"}
        style={{
          fontFamily,
          fontWeight,
          fontSize: "clamp(1.75rem, 5vw, 3.5rem)",
          lineHeight: 1.12,
          backgroundImage: gradientCss,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {displayLines.map((line, idx) => (
          <div key={idx}>{line}</div>
        ))}
      </div>
    </div>
  );
}
