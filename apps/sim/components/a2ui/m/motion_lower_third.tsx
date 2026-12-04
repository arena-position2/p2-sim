"use client";

import { AtomCard, clamp, color, num, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

export default function MotionLowerThird({ props }: AtomProps<"motion_lower_third">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 1800, autoplay: false });
  const p = clock ? clock.progress : local.progress;

  const name = text(props.name, "Name").slice(0, 40);
  const role = text(props.role).slice(0, 60);
  const size = clamp(Math.round(num(props.size, 28)), 14, 72);
  const acc = color(props.accent, "var(--aurora-accent)");
  const ink = color(props.color, "var(--aurora-text)");
  const fill = color(props.fill, "var(--aurora-panel)");

  const barScale = clamp(p * 4, 0, 1);
  const reveal = clamp(p * 2.2 - 0.2, 0, 1);
  const roleOpacity = clamp((p - 0.45) * 4, 0, 1);

  const plate = (
    <div
      data-a2ui-motion
      className="inline-flex max-w-full items-stretch"
      style={{ fontSize: `clamp(16px, 4vw, ${size}px)` }}
    >
      <div
        aria-hidden
        className="w-[0.18em] shrink-0 rounded-l-sm"
        style={{
          background: acc,
          transformOrigin: "50% 100%",
          transform: `scaleY(${barScale.toFixed(4)})`,
        }}
      />
      <div
        className="min-w-0 overflow-hidden rounded-r-lg px-[0.65em] py-[0.28em]"
        style={{
          background: `color-mix(in srgb, ${fill} 88%, transparent)`,
          clipPath: `inset(0 ${((1 - reveal) * 100).toFixed(2)}% 0 0)`,
        }}
      >
        <div className="truncate font-extrabold leading-[1.12]" style={{ color: ink }}>
          {name}
        </div>
        {role ? (
          <div
            className="mt-[0.15em] truncate text-[0.52em] font-semibold uppercase tracking-[0.08em]"
            style={{ color: acc, opacity: roleOpacity }}
          >
            {role}
          </div>
        ) : null}
      </div>
    </div>
  );

  if (clock?.controlled) {
    return plate;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div className="flex items-end rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4">
        {plate}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="Lower third animation progress"
      />
    </AtomCard>
  );
}
