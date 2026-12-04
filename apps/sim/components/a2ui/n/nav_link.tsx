"use client";

import { ArrowRight } from "lucide-react";
import { AtomIcon } from "../shared/icon";
import { safeUrl, text, type AtomProps } from "../shared";

const ALIGN_CLASS: Record<string, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

export default function NavLink({ props, emit }: AtomProps<"nav_link">) {
  const label = text(props.label) || "Continue";
  const showDefaultArrow = !text(props.label);
  const icon = text(props.icon);
  const variant = text(props.style, "primary").toLowerCase();
  const align = ALIGN_CLASS[text(props.align, "left").toLowerCase()] ?? "justify-start";
  const href = safeUrl(props.nav_slug);

  const base =
    "inline-flex cursor-pointer items-center gap-2 rounded-xl text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

  const variantClass =
    variant === "text"
      ? "px-1 py-1 text-[var(--aurora-accent)] hover:underline"
      : variant === "ghost"
        ? "border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-4 py-2 text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/50 hover:bg-[var(--aurora-selected)]"
        : "bg-[image:var(--aurora-grad-primary)] px-5 py-2.5 text-white shadow-[0_6px_18px_rgba(var(--aurora-glow),0.28)] hover:opacity-95 hover:-translate-y-0.5";

  const inner = (
    <>
      {icon ? <AtomIcon name={icon} size={15} /> : null}
      <span>{label}</span>
      {showDefaultArrow ? <ArrowRight aria-hidden className="size-3.5" /> : null}
    </>
  );

  return (
    <div className={`flex ${align}`}>
      {href && href !== "#" ? (
        <a
          href={href}
          {...(/^https:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={() => emit("press")}
          className={`${base} ${variantClass}`}
        >
          {inner}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => emit("press")}
          className={`${base} ${variantClass}`}
        >
          {inner}
        </button>
      )}
    </div>
  );
}
