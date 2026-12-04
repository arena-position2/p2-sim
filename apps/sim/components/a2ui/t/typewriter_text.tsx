"use client";

import { useEffect, useState } from "react";
import { animation, bool, clamp, color, length, MotionStyles, num, pick, rec, text, type AtomProps } from "../shared";

const SPEED_MS: Record<string, number> = {
  slow: 110,
  normal: 55,
  fast: 26,
};

const WEIGHT_MAP: Record<string, string> = {
  "100": "100",
  "200": "200",
  "300": "300",
  "400": "400",
  "500": "500",
  "600": "600",
  "700": "700",
  "800": "800",
  "900": "900",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
};

function resolveSpeedMs(speed: unknown): number {
  const key = text(speed, "normal").trim().toLowerCase();
  if (SPEED_MS[key]) return SPEED_MS[key];
  const parsed = num(speed, Number.NaN);
  if (Number.isFinite(parsed) && parsed > 0) return clamp(parsed, 15, 250);
  return SPEED_MS.normal;
}

function parseDelayMs(raw: unknown): number {
  const str = text(raw, "0s").trim().toLowerCase();
  if (!str) return 0;
  if (str.endsWith("ms")) return clamp(num(str, 0), 0, 5000);
  return clamp(num(str, 0) * 1000, 0, 5000);
}

export default function TypewriterText({ props }: AtomProps<"typewriter_text">) {
  const raw = rec(props);
  const content = pick(raw, "text", "content", "label");
  const showCursor = bool(props.cursor, true);
  const msPerChar = resolveSpeedMs(props.speed);
  const delayMs = parseDelayMs(props.delay);
  const fontSize = length(props.size, "28px") ?? "28px";
  const fontWeight = WEIGHT_MAP[text(props.weight, "700").trim().toLowerCase()] ?? "700";
  const hasCustomColor = Boolean(text(props.color).trim());
  const textColor = hasCustomColor ? color(props.color, "var(--aurora-text)") : "var(--aurora-text)";

  const [count, setCount] = useState(content.length);

  useEffect(() => {
    if (!content) {
      setCount(0);
      return;
    }
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setCount(content.length);
      return;
    }

    setCount(0);
    let idx = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const step = () => {
      idx += 1;
      setCount(idx);
      if (idx < content.length) {
        timer = setTimeout(step, msPerChar);
      }
    };

    timer = setTimeout(step, delayMs > 0 ? delayMs : msPerChar);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [content, msPerChar, delayMs]);

  if (!content) return null;

  const visibleText = content.slice(0, count);

  return (
    <div data-a2ui-motion className="min-w-0 font-mono">
      <MotionStyles />
      <p
        aria-label={content}
        className="m-0 min-h-[1.25em] whitespace-pre-wrap break-words leading-tight"
        style={{ fontSize, fontWeight, color: textColor }}
      >
        <span>{visibleText}</span>
        {showCursor ? (
          <span
            aria-hidden
            className="ml-0.5 inline-block h-[0.95em] w-[2px] align-[-0.1em]"
            style={{
              background: textColor,
              animation: animation("a2ui-blink", 750, 0, "step-end infinite"),
            }}
          />
        ) : null}
      </p>
    </div>
  );
}
