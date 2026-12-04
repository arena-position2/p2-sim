"use client";

import type { CSSProperties } from "react";
import { AtomCard, bool, clamp, color, EmptyNote, isRec, list, MotionStyles, num, text, type AtomProps } from "../shared";

const VOICE_FONT: Record<string, string> = {
  display: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

const WEIGHT_SCALE: Record<number, string> = {
  1: "0.75em",
  2: "1em",
  3: "1.35em",
  4: "1.75em",
  5: "2.25em",
};

const WEIGHT_FONT: Record<number, number> = {
  1: 400,
  2: 500,
  3: 700,
  4: 800,
  5: 900,
};

const WEIGHT_OPACITY: Record<number, number> = {
  1: 0.55,
  2: 0.8,
  3: 1,
  4: 1,
  5: 1,
};

const WW_KEYFRAMES = `
@keyframes a2ui-weighted_words-drop {
  from {
    opacity: 0;
    transform: translateY(calc(var(--a2ui-ww-d, 0.7em) * -1));
  }
  to {
    transform: none;
  }
}
`;

export default function WeightedWords({ props }: AtomProps<"weighted_words">) {
  const voice = VOICE_FONT[text(props.voice, "display").toLowerCase()] ?? VOICE_FONT.display;
  const accent = color(props.accent, "var(--aurora-accent)");
  const align = text(props.align, "left").toLowerCase() === "center" ? "center" : "left";
  const animate = bool(props.animate, true);
  const theme = text(props.theme).toLowerCase();

  const rawWords = Array.isArray(props.words)
    ? props.words
    : text(props.text)
        .slice(0, 600)
        .split(/\s+/)
        .filter(Boolean);

  const words: Array<{ text: string; weight: number }> = [];
  for (const item of list(rawWords)) {
    if (words.length >= 40) break;
    if (typeof item === "string") {
      const t = item.trim().slice(0, 24);
      if (t) words.push({ text: t, weight: 2 });
    } else if (isRec(item)) {
      const t = text(item.text ?? item.word ?? item.label).trim().slice(0, 24);
      if (!t) continue;
      const w = Math.round(clamp(num(item.weight, 2), 1, 5));
      words.push({ text: t, weight: w });
    }
  }

  if (!words.length) {
    return (
      <AtomCard>
        <EmptyNote>No words provided.</EmptyNote>
      </AtomCard>
    );
  }

  const surfaceStyle: CSSProperties | undefined =
    theme === "dark"
      ? { background: "#0b0f19", color: "#f8fafc", borderColor: "rgba(148,163,184,0.2)" }
      : theme === "light"
        ? { background: "#ffffff", color: "#0f172a", borderColor: "rgba(15,23,42,0.12)" }
        : undefined;

  return (
    <AtomCard style={surfaceStyle}>
      <div
        data-a2ui-motion
        className="leading-[1.18] tracking-[-0.015em]"
        style={{
          fontFamily: voice,
          fontSize: "clamp(1.2rem, 2.8vw, 2rem)",
          textAlign: align,
        }}
      >
        <MotionStyles />
        <style href="a2ui-weighted_words" precedence="default">
          {WW_KEYFRAMES}
        </style>
        {words.map((item, idx) => (
          <span
            key={idx}
            title={`Weight ${item.weight}/5`}
            className="inline-block align-baseline"
            style={
              {
                margin: "0 0.28em 0.12em 0",
                fontSize: WEIGHT_SCALE[item.weight] ?? "1em",
                fontWeight: WEIGHT_FONT[item.weight] ?? 500,
                opacity: WEIGHT_OPACITY[item.weight] ?? 1,
                color: item.weight === 5 ? accent : undefined,
                "--a2ui-ww-d": `${(item.weight * 0.35).toFixed(2)}em`,
                animation: animate
                  ? `a2ui-weighted_words-drop 600ms cubic-bezier(0.2, 0.8, 0.2, 1) ${Math.min(idx * 45, 1800)}ms both`
                  : undefined,
              } as CSSProperties
            }
          >
            {item.text}
          </span>
        ))}
      </div>
    </AtomCard>
  );
}
