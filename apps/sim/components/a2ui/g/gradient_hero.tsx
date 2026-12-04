"use client";

import { ArrowRight } from "lucide-react";
import { color, pick, Rich, safeUrl, text, type AtomProps } from "../shared";

const SAFE_GRADIENT = /^(linear|radial|conic)-gradient\([0-9a-zA-Z#%,.\s()-]+\)$/;

function safeGradient(value: unknown): string | undefined {
  const raw = text(value).trim();
  if (!raw || /url\(|expression|;|[{}]/i.test(raw)) return undefined;
  return SAFE_GRADIENT.test(raw) ? raw : undefined;
}

export default function GradientHero({ props, emit }: AtomProps<"gradient_hero">) {
  const title = pick(props, "title", "heading");
  const subtitle = pick(props, "subtitle", "subtext");
  const badge = text(props.badge);
  const accent = color(props.accent, "#4f46e5");
  const accent2 = color(props.accent2, "#8b5cf6");
  const customGradient = safeGradient(props.gradient);
  const centered = text(props.align, "left").toLowerCase() === "center";
  const ctaLabel = text(props.cta_label);
  const ctaUrl = safeUrl(props.cta_url);

  if (!title && !subtitle && !badge) return null;

  const background =
    customGradient ??
    `linear-gradient(135deg, color-mix(in srgb, ${accent} 16%, var(--aurora-card)) 0%, color-mix(in srgb, ${accent2} 12%, var(--aurora-card)) 60%, var(--aurora-card) 100%)`;

  return (
    <section
      className={`min-w-0 rounded-2xl border border-[var(--aurora-line)] px-6 py-10 sm:px-9 sm:py-12 ${
        centered ? "text-center" : "text-left"
      }`}
      style={{ background }}
    >
      {badge ? (
        <div
          className="mb-3.5 inline-block rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white"
          style={{ background: accent }}
        >
          {badge}
        </div>
      ) : null}
      {title ? (
        <h2 className="text-[28px] font-black leading-[1.15] tracking-[-0.02em] text-[var(--aurora-text)] sm:text-[36px]">
          {title}
        </h2>
      ) : null}
      {subtitle ? (
        <div
          className={`mt-3 max-w-[600px] text-[16px] leading-relaxed text-[var(--aurora-text2)] ${
            centered ? "mx-auto" : ""
          }`}
        >
          <Rich value={subtitle} className="text-[16px] text-[var(--aurora-text2)]" />
        </div>
      ) : null}
      {ctaLabel ? (
        <div className={`mt-6 ${centered ? "flex justify-center" : ""}`}>
          {ctaUrl && ctaUrl !== "#" ? (
            <a
              href={ctaUrl}
              target={/^https:/i.test(ctaUrl) ? "_blank" : undefined}
              rel={/^https:/i.test(ctaUrl) ? "noopener noreferrer" : undefined}
              onClick={() => emit("press")}
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-[14px] font-bold text-white transition-opacity hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
              style={{ background: accent }}
            >
              <span>{ctaLabel}</span>
              <ArrowRight aria-hidden className="size-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => emit("press")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-[14px] font-bold text-white transition-opacity hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
              style={{ background: accent }}
            >
              <span>{ctaLabel}</span>
              <ArrowRight aria-hidden className="size-4" />
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}
