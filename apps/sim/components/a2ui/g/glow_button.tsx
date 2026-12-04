"use client";

import type { CSSProperties } from "react";
import { color, MotionStyles, pick, safeUrl, text, type AtomProps } from "../shared";

const SIZE_CLASSES: Record<string, string> = {
  sm: "px-5 py-2.5 text-[13px]",
  md: "px-7 py-3 text-[15px]",
  lg: "px-9 py-4 text-[17px]",
};

const GLOW_BUTTON_CSS = `
@keyframes a2ui-glow-button-pulse {
  0%, 100% {
    box-shadow: 0 0 14px var(--a2ui-gb-glow), 0 0 28px color-mix(in srgb, var(--a2ui-gb-glow) 30%, transparent);
  }
  50% {
    box-shadow: 0 0 6px color-mix(in srgb, var(--a2ui-gb-glow) 55%, transparent), 0 0 14px color-mix(in srgb, var(--a2ui-gb-glow) 18%, transparent);
  }
}
`;

export default function GlowButton({ props, emit }: AtomProps<"glow_button">) {
  const label = pick(props, "label", "text", "title") || "Action";
  const rawState = text(props.state, "ready").toLowerCase();
  const state: "disabled" | "ready" | "fired" =
    rawState === "disabled" ? "disabled" : rawState === "fired" ? "fired" : "ready";
  const href = state === "disabled" ? undefined : safeUrl(props.href);
  const colorReady = color(props.color_ready ?? props.color, "#38bdf8");
  const colorFired = color(props.color_fired, "#34d399");
  const description = text(props.description);
  const sizeKey = text(props.size, "md").toLowerCase();
  const sizeClass = SIZE_CLASSES[sizeKey] ?? SIZE_CLASSES.md;

  const activeColor = state === "fired" ? colorFired : colorReady;
  const bg = state === "disabled" ? "#374151" : state === "fired" ? "#0f2e1e" : "#0c1e2e";
  const textColor = state === "disabled" ? "#9ca3af" : activeColor;

  const style: CSSProperties & { "--a2ui-gb-glow"?: string } =
    state === "disabled"
      ? {
          background: bg,
          color: textColor,
          borderColor: "rgba(156,163,175,0.25)",
        }
      : {
          "--a2ui-gb-glow": activeColor,
          background: bg,
          color: textColor,
          borderColor: `color-mix(in srgb, ${activeColor} 35%, transparent)`,
          animation: `a2ui-glow-button-pulse ${state === "fired" ? "1.8s" : "2.4s"} ease-in-out infinite`,
        };

  const commonClass = `inline-flex items-center justify-center rounded-xl border font-semibold tracking-[0.01em] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2 ${sizeClass} ${
    state === "disabled" ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:-translate-y-0.5"
  }`;

  return (
    <div data-a2ui-motion className="my-2 inline-flex max-w-full flex-col items-center">
      <MotionStyles />
      <style href="a2ui-glow-button" precedence="default">
        {GLOW_BUTTON_CSS}
      </style>
      {href && href !== "#" ? (
        <a
          href={href}
          target={/^https:/i.test(href) ? "_blank" : undefined}
          rel={/^https:/i.test(href) ? "noopener noreferrer" : undefined}
          onClick={() => emit("press")}
          className={commonClass}
          style={style}
        >
          {label}
        </a>
      ) : (
        <button
          type="button"
          disabled={state === "disabled"}
          onClick={() => {
            if (state !== "disabled") emit("press");
          }}
          className={commonClass}
          style={style}
        >
          {label}
        </button>
      )}
      {description ? (
        <p className="mt-1.5 text-center text-[12px] text-[var(--aurora-text3)]">{description}</p>
      ) : null}
    </div>
  );
}
