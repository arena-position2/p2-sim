"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PartyPopper } from "lucide-react";
import { clamp, color, list, num, text, type AtomProps } from "../shared";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  fill: string;
};

const DEFAULT_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#0ea5e9", "#f472b6"];

export default function ConfettiBurst({ props, emit }: AtomProps<"confetti_burst">) {
  const trigger = text(props.trigger, "button").toLowerCase();
  const label = text(props.label, "Celebrate!");
  const count = clamp(Math.round(num(props.count, 80)), 12, 160);
  const duration = clamp(Math.round(num(props.duration, 2000)), 500, 6000);
  const accent = color(props.accent, "var(--aurora-accent)");

  const palette = useMemo(() => {
    const raw = list(props.colors)
      .map((c) => color(c, ""))
      .filter(Boolean);
    return raw.length ? raw : DEFAULT_COLORS;
  }, [props.colors]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [burstCount, setBurstCount] = useState(0);

  const launch = useCallback(() => {
    if (typeof window === "undefined") return;
    setBurstCount((c) => c + 1);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(240, rect.width || 320);
    const height = Math.max(160, rect.height || 200);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width / 2;
    const originY = height * 0.55;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      const speed = 3 + Math.random() * 7;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 5 + Math.random() * 5,
        h: 7 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        fill: palette[i % palette.length] ?? DEFAULT_COLORS[0],
      };
    });

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.vy += 0.22;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;

        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - progress * progress);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.fill;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [count, duration, palette]);

  useEffect(() => {
    if (trigger === "load") {
      launch();
    }
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [trigger, launch]);

  return (
    <div data-a2ui-motion className="relative flex min-h-[120px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-6 text-center">
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      <button
        type="button"
        onClick={() => {
          launch();
          emit("press");
        }}
        style={{ background: accent }}
        className="relative z-10 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-white shadow-sm transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
      >
        <PartyPopper className="size-4" aria-hidden />
        <span>{label}</span>
      </button>
      {burstCount > 0 ? (
        <span className="relative z-10 mt-2 text-[11px] font-medium text-[var(--aurora-text3)]">
          {burstCount === 1 ? "Celebrated!" : `Celebrated ${burstCount}×`}
        </span>
      ) : null}
    </div>
  );
}
