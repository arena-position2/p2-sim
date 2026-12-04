"use client";

import { clamp, optNum, pick, rec, type AtomProps } from "../shared";

export default function Subheading({ props }: AtomProps<"subheading">) {
  const raw = rec(props);
  const content = pick(raw, "text", "title", "label");
  if (!content) return null;

  const level = clamp(Math.floor(optNum(raw.level) ?? 3), 2, 6);
  const className = "text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[var(--aurora-text)]";

  if (level === 2) return <h2 className={className}>{content}</h2>;
  if (level === 4) return <h4 className={className}>{content}</h4>;
  if (level === 5) return <h5 className={className}>{content}</h5>;
  if (level === 6) return <h6 className={className}>{content}</h6>;
  return <h3 className={className}>{content}</h3>;
}
