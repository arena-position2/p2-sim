"use client";

import { AtomCard, bool, clamp, color, num, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

export default function MotionHud({ props }: AtomProps<"motion_hud">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 3000, autoplay: false });
  const p = clock ? clock.progress : local.progress;

  const seconds = clamp(Math.round(num(props.seconds, 10)), 1, 3600);
  const size = clamp(Math.round(num(props.size, 14)), 10, 36);
  const label = text(props.label).slice(0, 30);
  const corners = bool(props.corners, true);
  const bar = bool(props.bar, true);
  const acc = color(props.accent, "var(--aurora-accent)");
  const ink = color(props.color, "var(--aurora-text)");

  const elapsed = (seconds * clamp(p, 0, 1)).toFixed(2);
  const fade = clamp(p * 6, 0, 1);

  const hud = (
    <div
      data-a2ui-motion
      className="relative box-border min-h-[6.5em] w-full font-mono tabular-nums"
      style={{
        fontSize: `${size}px`,
        color: ink,
        opacity: fade,
      }}
    >
      {corners ? (
        <>
          <span
            aria-hidden
            className="absolute left-[0.6em] top-[0.6em] size-[1.5em]"
            style={{ borderTop: `2px solid ${acc}`, borderLeft: `2px solid ${acc}` }}
          />
          <span
            aria-hidden
            className="absolute right-[0.6em] top-[0.6em] size-[1.5em]"
            style={{ borderTop: `2px solid ${acc}`, borderRight: `2px solid ${acc}` }}
          />
          <span
            aria-hidden
            className="absolute bottom-[0.6em] left-[0.6em] size-[1.5em]"
            style={{ borderBottom: `2px solid ${acc}`, borderLeft: `2px solid ${acc}` }}
          />
          <span
            aria-hidden
            className="absolute bottom-[0.6em] right-[0.6em] size-[1.5em]"
            style={{ borderBottom: `2px solid ${acc}`, borderRight: `2px solid ${acc}` }}
          />
        </>
      ) : null}

      <span className="absolute left-[2.4em] top-[1.05em] font-semibold">
        {elapsed}s
      </span>

      {label ? (
        <span
          className="absolute right-[2.4em] top-[1.05em] inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em]"
          style={{ color: acc }}
        >
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: acc }} />
          {label}
        </span>
      ) : null}

      {bar ? (
        <div
          role="progressbar"
          aria-label={label ? `${label} progress` : "HUD progress"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clamp(p, 0, 1) * 100)}
          className="absolute bottom-[1.1em] left-[2.4em] right-[2.4em] h-[0.22em] overflow-hidden rounded-full bg-[var(--aurora-track)]"
        >
          <span
            className="block h-full rounded-full"
            style={{ width: `${(clamp(p, 0, 1) * 100).toFixed(2)}%`, background: acc }}
          />
        </div>
      ) : null}
    </div>
  );

  if (clock?.controlled) {
    return hud;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div className="rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-2">{hud}</div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="HUD timecode progress"
      />
    </AtomCard>
  );
}
