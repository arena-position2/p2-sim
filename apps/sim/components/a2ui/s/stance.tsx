"use client";

import { useState } from "react";
import { bool, clamp, color, num, text, type AtomProps } from "../shared";

const VOICE_FONT: Record<string, string> = {
  display: "var(--font-sans, system-ui, -apple-system, sans-serif)",
  serif: "Georgia, Cambria, 'Times New Roman', serif",
  mono: "var(--font-mono, ui-monospace, SFMono-Regular, monospace)",
};

function parseConfidencePercent(value: unknown): number {
  const n = num(value, 0.5);
  const pct = n > 1 ? n : n * 100;
  return Math.round(clamp(pct, 0, 100));
}

export default function Stance({ props, emit }: AtomProps<"stance">) {
  const claim = text(props.claim).trim().slice(0, 200);
  const because = text(props.because).trim().slice(0, 300);
  const unless = text(props.unless).trim().slice(0, 300);
  const voice = VOICE_FONT[text(props.voice, "display").toLowerCase()] ?? VOICE_FONT.display;
  const theme = text(props.theme, "dark").toLowerCase() === "light" ? "light" : "dark";
  const accent = color(props.accent, "#38bdf8");
  const interactive = bool(props.interactive, true);

  const initialPct = parseConfidencePercent(props.confidence);
  const [pct, setPct] = useState(initialPct);

  if (!claim) return null;

  // Match the Python renderer's integer calibration arithmetic.
  const weight = 300 + Math.floor((pct * 6 + 50) / 100) * 100;
  const sizeRem = (140 + Math.floor((pct * 16) / 10)) / 100;
  const letterSpacingEm = (2 - Math.floor((pct * 5) / 100)) / 100;
  const opacity = Math.min(1, (60 + Math.floor((pct * 4) / 10)) / 100);

  const isDark = theme === "dark";

  return (
    <section
      className={
        isDark
          ? "min-w-0 rounded-2xl border border-slate-800 bg-[#0f172a] p-5 text-slate-100 sm:p-6"
          : "aurora-g min-w-0 !rounded-2xl p-5 sm:p-6"
      }
    >
      <div
        className={`mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] ${
          isDark ? "text-slate-400" : "text-[var(--aurora-text3)]"
        }`}
      >
        stance
      </div>

      <div
        className="break-words leading-[1.14] transition-[font-size,letter-spacing,opacity,font-weight] duration-200"
        style={{
          fontFamily: voice,
          fontWeight: weight,
          fontSize: `${sizeRem.toFixed(2)}rem`,
          letterSpacing: `${letterSpacingEm.toFixed(2)}em`,
          opacity,
        }}
      >
        {claim}
      </div>

      <div
        className={`mt-5 h-[3px] w-full overflow-hidden rounded-full ${
          isDark ? "bg-slate-800" : "bg-[var(--aurora-track)]"
        }`}
      >
        <div
          className="h-full rounded-full transition-[width] duration-200"
          style={{ width: `${pct}%`, background: accent }}
        />
      </div>

      <div
        className={`mt-2.5 flex flex-wrap items-center justify-between gap-3 font-mono text-[12px] ${
          isDark ? "text-slate-400" : "text-[var(--aurora-text3)]"
        }`}
      >
        <span>confidence {pct}%</span>
        {interactive ? (
          <label className="inline-flex items-center gap-2">
            <span>try it</span>
            <input
              type="range"
              min={0}
              max={100}
              value={pct}
              aria-label="Confidence"
              onChange={(event) => {
                setPct(Number(event.target.value));
                emit("change");
              }}
              className="w-28 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
              style={{ accentColor: accent }}
            />
          </label>
        ) : null}
      </div>

      {because ? (
        <p className={`mt-4 text-[14px] leading-relaxed ${isDark ? "text-slate-200" : "text-[var(--aurora-text)]"}`}>
          <span className={isDark ? "text-slate-400" : "text-[var(--aurora-text3)]"}>because </span>
          {because}
        </p>
      ) : null}

      {unless ? (
        <p
          className={`mt-2.5 text-[13px] italic leading-relaxed ${
            isDark ? "text-slate-400" : "text-[var(--aurora-text2)]"
          }`}
        >
          I would change my mind if {unless}
        </p>
      ) : null}
    </section>
  );
}
