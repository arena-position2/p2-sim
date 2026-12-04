"use client";

import { bool, clamp, color, MotionStyles, num, type AtomProps } from "../shared";

const WAVE_KEYFRAMES = `
@keyframes a2ui-wave_divider-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
`;

export default function WaveDivider({ props }: AtomProps<"wave_divider">) {
  const fill = color(props.color ?? props.accent, "var(--aurora-accent)");
  const height = Math.round(clamp(num(props.height, 60), 20, 240));
  const speed = clamp(num(props.speed, 8), 1, 30);
  const opacity = clamp(num(props.opacity, 0.18), 0.05, 1);
  const flip = bool(props.flip, false);
  const animate = bool(props.animate, true);

  const dPrimary = `M0,${(height * 0.5).toFixed(1)} C150,${(height * 0.15).toFixed(1)} 450,${(height * 0.85).toFixed(1)} 600,${(height * 0.5).toFixed(1)} L600,${height} L0,${height} Z`;
  const dSecondary = `M0,${(height * 0.68).toFixed(1)} C200,${(height * 0.35).toFixed(1)} 400,${(height * 0.92).toFixed(1)} 600,${(height * 0.68).toFixed(1)} L600,${height} L0,${height} Z`;

  return (
    <div
      aria-hidden="true"
      data-a2ui-motion
      className="relative my-2 w-full overflow-hidden leading-none"
      style={{ height, transform: flip ? "scaleX(-1)" : undefined }}
    >
      <MotionStyles />
      <style href="a2ui-wave_divider" precedence="default">
        {WAVE_KEYFRAMES}
      </style>
      <div
        className="flex h-full w-[200%]"
        style={
          animate
            ? { animation: `a2ui-wave_divider-scroll ${speed}s linear infinite` }
            : undefined
        }
      >
        {[0, 1].map((tile) => (
          <svg
            key={tile}
            viewBox={`0 0 600 ${height}`}
            preserveAspectRatio="none"
            className="block h-full w-1/2 shrink-0"
          >
            <path d={dPrimary} fill={fill} fillOpacity={opacity} />
            <path d={dSecondary} fill={fill} fillOpacity={Number((opacity * 0.5).toFixed(3))} />
          </svg>
        ))}
      </div>
    </div>
  );
}
