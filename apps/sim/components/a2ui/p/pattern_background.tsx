"use client";

import { clamp, color, num, pick, Rich, type AtomProps } from "../shared";

export default function PatternBackground({ props }: AtomProps<"pattern_background">) {
  const title = pick(props, "title", "heading", "label");
  const body = pick(props, "text", "body", "subtitle", "description");
  const dotColor = color(props.color, "var(--aurora-accent)");
  const customBg = color(props.bg, "");
  const size = clamp(Math.round(num(props.size, 24)), 8, 64);

  const darkCustom = Boolean(customBg && /^#(0|1|2|3)/i.test(customBg));

  return (
    <section
      className={`min-w-0 rounded-2xl border border-[var(--aurora-line)] px-6 py-8 sm:px-7 ${
        customBg ? "" : "aurora-g"
      }`}
      style={{
        backgroundColor: customBg || undefined,
        backgroundImage: `radial-gradient(color-mix(in srgb, ${dotColor} 32%, transparent) 1.25px, transparent 1.25px)`,
        backgroundSize: `${size}px ${size}px`,
      }}
    >
      {title ? (
        <h3
          className={`text-[20px] font-bold leading-snug tracking-[-0.015em] ${
            darkCustom ? "text-slate-50" : "text-[var(--aurora-text)]"
          }`}
        >
          {title}
        </h3>
      ) : null}
      {body ? (
        <div
          className={`mt-2 text-[14px] leading-relaxed ${
            darkCustom ? "text-slate-300" : "text-[var(--aurora-text2)]"
          }`}
        >
          <Rich value={body} className="text-inherit [&>p]:m-0" />
        </div>
      ) : null}
    </section>
  );
}
