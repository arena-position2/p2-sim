"use client";

import { useEffect, useMemo, useState } from "react";
import { clamp, color, length, MotionStyles, num, rec, text, type AtomProps } from "../shared";

const SAFE_GRADIENT = /^linear-gradient\(\s*(?:\d+deg|to\s+(?:right|left|top|bottom)(?:\s+(?:right|left|top|bottom))?)\s*(?:,\s*(?:#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|var\(--[a-z0-9-]+\))(?:\s+\d+%)?)+\s*\)$/i;

export default function WordReveal({ props }: AtomProps<"word_reveal">) {
  const raw = rec(props);
  const content = text(props.text).trim();
  const words = useMemo(() => (content ? content.split(/\s+/) : []), [content]);
  const [revealed, setRevealed] = useState(words.length);

  const delayMs = Math.round(clamp(num(props.delay, 0.12), 0.03, 1.5) * 1000);
  const rawColor = text(props.colour ?? raw.color).trim();
  const textColor = rawColor ? color(rawColor, "var(--aurora-text)") : "var(--aurora-text)";
  const rawGradient = text(props.gradient).trim();
  const gradient = rawGradient
    ? SAFE_GRADIENT.test(rawGradient)
      ? rawGradient
      : "var(--aurora-grad-primary)"
    : "";
  const fontSize = length(props.size);
  const fontWeight = Math.round(clamp(num(props.weight, 800), 100, 900) / 100) * 100;
  const alignRaw = text(props.align, "center").toLowerCase();
  const textAlign = alignRaw === "left" || alignRaw === "right" ? alignRaw : "center";

  useEffect(() => {
    if (words.length <= 1) {
      setRevealed(words.length);
      return;
    }
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setRevealed(words.length);
      return;
    }

    setRevealed(0);
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setRevealed(count);
      if (count >= words.length) {
        window.clearInterval(timer);
      }
    }, delayMs);
    return () => window.clearInterval(timer);
  }, [words, delayMs]);

  if (!words.length) return null;

  return (
    <div data-a2ui-motion className="min-w-0 py-4" style={{ textAlign }}>
      <MotionStyles />
      <div
        className="leading-[1.2] tracking-[-0.02em]"
        style={{
          fontSize: fontSize ?? "clamp(1.6rem, 4vw, 2.75rem)",
          fontWeight,
        }}
      >
        {words.map((word, index) => {
          const shown = index < revealed;
          return (
            <span
              key={index}
              className="mr-[0.24em] inline-block transition-all duration-400 ease-out last:mr-0"
              style={{
                opacity: shown ? 1 : 0,
                transform: shown ? "translateY(0)" : "translateY(12px)",
                ...(gradient
                  ? {
                      backgroundImage: gradient,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
                  : { color: textColor }),
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
}
