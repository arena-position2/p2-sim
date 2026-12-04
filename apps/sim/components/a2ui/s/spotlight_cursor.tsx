"use client";

import { useRef, useState, type PointerEvent } from "react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { clamp, color, num, pick, rec, Rich, type AtomProps } from "../shared";

export default function SpotlightCursor({ props, children }: AtomProps<"spotlight_cursor">) {
  const raw = rec(props);
  const radius = Math.round(clamp(num(props.radius, 180), 40, 400));
  const darkness = clamp(num(props.darkness, 0.82), 0, 1);
  const overlayColour = color(props.colour ?? raw.color, "#050811");
  const softEdge = Math.round(clamp(num(props.soft_edge, 60), 10, 200));
  const height = Math.round(clamp(num(raw.height, 260), 140, 600));
  const nestedBlocks = hasBlocks(raw.blocks);
  const body = pick(raw, "text", "content", "label");

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = wrapRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    setPos({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  const center = pos ? `${pos.x.toFixed(0)}px ${pos.y.toFixed(0)}px` : "50% 50%";
  const gradient = `radial-gradient(circle at ${center}, transparent 0px, transparent ${Math.round(
    radius * 0.65,
  )}px, color-mix(in srgb, ${overlayColour} 65%, transparent) ${radius}px, ${overlayColour} ${radius + softEdge}px)`;

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPos(null)}
      className="relative min-w-0 cursor-crosshair overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1120] text-slate-100"
      style={{ minHeight: height }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(rgba(148,163,184,0.35) 1px, transparent 1px), radial-gradient(circle at 30% 40%, rgba(99,102,241,0.32), transparent 55%), radial-gradient(circle at 72% 62%, rgba(56,189,248,0.28), transparent 50%)",
          backgroundSize: "22px 22px, 100% 100%, 100% 100%",
        }}
      />

      <div className="relative z-10 flex min-h-full flex-col items-center justify-center gap-3 p-6 text-center" style={{ minHeight: height }}>
        {nestedBlocks ? <AtomBlocks blocks={raw.blocks} /> : null}
        {body ? <Rich value={body} className="text-slate-100" /> : null}
        {children}
        {!nestedBlocks && !body && !children ? (
          <div className="select-none text-[13px] font-medium tracking-wide text-slate-300">
            Move pointer across surface to cast spotlight
          </div>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        style={{
          background: gradient,
          opacity: darkness,
        }}
      />
    </div>
  );
}
