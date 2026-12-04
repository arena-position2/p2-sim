"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { bool, Pill, text, useInView, type AtomProps } from "../shared";

interface TrailDot {
  x: number;
  y: number;
  t: number;
  r: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export default function GdmRocketPanel({ props, emit }: AtomProps<"gdm_rocket_panel">) {
  const sideRaw = text(props.side, "right").toLowerCase();
  const side = sideRaw === "left" ? "left" : "right";
  const layer = text(props.layer, "back").toLowerCase() === "front" ? "front" : "back";
  const shouldLoop = bool(props.loop, false);

  const [containerRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [launchCount, setLaunchCount] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let y = reducedMotion ? 0.24 : 1.15;
    let landed = reducedMotion;
    let trail: TrailDot[] = [];
    let sparks: Spark[] = [];
    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.round(rect.width || 540));
      const h = Math.max(240, Math.round(rect.height || 320));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drawRocket = (cx: number, cy: number, s: number, now: number) => {
      const pulse = 0.85 + 0.15 * Math.sin(now / 90);
      const glow = ctx.createRadialGradient(cx, cy + s * 1.05, 0, cx, cy + s * 1.05, s * 1.45 * pulse);
      glow.addColorStop(0, "rgba(255,255,200,0.95)");
      glow.addColorStop(0.14, "rgba(255,180,0,0.88)");
      glow.addColorStop(0.45, "rgba(255,60,0,0.5)");
      glow.addColorStop(1, "rgba(255,20,0,0)");
      ctx.beginPath();
      ctx.arc(cx, cy + s * 1.05, s * 1.45 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);

      // Fins
      ctx.fillStyle = "#0077b6";
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, s * 0.55);
      ctx.lineTo(-s * 0.72, s * 1.02);
      ctx.lineTo(-s * 0.28, s * 0.82);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(s * 0.28, s * 0.55);
      ctx.lineTo(s * 0.72, s * 1.02);
      ctx.lineTo(s * 0.28, s * 0.82);
      ctx.closePath();
      ctx.fill();

      // Engine bell
      const bell = ctx.createLinearGradient(-s * 0.3, 0, s * 0.3, 0);
      bell.addColorStop(0, "#4cc9f0");
      bell.addColorStop(0.5, "#e0f7ff");
      bell.addColorStop(1, "#4cc9f0");
      ctx.fillStyle = bell;
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, s * 0.68);
      ctx.lineTo(-s * 0.3, s * 0.98);
      ctx.lineTo(s * 0.3, s * 0.98);
      ctx.lineTo(s * 0.22, s * 0.68);
      ctx.closePath();
      ctx.fill();

      // Body
      const body = ctx.createLinearGradient(-s * 0.28, 0, s * 0.28, 0);
      body.addColorStop(0, "#0a8cce");
      body.addColorStop(0.25, "#00c8f0");
      body.addColorStop(0.55, "#c8f4ff");
      body.addColorStop(0.8, "#00c8f0");
      body.addColorStop(1, "#0a6ca0");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(-s * 0.28, -s * 0.6, s * 0.56, s * 1.3, s * 0.05);
      ctx.fill();

      // Nose cone
      const nose = ctx.createLinearGradient(-s * 0.28, 0, s * 0.28, 0);
      nose.addColorStop(0, "#0a6ca0");
      nose.addColorStop(0.45, "#d8f8ff");
      nose.addColorStop(1, "#0a6ca0");
      ctx.fillStyle = nose;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.05);
      ctx.bezierCurveTo(-s * 0.07, -s * 0.78, -s * 0.24, -s * 0.68, -s * 0.28, -s * 0.6);
      ctx.lineTo(s * 0.28, -s * 0.6);
      ctx.bezierCurveTo(s * 0.24, -s * 0.68, s * 0.07, -s * 0.78, 0, -s * 1.05);
      ctx.closePath();
      ctx.fill();

      // Porthole badge
      const badgeR = s * 0.16;
      ctx.beginPath();
      ctx.arc(0, -s * 0.18, badgeR + s * 0.04, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -s * 0.18, badgeR, 0, Math.PI * 2);
      ctx.fillStyle = "#0ea5e9";
      ctx.fill();

      ctx.restore();
    };

    const drawFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width || 540);
      const h = Math.max(240, rect.height || 320);
      const cx = side === "left" ? w * 0.28 : w * 0.72;
      const s = Math.min(w, h) / 6.2;

      ctx.clearRect(0, 0, w, h);

      // Subtle starfield + horizon grid
      ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
      for (let i = 0; i < 24; i += 1) {
        const sx = ((i * 97 + 19) % 100) * 0.01 * w;
        const sy = ((i * 53 + 11) % 85) * 0.01 * h;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      if (!landed && !reducedMotion) {
        y -= 0.011 + (1.15 - y) * 0.003;
        if (y <= 0.24) {
          y = 0.24;
          landed = true;
        }
      }

      const cy = y * h;

      if (!landed && !reducedMotion) {
        trail.push({ x: cx + (Math.random() - 0.5) * s * 0.1, y: cy + s * 0.98, t: now, r: 3 + Math.random() * 4 });
        if (Math.random() < 0.45 && sparks.length < 40) {
          sparks.push({
            x: cx + (Math.random() - 0.5) * s * 0.35,
            y: cy + s * 0.98,
            vx: (Math.random() - 0.5) * 2.5,
            vy: 1.5 + Math.random() * 3.5,
            life: 1,
          });
        }
      }

      trail = trail.filter((p) => now - p.t < 280);
      for (const p of trail) {
        const age = (now - p.t) / 280;
        const a = (1 - age) * 0.72;
        const r = p.r * (1 + age * 2.8);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,230,100,${a})`);
        g.addColorStop(0.45, `rgba(255,90,0,${a * 0.7})`);
        g.addColorStop(1, "rgba(255,20,0,0)");
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }

      sparks = sparks.filter((sp) => sp.life > 0);
      for (const sp of sparks) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.life * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,${Math.round(180 + sp.life * 75)},40,${sp.life})`;
        ctx.fill();
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.06;
      }

      drawRocket(cx, cy, s, now);

      // HUD telemetry readout
      const progress = Math.max(0, Math.min(1, (1.15 - y) / 0.91));
      const altStr = landed ? "28,000 ft" : `${Math.round(progress * 28000).toLocaleString()} ft`;
      const spdStr = landed ? "APEX HOLD" : `${Math.round(80 + progress * 300)} kt`;
      ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(52, 211, 153, 0.85)";
      ctx.fillText(`ALT ${altStr}  ·  SPD ${spdStr}`, w - 14, h - 14);

      if (landed && trail.length === 0 && sparks.length === 0) {
        if (shouldLoop && !reducedMotion && !holdTimer) {
          holdTimer = setTimeout(() => {
            y = 1.15;
            landed = false;
            holdTimer = null;
          }, 1800);
        }
      }
    };

    const tick = (now: number) => {
      if (document.visibilityState !== "hidden" && inView) {
        drawFrame(now);
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    drawFrame(performance.now());
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
      window.removeEventListener("resize", resize);
    };
  }, [side, shouldLoop, inView, launchCount]);

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#060b16] shadow-[var(--aurora-shadow)]"
    >
      <canvas ref={canvasRef} aria-label="Isometric rocket launch telemetry animation" className="block size-full" />
      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
        <Pill tone="info">GDM Rocket</Pill>
        <Pill tone="neutral">{side}</Pill>
        <Pill tone="neutral">layer: {layer}</Pill>
        {shouldLoop ? <Pill tone="accent">loop</Pill> : null}
      </div>
      <button
        type="button"
        onClick={() => {
          setLaunchCount((c) => c + 1);
          emit("press");
        }}
        className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <RotateCcw aria-hidden className="size-3" />
        Relaunch
      </button>
    </div>
  );
}
