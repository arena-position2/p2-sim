"use client";

import { useEffect, useRef } from "react";
import { clamp, color, num, useInView, type AtomProps } from "../shared";

interface PlexusNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function CanvasPlexus({ props }: AtomProps<"canvas_plexus">) {
  const count = Math.round(clamp(num(props.count, 65), 8, 150));
  const colour = color(props.colour, "#6366f1");
  const speed = clamp(num(props.speed, 1), 0, 5);
  const maxDist = clamp(num(props.max_dist, 120), 30, 300);
  const bg = color(props.bg, "#0a0f1d");
  const height = Math.round(clamp(num(props.height, 360), 140, 680));
  const repulseRadius = clamp(num(props.repulse_radius, 90), 0, 250);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = Math.max(240, canvas.offsetWidth || 600);
    let h = height;

    const resize = () => {
      const nextW = Math.max(240, canvas.offsetWidth || 600);
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      width = nextW;
    };
    resize();

    const nodes: PlexusNode[] = Array.from({ length: count }, (_, i) => {
      const seed = (i + 1) * 1.6180339;
      return {
        x: ((seed * 137.5) % 1) * width,
        y: ((seed * 293.3) % 1) * h,
        vx: (Math.sin(seed * 11) * 0.65) * speed,
        vy: (Math.cos(seed * 17) * 0.65) * speed,
      };
    });

    const reducedMotion =
      typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const drawFrame = (advance: boolean) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, h);

      const pointer = pointerRef.current;
      if (advance) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) {
            n.vx *= -1;
            n.x = clamp(n.x, 0, width);
          }
          if (n.y < 0 || n.y > h) {
            n.vy *= -1;
            n.y = clamp(n.y, 0, h);
          }
          if (pointer && repulseRadius > 0) {
            const dx = n.x - pointer.x;
            const dy = n.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < repulseRadius && dist > 1) {
              const force = ((repulseRadius - dist) / repulseRadius) * 4;
              n.x = clamp(n.x + (dx / dist) * force, 0, width);
              n.y = clamp(n.y + (dy / dist) * force, 0, h);
            }
          }
        }
      }

      ctx.strokeStyle = colour;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < nodes.length - 1; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxDist) {
            ctx.globalAlpha = (1 - dist / maxDist) * 0.55;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = colour;
      ctx.globalAlpha = 0.85;
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    drawFrame(false);
    if (reducedMotion || !inView) return;

    let rafId = 0;
    const loop = () => {
      if (!document.hidden) drawFrame(true);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    const onResize = () => {
      resize();
      drawFrame(false);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [count, colour, speed, maxDist, bg, height, repulseRadius, inView]);

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className="min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)]"
      style={{ height, background: bg }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive particle plexus network"
        className="block size-full cursor-crosshair"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }}
        onPointerLeave={() => {
          pointerRef.current = null;
        }}
      />
    </div>
  );
}
