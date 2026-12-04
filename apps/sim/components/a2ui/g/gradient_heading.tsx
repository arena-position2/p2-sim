"use client";

import { clamp, length, num, pick, text, type AtomProps } from "../shared";

const DEFAULT_GRADIENT = "linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #ec4899 100%)";
const SAFE_GRADIENT = /^(linear|radial|conic)-gradient\([0-9a-zA-Z#%,.\s()-]+\)$/;
const SAFE_CLAMP = /^clamp\(\s*\d+(\.\d+)?(px|rem|em|vw|vh)\s*,\s*\d+(\.\d+)?(px|rem|em|vw|vh)\s*,\s*\d+(\.\d+)?(px|rem|em|vw|vh)\s*\)$/;

function safeGradient(value: unknown): string {
  const raw = text(value).trim();
  if (!raw || /url\(|expression|;|[{}]/i.test(raw)) return DEFAULT_GRADIENT;
  return SAFE_GRADIENT.test(raw) ? raw : DEFAULT_GRADIENT;
}

function safeFontSize(value: unknown): string {
  const raw = text(value).trim();
  if (SAFE_CLAMP.test(raw)) return raw;
  return length(value) ?? "clamp(1.8rem, 4vw, 3rem)";
}

const ALIGN_CLASS: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export default function GradientHeading({ props }: AtomProps<"gradient_heading">) {
  const heading = pick(props, "text", "title", "label");
  if (!heading) return null;

  const gradient = safeGradient(props.gradient);
  const fontSize = safeFontSize(props.size);
  const fontWeight = clamp(Math.round(num(props.weight, 900)), 100, 900);
  const alignClass = ALIGN_CLASS[text(props.align, "left").toLowerCase()] ?? ALIGN_CLASS.left;

  return (
    <h2 className={`my-3 min-w-0 leading-[1.15] tracking-[-0.02em] ${alignClass}`}>
      <span
        className="inline-block max-w-full break-words bg-clip-text text-transparent"
        style={{
          fontSize,
          fontWeight,
          backgroundImage: gradient,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {heading}
      </span>
    </h2>
  );
}
