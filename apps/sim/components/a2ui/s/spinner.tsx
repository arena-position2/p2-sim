"use client";

import { animation, color, length, MotionStyles, pick, rec, text, type AtomProps } from "../shared";

const SIZE_MAP: Record<string, string> = {
  xs: "16px",
  small: "20px",
  sm: "20px",
  medium: "32px",
  md: "32px",
  large: "44px",
  lg: "44px",
  xl: "56px",
};

export default function Spinner({ props }: AtomProps<"spinner">) {
  const raw = rec(props);
  const sizeWord = text(props.size, "md").trim().toLowerCase();
  const size = SIZE_MAP[sizeWord] ?? length(props.size, "32px") ?? "32px";
  const accent = color(props.color, "var(--aurora-accent)");
  const label = pick(raw, "label", "text");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label || "Loading"}
      data-a2ui-motion
      className="inline-flex items-center gap-2.5 py-1"
    >
      <MotionStyles />
      <span
        aria-hidden="true"
        className="inline-block shrink-0 rounded-full border-[3px] border-[var(--aurora-track)]"
        style={{
          width: size,
          height: size,
          borderTopColor: accent,
          animation: animation("a2ui-spin", 800, 0, "linear infinite"),
        }}
      />
      {label ? (
        <span className="text-[13px] font-medium text-[var(--aurora-text2)]">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}
