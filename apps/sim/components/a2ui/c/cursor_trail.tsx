"use client";

import { useEffect, useRef } from "react";
import { clamp, color, num, useInView, type AtomProps } from "../shared";

export default function CursorTrail({ props }: AtomProps<"cursor_trail">) {
  const accent = color(props.colour ?? props.color ?? props.accent, "#6366f1");
  const count = clamp(Math.round(num(props.length, 16)), 3, 40);
  const size = clamp(Math.round(num(props.size, 10)), 4, 32);
  const speed = clamp(num(props.speed, 0.35), 0.05, 0.95);
  const height = clamp(Math.round(num(props.height, 200)), 120, 440);

  const [inViewRef, inView] = useInView<HTMLDivElement>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !inView) return;

    const rect = stage.getBoundingClientRect();
    const w = rect.width || 300;
    const h = rect.height || height;
    const pts = Array.from({ length: count }, (_, i) => {
      const t = count > 1 ? i / (count - 1) : 0;
      return {
        x: w * (0.65 - t * 0.3),
        y: h * 0.5 + Math.sin(t * Math.PI * 1.5) * (h * 0.16),
      };
    });

    const paint = () => {
      for (let i = 0; i < count; i += 1) {
        const el = dotRefs.current[i];
        if (el) {
          el.style.left = `${pts[i].x.toFixed(1)}px`;
          el.style.top = `${pts[i].y.toFixed(1)}px`;
        }
      }
    };
    paint();

    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onMove = (event: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      pointerRef.current = { x: event.clientX - r.left, y: event.clientY - r.top, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    let frame = 0;
    const loop = () => {
      if (pointerRef.current.active) {
        pts[0].x += (pointerRef.current.x - pts[0].x) * speed;
        pts[0].y += (pointerRef.current.y - pts[0].y) * speed;
        for (let i = 1; i < count; i += 1) {
          pts[i].x += (pts[i - 1].x - pts[i].x) * speed;
          pts[i].y += (pts[i - 1].y - pts[i].y) * speed;
        }
        paint();
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [count, height, inView, speed]);

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        inViewRef.current = node;
      }}
      data-a2ui-motion
      className="relative flex w-full cursor-crosshair items-center justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#0b1020] select-none"
      style={{ height }}
    >
      {Array.from({ length: count }, (_, i) => {
        const scale = 1 - (i / count) * 0.7;
        const opacity = 1 - (i / count) * 0.85;
        const dotSize = Math.max(2, size * scale);
        const t = count > 1 ? i / (count - 1) : 0;
        return (
          <div
            key={i}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full will-change-[left,top]"
            style={{
              width: dotSize,
              height: dotSize,
              background: accent,
              opacity,
              left: `${65 - t * 30}%`,
              top: `${50 + Math.sin(t * Math.PI * 1.5) * 16}%`,
            }}
          />
        );
      })}
      <span className="relative z-10 text-[12px] font-medium tracking-[0.06em] uppercase text-white/45">
        Move cursor to draw trail
      </span>
    </div>
  );
}
