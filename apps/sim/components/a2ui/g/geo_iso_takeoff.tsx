"use client";

import { useEffect, useRef, useState } from "react";
import { text, useInView, type AtomProps } from "../shared";
import { AIRCRAFT_LIVERIES, createTakeoffState, renderTakeoffFrame } from "./_fg3-iso";

export default function GeoIsoTakeoff({ props, emit }: AtomProps<"geo_iso_takeoff">) {
  const rec = props as Record<string, unknown>;
  const title = text(props.title, "LFBO RWY 32L — A321neo DEPARTURE");
  const initialAirline = text(props.airline, "AIB").toUpperCase();
  const acType = text(rec.aircraft_type, "A21N").toUpperCase();

  const [airline, setAirline] = useState(AIRCRAFT_LIVERIES[initialAirline] ? initialAirline : "AIB");
  const [telemetry, setTelemetry] = useState("AWAITING TAKEOFF CLEARANCE");
  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveryRef = useRef(AIRCRAFT_LIVERIES[airline] ?? AIRCRAFT_LIVERIES.AIB);
  liveryRef.current = AIRCRAFT_LIVERIES[airline] ?? AIRCRAFT_LIVERIES.AIB;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const state = createTakeoffState(reducedMotion);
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
      const tel = renderTakeoffFrame(ctx, w, h, state, liveryRef.current, advance);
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
  }, [inView]);

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className="relative h-[400px] sm:h-[440px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#02040c] font-mono shadow-[var(--aurora-shadow)]"
    >
      <canvas ref={canvasRef} aria-label={`${title} isometric 3D takeoff animation`} className="block size-full" />

      <div className="pointer-events-none absolute top-3 left-3 max-w-[70%] rounded-lg border border-cyan-400/25 bg-[#020814]/90 px-3.5 py-2.5 backdrop-blur">
        <div className="text-[10px] font-semibold tracking-[0.16em] text-cyan-400">{acType} · TOULOUSE-BLAGNAC · LIVERY SIM</div>
        <div className="mt-0.5 truncate text-[13px] font-bold text-white">{title}</div>
        <div className="mt-1 text-[10px] text-slate-400">{telemetry}</div>
      </div>

      <div className="absolute top-3 right-3 flex items-center gap-2 rounded-lg border border-white/10 bg-[#020814]/90 px-2.5 py-1.5 backdrop-blur">
        <label htmlFor="takeoff-livery" className="text-[10px] tracking-[0.1em] text-white/50">
          LIVERY
        </label>
        <select
          id="takeoff-livery"
          value={airline}
          onChange={(e) => {
            setAirline(e.target.value);
            emit("change");
          }}
          className="cursor-pointer rounded border border-cyan-400/30 bg-[#0d1220] px-2 py-1 text-[11px] font-bold text-cyan-300 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {Object.entries(AIRCRAFT_LIVERIES).map(([code, item]) => (
            <option key={code} value={code}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
