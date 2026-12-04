"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { color, MotionStyles, pick, text, type AtomProps } from "../shared";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const LIQUID_CSS = `
.a2ui-liquid-btn {
  border-radius: 9999px;
  transition: border-radius 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.2s ease, box-shadow 0.2s ease;
}
.a2ui-liquid-btn:hover {
  border-radius: 14px;
  transform: scale(1.04);
}
.a2ui-liquid-btn:active {
  border-radius: 9999px;
  transform: scale(0.96);
}
`;

export default function LiquidButton({ props, emit }: AtomProps<"liquid_button">) {
  const label = pick(props, "text", "label", "title") || "Action";
  const hasCustomColor = Boolean(text(props.color).trim());
  const accent = color(props.color, "#6366f1");
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timers.current) window.clearTimeout(timer);
      timers.current = [];
    };
  }, []);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = (nextId.current += 1);
    setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
    const timer = window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);
    timers.current.push(timer);
    emit("press");
  };

  return (
    <div data-a2ui-motion className="flex justify-center py-1">
      <MotionStyles />
      <style href="a2ui-liquid-button" precedence="default">
        {LIQUID_CSS}
      </style>
      <button
        type="button"
        onClick={handleClick}
        className="a2ui-liquid-btn relative inline-flex cursor-pointer items-center justify-center overflow-hidden px-8 py-3.5 text-[14px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
        style={{
          background: hasCustomColor ? accent : "var(--aurora-grad-primary)",
          boxShadow: hasCustomColor
            ? `0 6px 24px color-mix(in srgb, ${accent} 42%, transparent)`
            : "0 6px 24px rgba(var(--aurora-glow), 0.36)",
        }}
      >
        <span className="relative z-10">{label}</span>
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden
            className="pointer-events-none absolute size-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40"
            style={{
              left: r.x,
              top: r.y,
              animation: "a2ui-ripple 600ms linear forwards",
            }}
          />
        ))}
      </button>
    </div>
  );
}
