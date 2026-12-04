"use client";

import { useEffect, useRef, useState } from "react";
import { text, useInView, type AtomProps } from "../shared";
import { createRocketState, renderRocketFrame, ROCKET_LIVERIES } from "./_fg3-iso";

export default function GeoIsoRocketLaunch({ props }: AtomProps<"geo_iso_rocket_launch">) {
  const title = text(props.title, "KOUROU ELA-4 — HEAVY LIFT INJECTION PROFILE");
  const vehicle = text(props.vehicle, "ARIANE_6").toUpperCase();
  const isAriane5 = vehicle === "ARIANE_5";
  const accent = isAriane5 ? "#a78bfa" : "#38bdf8";
  const livery = isAriane5 ? ROCKET_LIVERIES.CNES : ROCKET_LIVERIES.ESA;

  const [telemetry, setTelemetry] = useState("T+000S │ VEL 0 M/S │ ALT 0 KM");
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

    const state = createRocketState(reducedMotion);
    let rafId = 0;
    let frame = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.round(rect.width || 640));
      const h = Math.max(260, Math.round(rect.height || 400));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (advance: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width || 640);
      const h = Math.max(260, rect.height || 400);
      ctx.clearRect(0, 0, w, h);
      const tel = renderRocketFrame(ctx, w, h, state, livery, advance);
      if (frame % 6 === 0 || !advance) setTelemetry(tel);
      frame += 1;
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
    };
  }, [inView, livery]);

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className="relative h-[400px] sm:h-[440px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#05070f] font-mono shadow-[var(--aurora-shadow)]"
    >
      <canvas ref={canvasRef} aria-label={`${title} isometric rocket launch animation`} className="block size-full" />

      <div className="pointer-events-none absolute top-3 left-3 max-w-[85%] rounded-lg border border-white/10 bg-[#090b14]/90 px-3.5 py-2.5 backdrop-blur">
        <div className="text-[10px] font-bold tracking-[0.15em]" style={{ color: accent }}>
          TACTICAL TELEMETRY STREAM · {vehicle.replace("_", " ")}
        </div>
        <div className="mt-0.5 truncate text-[13px] font-bold text-white">{title}</div>
        <div className="mt-1 text-[10px] text-slate-400">{telemetry}</div>
      </div>
    </div>
  );
}
