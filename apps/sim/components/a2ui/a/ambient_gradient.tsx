"use client";

import { MotionStyles, Rich, text, type AtomProps } from "../shared";

export default function AmbientGradient({ props, children }: AtomProps<"ambient_gradient">) {
  const title = text(props.title);
  const body = text(props.text);

  return (
    <section
      data-a2ui-motion
      className="relative min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-6 py-7 sm:px-8 sm:py-9"
    >
      <MotionStyles />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          backgroundImage:
            "linear-gradient(125deg, color-mix(in srgb, var(--aurora-c1) 20%, transparent), color-mix(in srgb, var(--aurora-c2) 18%, transparent), color-mix(in srgb, var(--aurora-c4) 18%, transparent), color-mix(in srgb, var(--aurora-c3) 18%, transparent))",
          backgroundSize: "240% 240%",
          animation: "a2ui-gradient-pan 12s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full blur-3xl"
        style={{
          background: "color-mix(in srgb, var(--aurora-accent) 26%, transparent)",
          animation: "a2ui-float 7s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-12 size-48 rounded-full blur-3xl"
        style={{
          background: "color-mix(in srgb, var(--aurora-c2) 24%, transparent)",
          animation: "a2ui-float 9s ease-in-out infinite reverse",
        }}
      />
      <div className="relative z-10 min-w-0">
        {title ? (
          <h2 className="bg-[image:var(--aurora-grad-primary)] bg-clip-text text-[22px] font-bold leading-tight tracking-[-0.02em] text-transparent sm:text-[26px]">
            {title}
          </h2>
        ) : null}
        {body ? (
          <Rich
            value={body}
            className="mt-2.5 text-[14px] leading-relaxed text-[var(--aurora-text2)]"
          />
        ) : null}
        {children}
      </div>
    </section>
  );
}
