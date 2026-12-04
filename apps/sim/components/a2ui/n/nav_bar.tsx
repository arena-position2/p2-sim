"use client";

import { useState } from "react";
import { AtomIcon } from "../shared/icon";
import { AtomCard, bool, clamp, color, EmptyNote, Eyebrow, itemsOf, num, pick, safeUrl, text, type AtomProps } from "../shared";

export default function NavBar({ props, emit }: AtomProps<"nav_bar">) {
  const links = itemsOf(props, "links");
  const label = text(props.label);
  const isVertical = text(props.layout, "horizontal").toLowerCase() === "vertical";
  const sticky = bool(props.sticky, true);
  const topOffset = clamp(num(props.top_offset, 52), 0, 200);
  const hasAccent = Boolean(text(props.accent).trim());
  const accent = color(props.accent);

  const initialActive = links.findIndex((item) => bool(item.active, false));
  const [activeIndex, setActiveIndex] = useState<number>(initialActive >= 0 ? initialActive : -1);

  if (!links.length) {
    return (
      <AtomCard as="nav" eyebrow={label || undefined}>
        <EmptyNote>No navigation links</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <div
      className={sticky ? "sticky z-20" : undefined}
      style={sticky ? { top: `${topOffset}px` } : undefined}
    >
      <AtomCard
        as="nav"
        className="!p-3 backdrop-blur-md"
        bodyClassName="flex flex-col gap-2"
      >
        {label ? <Eyebrow className="mb-0 px-1">{label}</Eyebrow> : null}
        <div
          className={
            isVertical
              ? "flex flex-col gap-1"
              : "flex flex-wrap items-center gap-1.5"
          }
        >
          {links.map((item, index) => {
            const itemLabel = pick(item, "label", "title", "name", "nav_slug") || `Link ${index + 1}`;
            const icon = text(item.icon);
            const href = safeUrl(item.url ?? item.href);
            const isActive = activeIndex === index || (activeIndex === -1 && bool(item.active, false));

            const className =
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] " +
              (isVertical ? "w-full justify-start " : "") +
              (isActive
                ? ""
                : "border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)] hover:text-[var(--aurora-text)]");

            const activeStyle = isActive
              ? hasAccent
                ? {
                    borderColor: `color-mix(in srgb, ${accent} 40%, transparent)`,
                    background: `color-mix(in srgb, ${accent} 14%, transparent)`,
                    color: accent,
                  }
                : {
                    borderColor: "color-mix(in srgb, var(--aurora-accent) 40%, transparent)",
                    background: "var(--aurora-selected)",
                    color: "var(--aurora-accent)",
                  }
              : undefined;

            const content = (
              <>
                {icon ? <AtomIcon name={icon} size={14} /> : null}
                <span className="truncate">{itemLabel}</span>
              </>
            );

            if (href && href !== "#") {
              const external = /^https:/i.test(href);
              return (
                <a
                  key={index}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => {
                    setActiveIndex(index);
                    emit("press");
                  }}
                  className={className}
                  style={activeStyle}
                >
                  {content}
                </a>
              );
            }

            return (
              <button
                key={index}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setActiveIndex(index);
                  emit("press");
                }}
                className={`cursor-pointer ${className}`}
                style={activeStyle}
              >
                {content}
              </button>
            );
          })}
        </div>
      </AtomCard>
    </div>
  );
}
