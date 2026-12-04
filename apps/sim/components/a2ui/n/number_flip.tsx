"use client";

import type { CSSProperties } from "react";
import { clamp, color, length, MotionStyles, num, text, useInView, type AtomProps } from "../shared";

const NUMBER_FLIP_CSS = `
@keyframes a2ui-number_flip-roll {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(var(--a2ui-nf-to, 0em));
  }
}
`;

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function NumberFlip({ props }: AtomProps<"number_flip">) {
  const raw = text(props.value, "0").slice(0, 40);
  const prefix = text(props.prefix);
  const suffix = text(props.suffix);
  const label = text(props.label);
  const fontSize = length(props.size, "3rem") ?? "3rem";
  const digitColor = color(props.color, "var(--aurora-accent)");
  const durationMs = clamp(num(props.duration, 1200), 200, 10000);
  const alignLeft = text(props.align, "center").toLowerCase() === "left";

  const [ref, visible] = useInView<HTMLDivElement>();
  const stepDelay = Math.round(durationMs / (Math.max(raw.length, 1) + 2));
  const rollMs = clamp(Math.round(durationMs * 0.55), 250, 2500);

  return (
    <div
      ref={ref}
      data-a2ui-motion
      className={`my-2 ${alignLeft ? "text-left" : "text-center"}`}
    >
      <MotionStyles />
      <style href="a2ui-number_flip" precedence="default">
        {NUMBER_FLIP_CSS}
      </style>
      <div
        className="inline-flex items-baseline font-black leading-none tabular-nums tracking-tight"
        style={{ fontSize, color: digitColor }}
      >
        <span className="sr-only">
          {prefix}
          {raw}
          {suffix}
        </span>
        <span aria-hidden className="inline-flex items-center">
          {prefix ? <span>{prefix}</span> : null}
          {raw.split("").map((ch, idx) => {
            if (ch >= "0" && ch <= "9") {
              const target = Number(ch);
              const delayMs = idx * stepDelay;
              return (
                <span
                  key={idx}
                  className="inline-flex h-[1.1em] overflow-hidden align-middle"
                >
                  <span
                    className="block"
                    style={
                      {
                        "--a2ui-nf-to": `${-target * 1.1}em`,
                        transform: visible ? `translateY(${-target * 1.1}em)` : "translateY(0)",
                        animation: visible
                          ? `a2ui-number_flip-roll ${rollMs}ms cubic-bezier(0.4, 0, 0.2, 1) ${delayMs}ms both`
                          : undefined,
                      } as CSSProperties
                    }
                  >
                    {DIGITS.map((d) => (
                      <span key={d} className="block h-[1.1em] leading-[1.1em]">
                        {d}
                      </span>
                    ))}
                  </span>
                </span>
              );
            }
            return (
              <span key={idx} className="inline-block align-middle">
                {ch}
              </span>
            );
          })}
          {suffix ? <span>{suffix}</span> : null}
        </span>
      </div>
      {label ? (
        <div className="mt-2 text-[13px] font-medium text-[var(--aurora-text2)]">{label}</div>
      ) : null}
    </div>
  );
}
