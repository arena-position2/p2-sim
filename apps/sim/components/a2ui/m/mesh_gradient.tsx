"use client";

import { color, list, pick, Rich, text, type AtomProps } from "../shared";

const DEFAULT_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#06b6d4"];
const POSITIONS = ["14% 20%", "84% 12%", "22% 84%", "80% 78%", "50% 45%"];

export default function MeshGradient({ props, children }: AtomProps<"mesh_gradient">) {
  const title = text(props.title).trim();
  const body = pick(props, "text", "content", "body");
  const bg = color(props.bg, "#0b0a18");
  const rawColors = list(props.colors)
    .map((c) => color(c, ""))
    .filter(Boolean);
  const palette = rawColors.length > 0 ? rawColors.slice(0, 5) : DEFAULT_COLORS;

  const gradients = palette
    .map(
      (c, i) =>
        `radial-gradient(ellipse 58% 48% at ${POSITIONS[i % POSITIONS.length]}, color-mix(in srgb, ${c} 38%, transparent) 0%, transparent 70%)`,
    )
    .join(", ");

  const titleGradient = `linear-gradient(135deg, ${palette.slice(0, 4).join(", ")})`;

  return (
    <section
      className="relative min-w-0 overflow-hidden rounded-2xl border border-white/10 p-6 sm:p-9"
      style={{ backgroundColor: bg, backgroundImage: gradients }}
    >
      <div className="relative z-10 flex min-w-0 flex-col gap-3">
        {title ? (
          <h3
            className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[26px]"
            style={{
              backgroundImage: titleGradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {title}
          </h3>
        ) : null}
        {body ? <Rich value={body} className="text-[14px] leading-relaxed text-white/80" /> : null}
        {children}
      </div>
    </section>
  );
}
