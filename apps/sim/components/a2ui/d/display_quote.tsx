"use client";

import { color, length, text, type AtomProps, type Rec } from "../shared";

const DEFAULT_SIZE = "clamp(1.4rem, 3vw, 2.2rem)";
const SAFE_CLAMP = /^clamp\(\s*[\d.]+(rem|em|px|vw)\s*,\s*[\d.]+(rem|em|px|vw)\s*,\s*[\d.]+(rem|em|px|vw)\s*\)$/i;

function safeFontSize(value: unknown): string {
  const raw = text(value).trim();
  if (!raw) return DEFAULT_SIZE;
  if (SAFE_CLAMP.test(raw)) return raw;
  return length(raw, DEFAULT_SIZE) ?? DEFAULT_SIZE;
}

export default function DisplayQuote({ props }: AtomProps<"display_quote">) {
  const raw = props as Rec;
  const quote = text(props.text ?? raw.quote);
  if (!quote) return null;

  const attribution = text(props.attribution ?? raw.author ?? raw.source);
  const accent = color(props.colour ?? raw.color, "var(--aurora-accent)");
  const fontSize = safeFontSize(props.size);
  const align = text(props.align, "center").toLowerCase() === "left" ? "left" : "center";

  return (
    <figure className={`px-4 py-8 sm:px-6 ${align === "center" ? "text-center" : "text-left"}`}>
      <div
        aria-hidden
        className="mb-3 select-none font-serif text-[4.5rem] leading-[0.55] opacity-40"
        style={{ color: accent }}
      >
        “
      </div>
      <blockquote
        className="font-bold italic leading-[1.4] tracking-[-0.015em] text-[var(--aurora-text)]"
        style={{ fontSize }}
      >
        {quote}
      </blockquote>
      {attribution ? (
        <figcaption
          className="mt-5 font-mono text-[12px] font-semibold uppercase tracking-[0.08em]"
          style={{ color: accent }}
        >
          — {attribution}
        </figcaption>
      ) : null}
    </figure>
  );
}
