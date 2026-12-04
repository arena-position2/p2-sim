"use client";

import { bool, color, length, text, type AtomProps } from "../shared";

export default function GlowingStat({ props }: AtomProps<"glowing_stat">) {
  const value = text(props.value, "—");
  const label = text(props.label);
  const colour = color(props.colour ?? props.color, "#22d3ee");
  const fontSize = length(props.size) ?? "clamp(2.5rem, 6vw, 4.5rem)";
  const prefix = text(props.prefix);
  const suffix = text(props.suffix);
  const glow = bool(props.glow, true);

  return (
    <div
      className="relative flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#070b14] px-5 py-9 text-center"
      style={
        glow
          ? {
              backgroundImage: `radial-gradient(circle at 50% 42%, color-mix(in srgb, ${colour} 18%, transparent), transparent 68%)`,
            }
          : undefined
      }
    >
      <div
        className="max-w-full break-words font-black leading-none tracking-[-0.02em] text-white tabular-nums"
        style={{
          fontSize,
          textShadow: glow
            ? `0 0 20px ${colour}, 0 0 60px color-mix(in srgb, ${colour} 45%, transparent), 0 0 100px color-mix(in srgb, ${colour} 22%, transparent)`
            : undefined,
        }}
      >
        {prefix ? (
          <span className="mr-0.5 align-[0.45em] text-[0.45em] opacity-75">{prefix}</span>
        ) : null}
        {value}
        {suffix ? (
          <span className="ml-1 align-[0.5em] text-[0.4em] opacity-75">{suffix}</span>
        ) : null}
      </div>
      {glow ? (
        <div
          aria-hidden
          className="mt-3.5 h-1 w-20 rounded-full"
          style={{
            background: colour,
            boxShadow: `0 0 18px ${colour}, 0 0 36px color-mix(in srgb, ${colour} 45%, transparent)`,
          }}
        />
      ) : null}
      {label ? (
        <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
          {label}
        </div>
      ) : null}
    </div>
  );
}
