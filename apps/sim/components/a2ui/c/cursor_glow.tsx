"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { clamp, color, num, text, useInView, type AtomProps } from "../shared";

const BLEND_MODES: Record<string, CSSProperties["mixBlendMode"]> = {
  screen: "screen",
  normal: "normal",
  multiply: "multiply",
  overlay: "overlay",
  lighten: "lighten",
  "color-dodge": "color-dodge",
  "plus-lighter": "plus-lighter",
};

export default function CursorGlow({ props }: AtomProps<"cursor_glow">) {
  const accent = color(props.colour ?? props.color ?? props.accent, "#6366f1");
  const size = clamp(Math.round(num(props.size, 380)), 80, 720);
  const opacity = clamp(num(props.opacity, 0.24), 0.04, 1);
  const speed = clamp(num(props.speed, 0.1), 0.02, 1);
  const blend = BLEND_MODES[text(props.blend, "screen").toLowerCase()] ?? "screen";
  const height = clamp(Math.round(num(props.height, 220)), 120, 480);

  const [inViewRef, inView] = useInView<HTMLDivElement>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const orbRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const posRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const orb = orbRef.current;
    if (!stage || !orb || !inView) return;

    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const rect = stage.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    if (!posRef.current) posRef.current = { x: cx, y: cy };
    if (!targetRef.current) targetRef.current = { x: cx, y: cy };

    if (reduced) {
      orb.style.left = `${cx}px`;
      orb.style.top = `${cy}px`;
      return;
    }

    const onMove = (event: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      targetRef.current = { x: event.clientX - r.left, y: event.clientY - r.top };
    };
    const onLeave = () => {
      const r = stage.getBoundingClientRect();
      targetRef.current = { x: r.width / 2, y: r.height / 2 };
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    let frame = 0;
    const loop = () => {
      if (posRef.current && targetRef.current) {
        posRef.current.x += (targetRef.current.x - posRef.current.x) * speed;
        posRef.current.y += (targetRef.current.y - posRef.current.y) * speed;
        orb.style.left = `${posRef.current.x.toFixed(1)}px`;
        orb.style.top = `${posRef.current.y.toFixed(1)}px`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [inView, speed]);

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        inViewRef.current = node;
      }}
      data-a2ui-motion
      className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#0b1020] select-none"
      style={{ height }}
    >
      <div
        ref={orbRef}
        aria-hidden
        className="pointer-events-none absolute rounded-full will-change-[left,top]"
        style={{
          width: size,
          height: size,
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle at 38% 38%, ${accent} 0%, transparent 68%)`,
          opacity,
          mixBlendMode: blend,
        }}
      />
      <span className="relative z-10 text-[12px] font-medium tracking-[0.06em] uppercase text-white/45">
        Move cursor across surface
      </span>
    </div>
  );
}
