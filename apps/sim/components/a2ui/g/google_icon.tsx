"use client";

import { AtomIcon } from "../shared/icon";
import { bool, clamp, color, num, text, type AtomProps } from "../shared";

export default function GoogleIcon({ props }: AtomProps<"google_icon">) {
  const name = text(props.name ?? props.icon, "star").trim() || "star";
  const size = clamp(Math.round(num(props.size, 24)), 12, 96);
  const hasCustomColor = Boolean(text(props.color ?? props.accent).trim());
  const iconColor = hasCustomColor ? color(props.color ?? props.accent, "currentColor") : "currentColor";
  const filled = bool(props.filled, false);
  const inline = bool(props.inline, true);
  const label = text(props.label);

  return (
    <span
      className={`${inline ? "inline-flex" : "my-3 flex"} items-center gap-1.5 align-middle`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center ${filled ? "[&_svg]:fill-current" : ""}`}
        style={{ color: iconColor }}
      >
        <AtomIcon name={name} size={size} />
      </span>
      {label ? (
        <span className="text-[13px] font-medium text-[var(--aurora-text2)]">{label}</span>
      ) : null}
    </span>
  );
}
