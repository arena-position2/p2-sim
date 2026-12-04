"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { bool, clamp, color, num, rec, text, useInView, type AtomProps } from "../shared";

type Rgb = [number, number, number];

function parseHexRgb(hex: string, fallback: Rgb): Rgb {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0] + clean[0], 16);
    const g = Number.parseInt(clean[1] + clean[1], 16);
    const b = Number.parseInt(clean[2] + clean[2], 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  }
  if (clean.length >= 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  }
  return fallback;
}

function buildGaussianMatrix(n: number): number[][] {
  const half = (n - 1) / 2;
  const spread = Math.max(4, (n * n) / 14);
  const rows: number[][] = [];
  for (let r = 0; r < n; r += 1) {
    const row: number[] = [];
    for (let c = 0; c < n; c += 1) {
      const dx = c - half;
      const dy = r - half;
      row.push(Math.exp(-(dx * dx + dy * dy) / spread));
    }
    rows.push(row);
  }
  return rows;
}

function parseMatrix(value: unknown, fallbackGrid: number): number[][] {
  if (Array.isArray(value) && value.length >= 2 && Array.isArray(value[0]) && value[0].length >= 2) {
    const rows = value.slice(0, 32).map((row) =>
      Array.isArray(row) ? row.slice(0, 32).map((cell) => num(cell, 0)) : [],
    );
    const cols = Math.min(...rows.map((r) => r.length));
    if (cols >= 2) return rows.map((r) => r.slice(0, cols));
  }
  return buildGaussianMatrix(fallbackGrid);
}

export default function IsometricMesh({ props }: AtomProps<"isometric_mesh">) {
  const raw = rec(props);
  const grid = Math.round(clamp(num(props.grid, 16), 4, 32));
  const heightScale = clamp(num(props.height_scale, 1), 0.1, 4);
  const bg = color(props.bg, "#0d1117");
  const lowHex = color(props.colour_low, "#1e1b4b");
  const highHex = color(props.colour_high ?? raw.colour, "#818cf8");
  const canvasHeight = Math.round(clamp(num(props.height, 360), 180, 600));
  const label = text(raw.label);
  const initialAutoRotate = bool(props.auto_rotate, true);

  const [autoRotate, setAutoRotate] = useState(initialAutoRotate);
  const [everDragged, setEverDragged] = useState(false);
  const [wrapRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef<(() => void) | null>(null);
  const viewRef = useRef({ theta: 0.55, phi: 0.38, dragging: false, lastX: 0, lastY: 0 });

  const matrix = useMemo(() => parseMatrix(raw.matrix, grid), [raw.matrix, grid]);
  const lowRgb = useMemo(() => parseHexRgb(lowHex, [30, 27, 75]), [lowHex]);
  const highRgb = useMemo(() => parseHexRgb(highHex, [129, 140, 248]), [highHex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rows = matrix.length;
    const cols = matrix[0]?.length ?? 0;
    if (!rows || !cols) return;

    let vmin = Number.POSITIVE_INFINITY;
    let vmax = Number.NEGATIVE_INFINITY;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const v = matrix[r][c];
        if (v < vmin) vmin = v;
        if (v > vmax) vmax = v;
      }
    }
    const vrng = vmax - vmin || 1;
    const peakThreshold = vmin + vrng * 0.75;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hcol = (val: number, alpha: number) => {
      const t = clamp((val - vmin) / vrng, 0, 1);
      const r = Math.round(lowRgb[0] + t * (highRgb[0] - lowRgb[0]));
      const g = Math.round(lowRgb[1] + t * (highRgb[1] - lowRgb[1]));
      const b = Math.round(lowRgb[2] + t * (highRgb[2] - lowRgb[2]));
      return `rgba(${r},${g},${b},${alpha})`;
    };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(240, canvas.clientWidth || 600);
      const height = canvasHeight;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const { theta, phi } = viewRef.current;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const tileSize = Math.min(width * 0.68, height * 0.76) / Math.max(rows, cols);
      const hScale = tileSize * 2.8 * heightScale;

      const proj = (ci: number, ri: number, val: number) => {
        const x3 = (ci - (cols - 1) / 2) * tileSize;
        const y3 = ((val - vmin) / vrng) * hScale;
        const z3 = (ri - (rows - 1) / 2) * tileSize;
        const xr = x3 * cosT + z3 * sinT;
        const zr = -x3 * sinT + z3 * cosT;
        const yr = y3 * cosP - zr * sinP;
        return { sx: xr + width / 2, sy: -yr + height * 0.62 };
      };

      ctx.lineWidth = 0.9;
      for (let ri = 0; ri < rows; ri += 1) {
        ctx.beginPath();
        const p0 = proj(0, ri, matrix[ri][0]);
        ctx.moveTo(p0.sx, p0.sy);
        for (let ci = 1; ci < cols; ci += 1) {
          const p = proj(ci, ri, matrix[ri][ci]);
          ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = hcol(matrix[ri][Math.floor(cols / 2)], 0.65);
        ctx.stroke();
      }

      for (let ci = 0; ci < cols; ci += 1) {
        ctx.beginPath();
        const p0 = proj(ci, 0, matrix[0][ci]);
        ctx.moveTo(p0.sx, p0.sy);
        for (let ri = 1; ri < rows; ri += 1) {
          const p = proj(ci, ri, matrix[ri][ci]);
          ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = hcol(matrix[Math.floor(rows / 2)][ci], 0.65);
        ctx.stroke();
      }

      for (let ri = 0; ri < rows; ri += 1) {
        for (let ci = 0; ci < cols; ci += 1) {
          const v = matrix[ri][ci];
          if (v > peakThreshold) {
            const p = proj(ci, ri, v);
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = hcol(v, 0.95);
            ctx.fill();
          }
        }
      }
    };

    drawRef.current = draw;
    draw();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(draw) : null;
    ro?.observe(canvas);

    let rafId = 0;
    const tick = () => {
      if (autoRotate && !reducedMotion && inView && !document.hidden && !viewRef.current.dragging) {
        viewRef.current.theta += 0.004;
      }
      draw();
      if (autoRotate && !reducedMotion && inView) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (autoRotate && !reducedMotion && inView) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      drawRef.current = null;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [matrix, lowRgb, highRgb, canvasHeight, heightScale, autoRotate, inView]);

  return (
    <div
      ref={wrapRef}
      data-a2ui-motion
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] select-none"
      style={{ background: bg, height: canvasHeight }}
    >
      <canvas
        ref={canvasRef}
        aria-label={label ? `3D isometric mesh: ${label}` : "Interactive 3D isometric mesh"}
        className="block size-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          viewRef.current.dragging = true;
          viewRef.current.lastX = event.clientX;
          viewRef.current.lastY = event.clientY;
          setAutoRotate(false);
          setEverDragged(true);
        }}
        onPointerMove={(event) => {
          if (!viewRef.current.dragging) return;
          const dx = event.clientX - viewRef.current.lastX;
          const dy = event.clientY - viewRef.current.lastY;
          viewRef.current.theta += dx * 0.009;
          viewRef.current.phi = clamp(viewRef.current.phi - dy * 0.006, -0.05, 1.3);
          viewRef.current.lastX = event.clientX;
          viewRef.current.lastY = event.clientY;
          drawRef.current?.();
        }}
        onPointerUp={() => {
          viewRef.current.dragging = false;
        }}
        onPointerCancel={() => {
          viewRef.current.dragging = false;
        }}
      />
      {label ? (
        <div className="pointer-events-none absolute left-3.5 top-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/55">
          {label}
        </div>
      ) : null}
      <div className="absolute right-3 top-3 flex items-center gap-1.5">
        <button
          type="button"
          aria-label={autoRotate ? "Pause rotation" : "Resume rotation"}
          onClick={() => setAutoRotate((v) => !v)}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white/75 backdrop-blur-sm transition-colors hover:bg-black/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          {autoRotate ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
        </button>
        <button
          type="button"
          aria-label="Reset camera"
          onClick={() => {
            viewRef.current.theta = 0.55;
            viewRef.current.phi = 0.38;
            setAutoRotate(initialAutoRotate);
            drawRef.current?.();
          }}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white/75 backdrop-blur-sm transition-colors hover:bg-black/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          <RotateCcw aria-hidden className="size-3.5" />
        </button>
      </div>
      {!everDragged ? (
        <div className="pointer-events-none absolute bottom-2.5 right-3.5 text-[11px] text-white/35">Drag to rotate</div>
      ) : null}
    </div>
  );
}
