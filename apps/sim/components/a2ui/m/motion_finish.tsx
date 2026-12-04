"use client";

import { useId } from "react";
import { AtomCard, bool, clamp, num, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const GRAIN_FREQ: Record<string, number> = {
  fine: 1.2,
  medium: 0.8,
  coarse: 0.45,
};

const LEAK_COLORS: Record<string, [string, string]> = {
  warm: ["#ff9a3c", "#ff3d81"],
  cool: ["#38bdf8", "#7c5cff"],
};

export default function MotionFinish({ props }: AtomProps<"motion_finish">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 3000, autoplay: false });
  const p = clock ? clock.progress : local.progress;
  const s = clock ? clock.step : p;
  const filterId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const grainOn = bool(props.grain, true);
  const grainAmount = grainOn ? clamp(num(props.grain_amount, 0.12), 0, 0.5) : 0;
  const grainFreq = GRAIN_FREQ[text(props.grain_size, "medium").toLowerCase()] ?? GRAIN_FREQ.medium;
  const vignetteOn = bool(props.vignette, true);
  const vignetteAmount = vignetteOn ? clamp(num(props.vignette_amount, 0.55), 0, 1) : 0;

  const leakDisabled = props.leak === false || text(props.leak).toLowerCase() === "false";
  const leakKey = leakDisabled ? "" : text(props.leak, "warm").toLowerCase();
  const leakPalette = leakKey ? (LEAK_COLORS[leakKey] ?? LEAK_COLORS.warm) : null;
  const leakAmount = clamp(num(props.leak_amount, 0.35), 0, 1);
  const sheen = bool(props.sheen, false);

  const fade = clamp(p * 4, 0, 1);

  const overlay = (
    <div
      data-a2ui-motion
      aria-hidden
      className="pointer-events-none relative size-full overflow-hidden"
    >
      {grainAmount > 0 ? (
        <svg
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          className="absolute left-0 top-[-40px] mix-blend-overlay"
          style={{
            width: "calc(100% + 60px)",
            height: "calc(100% + 40px)",
            opacity: grainAmount * fade * 1.7,
            transform: `translate(${(-s * 60).toFixed(1)}px, ${(s * 40).toFixed(1)}px)`,
          }}
        >
          <filter id={`mtgr-${filterId}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency={grainFreq}
              numOctaves={2}
              seed={7}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect x="-30%" y="-30%" width="170%" height="170%" filter={`url(#mtgr-${filterId})`} />
        </svg>
      ) : null}

      {leakPalette && leakAmount > 0 ? (
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            opacity: leakAmount * fade,
            background: `radial-gradient(ellipse 45% 70% at ${(10 + s * 30).toFixed(1)}% 20%, ${leakPalette[0]}, transparent 70%), radial-gradient(ellipse 40% 60% at ${(95 - s * 25).toFixed(1)}% 90%, ${leakPalette[1]}, transparent 70%)`,
          }}
        />
      ) : null}

      {vignetteAmount > 0 ? (
        <div
          className="absolute inset-0"
          style={{
            opacity: fade,
            background: `radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,${vignetteAmount}) 100%)`,
          }}
        />
      ) : null}

      {sheen ? (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -bottom-[20%] -top-[20%] w-[22%]"
            style={{
              left: `${(-30 + clamp(p, 0, 1) * 150).toFixed(1)}%`,
              background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.22), transparent)",
              transform: "skewX(-18deg)",
            }}
          />
        </div>
      ) : null}
    </div>
  );

  if (clock?.controlled) {
    return overlay;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div className="relative h-44 w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[#0f172a]">
        <div className="absolute inset-0 flex items-center justify-center text-[12px] font-medium uppercase tracking-[0.14em] text-slate-400">
          Film Finish Layer
        </div>
        {overlay}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="Film finish animation progress"
      />
    </AtomCard>
  );
}
