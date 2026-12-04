"use client";

import { useEffect, useRef } from "react";
import { clamp, color, num, text, useInView, type AtomProps } from "../shared";

export default function GeoContourWaves({ props }: AtomProps<"geo_contour_waves">) {
  const title = text(props.title, "ATMOSPHERIC FRONT MATRIX");
  const accent = color(props.color, "#a78bfa");
  const bands = clamp(Math.round(num(props.intensity, 4)), 1, 8);
  const height = clamp(Math.round(num(props.height, 350)), 180, 720);

  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let offset = 0;
    let panX = 0;
    let panY = 0;
    let vx = 0;
    let vy = 0;
    let dragging = false;
    let lx = 0;
    let ly = 0;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.round(rect.width || 640));
      const h = Math.max(180, Math.round(rect.height || height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      vx = e.clientX - lx;
      vy = e.clientY - ly;
      panX += vx;
      panY += vy;
      lx = e.clientX;
      ly = e.clientY;
      if (reducedMotion) draw(false);
    };
    const onPointerUp = () => {
      dragging = false;
      canvas.style.cursor = "grab";
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const draw = (advance: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width || 640);
      const h = Math.max(180, rect.height || height);
      ctx.clearRect(0, 0, w, h);

      if (advance) {
        if (!dragging) {
          panX += vx;
          panY += vy;
          vx *= 0.94;
          vy *= 0.94;
        }
        offset += 0.012;
      }

      // Subtle background grid
      ctx.strokeStyle = "rgba(255,255,255,0.035)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      ctx.lineWidth = 1.6;
      const totalRows = Math.max(bands * 2, 6);
      for (let k = 0; k < totalRows; k += 1) {
        const ratio = k / Math.max(1, totalRows - 1);
        ctx.globalAlpha = 0.2 + (1 - ratio) * 0.72;
        ctx.strokeStyle = accent;
        ctx.beginPath();
        const baseY = h * (0.22 + ratio * 0.56) + panY * 0.18;
        for (let x = 0; x <= w; x += 6) {
          const y =
            baseY +
            Math.sin(x * 0.008 + offset + k * 0.42 + panX * 0.005) * (28 + bands * 2.5) +
            Math.cos(x * 0.015 - offset * 1.15 + panY * 0.004 + k * 0.2) * 13;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      if (document.visibilityState !== "hidden" && inView) {
        draw(true);
      }
      rafId = requestAnimationFrame(tick);
    };

    draw(false);
    if (!reducedMotion) rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }, [accent, bands, height, inView]);

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#070714] font-mono select-none shadow-[var(--aurora-shadow)]"
      style={{ height }}
    >
      <canvas
        ref={canvasRef}
        aria-label={`${title} animated isobaric contour waves`}
        className="block size-full cursor-grab touch-none"
      />
      <div
        className="pointer-events-none absolute top-3.5 left-4 text-[11px] font-bold tracking-[0.12em] uppercase"
        style={{ color: accent }}
      >
        {title}
      </div>
      <div
        className="pointer-events-none absolute bottom-3.5 left-4 text-[11px] tracking-[0.06em] opacity-70"
        style={{ color: accent }}
      >
        ISOBARIC WAVE SCALAR FIELD · {bands} BAND{bands === 1 ? "" : "S"} · DRAG TO PAN
      </div>
    </div>
  );
}
