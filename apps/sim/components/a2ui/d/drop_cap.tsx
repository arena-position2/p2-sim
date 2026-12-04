"use client";

import type { CSSProperties } from "react";
import { AtomCard, clamp, color, num, text, type AtomProps } from "../shared";

type DropCapStyle = "dropped" | "raised" | "boxed" | "ornament";
type DropCapVoice = "display" | "serif" | "mono";

const VOICE_FONT: Record<DropCapVoice, string> = {
  serif: 'Georgia, "Times New Roman", Times, serif',
  display: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};

const LEADING_PUNCT = new Set([" ", "\t", "\n", '"', "“", "‘", "'", "(", "["]);

export default function DropCap({ props }: AtomProps<"drop_cap">) {
  const rawText = text(props.text).slice(0, 2000);
  if (!rawText.trim()) return null;

  const rawStyle = text(props.style, "dropped").toLowerCase();
  const style: DropCapStyle =
    rawStyle === "raised" || rawStyle === "boxed" || rawStyle === "ornament" ? rawStyle : "dropped";

  const rawVoice = text(props.voice, "serif").toLowerCase();
  const voice: DropCapVoice =
    rawVoice === "display" || rawVoice === "mono" ? rawVoice : "serif";

  const theme = text(props.theme).toLowerCase();
  const isDark = theme === "dark";
  const lines = clamp(Math.round(num(props.lines, 3)), 2, 4);
  const accent = color(props.accent, "var(--aurora-accent)");

  let idx = 0;
  while (idx < rawText.length && LEADING_PUNCT.has(rawText[idx])) {
    idx += 1;
  }
  const leading = rawText.slice(0, idx);
  const cap = rawText[idx] ?? rawText[0];
  const rest = idx < rawText.length ? rawText.slice(idx + 1) : "";

  let capStyle: CSSProperties;
  if (style === "raised") {
    capStyle = {
      fontFamily: VOICE_FONT[voice],
      fontWeight: 700,
      fontSize: "2.6em",
      lineHeight: 1,
      verticalAlign: "baseline",
      marginRight: "0.06em",
      color: accent,
    };
  } else if (style === "boxed") {
    capStyle = {
      float: "left",
      fontFamily: VOICE_FONT[voice],
      fontWeight: 700,
      fontSize: `${(lines * 1.05).toFixed(2)}em`,
      lineHeight: 1,
      padding: "0.12em 0.22em",
      margin: "0.08em 0.28em 0 0",
      background: accent,
      color: isDark ? "#0f172a" : "#ffffff",
      borderRadius: "0.1em",
    };
  } else if (style === "ornament") {
    capStyle = {
      float: "left",
      fontFamily: VOICE_FONT[voice],
      fontWeight: 700,
      fontStyle: "italic",
      fontSize: `${(lines * 1.25).toFixed(2)}em`,
      lineHeight: 0.82,
      padding: "0.06em 0.3em 0.05em 0",
      margin: "0.06em 0.34em 0 0",
      color: accent,
      borderRight: `1px solid ${accent}`,
    };
  } else {
    capStyle = {
      float: "left",
      fontFamily: VOICE_FONT[voice],
      fontWeight: 700,
      fontSize: `${(lines * 1.25).toFixed(2)}em`,
      lineHeight: 0.82,
      paddingTop: "0.08em",
      margin: "0 0.14em 0 0",
      color: accent,
    };
  }

  return (
    <AtomCard
      className={isDark ? "!bg-[#0f172a] !border-white/10" : undefined}
      bodyClassName="flow-root"
    >
      <p
        className={`m-0 text-[16px] leading-[1.7] ${isDark ? "text-slate-100" : "text-[var(--aurora-text)]"}`}
        style={{ fontFamily: VOICE_FONT.serif }}
      >
        <span style={capStyle}>{cap}</span>
        {leading}
        {rest}
      </p>
    </AtomCard>
  );
}
