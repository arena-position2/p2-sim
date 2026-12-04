"use client";

import { clamp, color, length, num, pick, rec, text, type AtomProps } from "../shared";

const ALIGN_CLASS: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

export default function TextHighlight({ props }: AtomProps<"text_highlight">) {
  const raw = rec(props);
  const content = pick(raw, "text", "content", "body");
  if (!content) return null;

  const fontSize = length(props.size, "1.125rem") ?? "1.125rem";
  const accent = color(props.colour ?? raw.color, "var(--aurora-accent)");
  const weight = Math.round(clamp(num(props.weight, 600), 100, 900));
  const alignClass = ALIGN_CLASS[text(props.align, "left").toLowerCase()] ?? ALIGN_CLASS.left;

  const segments: Array<{ value: string; highlighted: boolean }> = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(content);
  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({ value: content.slice(lastIndex, match.index), highlighted: false });
    }
    segments.push({ value: match[1] ?? "", highlighted: true });
    lastIndex = match.index + match[0].length;
    match = pattern.exec(content);
  }
  if (lastIndex < content.length) {
    segments.push({ value: content.slice(lastIndex), highlighted: false });
  }

  return (
    <p
      className={`min-w-0 leading-relaxed text-[var(--aurora-text)] ${alignClass}`}
      style={{ fontSize, fontWeight: weight }}
    >
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={index}
            className="rounded-sm bg-transparent px-0.5 font-bold"
            style={{
              color: accent,
              borderBottom: `2px solid ${accent}`,
              backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)`,
            }}
          >
            {segment.value}
          </mark>
        ) : (
          <span key={index}>{segment.value}</span>
        ),
      )}
    </p>
  );
}
