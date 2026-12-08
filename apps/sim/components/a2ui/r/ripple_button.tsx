"use client";

import { useRef, useState } from "react";
import { AtomIcon } from "../shared/icon";
import { animation, bool, color, MotionStyles, pick, rec, safeUrl, text, type AtomProps } from "../shared";

type Ripple = {
  id: number;
  x: number;
  y: number;
  size: number;
};

const SIZE_CLASSES: Record<string, string> = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-6 py-2.5 text-[14px]",
  lg: "px-8 py-3.5 text-[16px]",
};

const ALIGN_CLASSES: Record<string, string> = {
  left: "justify-start",
  "flex-start": "justify-start",
  start: "justify-start",
  center: "justify-center",
  right: "justify-end",
  "flex-end": "justify-end",
  end: "justify-end",
};

/** Relative luminance of a #rgb / #rrggbb hex color so light custom accents get dark text instead of white-on-white. */
function isLightHex(value: string): boolean {
  const m = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return false;
  const hex = m[1].length === 3 ? m[1].replace(/(.)/g, "$1$1") : m[1];
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
}

export default function RippleButton({ props, emit }: AtomProps<"ripple_button">) {
  const raw = rec(props);
  const hasLabelKey = ["label", "text", "title"].some((key) => raw[key] !== undefined);
  const label = pick(raw, "label", "text", "title") || (hasLabelKey ? "" : "Click me");
  const href = safeUrl(props.url ?? raw.href);
  const external = href ? /^https:/i.test(href) : false;
  const variant = text(raw.variant, "primary").toLowerCase();
  const isSecondary = variant === "secondary" || variant === "outline";
  const isGhost = variant === "ghost" || variant === "subtle";
  const isDanger = variant === "danger" || variant === "destructive";
  const hasCustomAccent = Boolean(text(props.accent ?? raw.color).trim());
  const accent = color(props.accent ?? raw.color);
  const sizeKey = text(props.size, "md").toLowerCase();
  const sizeClass = SIZE_CLASSES[sizeKey] ?? SIZE_CLASSES.md;
  const fullWidth = bool(props.full_width, false);
  const alignKey = text(props.align, "flex-start").toLowerCase();
  const alignClass = ALIGN_CLASSES[alignKey] ?? "justify-start";

  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);

  function spawnRipple(event: React.MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height, 48);
    const isKeyboard = event.clientX === 0 && event.clientY === 0;
    const x = isKeyboard ? rect.width / 2 - diameter / 2 : event.clientX - rect.left - diameter / 2;
    const y = isKeyboard ? rect.height / 2 - diameter / 2 : event.clientY - rect.top - diameter / 2;
    const id = ++nextId.current;
    setRipples((prev) => [...prev.slice(-4), { id, x, y, size: diameter }]);
    emit("press");
  }

  function removeRipple(id: number) {
    setRipples((prev) => prev.filter((item) => item.id !== id));
  }

  const textTone = isSecondary
    ? "border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:bg-[var(--aurora-glass3)]"
    : isGhost
      ? "bg-transparent text-[var(--aurora-text2)] hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]"
      : !isDanger && hasCustomAccent && isLightHex(accent)
        ? "text-slate-900"
        : "text-white";
  const classes = `relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold ${textTone} transition-all hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2 ${sizeClass} ${fullWidth ? "w-full" : "w-auto"}`;

  const buttonStyle =
    isSecondary || isGhost
      ? undefined
      : isDanger
        ? { background: "#dc2626", boxShadow: "0 6px 18px rgba(220, 38, 38, 0.28)" }
        : hasCustomAccent
          ? { background: accent, boxShadow: `0 6px 18px color-mix(in srgb, ${accent} 32%, transparent)` }
          : { background: "var(--aurora-grad-primary)", boxShadow: "0 6px 18px rgba(var(--aurora-glow), 0.28)" };

  const inner = (
    <>
      {props.icon ? <AtomIcon name={props.icon} size={sizeKey === "lg" ? 18 : 16} /> : null}
      <span className="relative z-10">{label}</span>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden
          onAnimationEnd={() => removeRipple(ripple.id)}
          className="pointer-events-none absolute rounded-full bg-white/35"
          style={{
            width: ripple.size,
            height: ripple.size,
            left: ripple.x,
            top: ripple.y,
            animation: animation("a2ui-ripple", 550, 0, "ease-out forwards"),
          }}
        />
      ))}
    </>
  );

  return (
    <div data-a2ui-motion className={`flex min-w-0 ${alignClass}`}>
      <MotionStyles />
      {href && href !== "#" ? (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={spawnRipple}
          className={classes}
          style={buttonStyle}
        >
          {inner}
        </a>
      ) : (
        <button type="button" onClick={spawnRipple} className={classes} style={buttonStyle}>
          {inner}
        </button>
      )}
    </div>
  );
}
