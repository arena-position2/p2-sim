"use client";

import { useState } from "react";
import { ListTree } from "lucide-react";
import {
  AtomCard,
  clamp,
  num,
  pick,
  rec,
  records,
  safeUrl,
  text,
  type AtomProps,
} from "../shared";

function safeAnchor(item: Record<string, unknown>): string | undefined {
  const direct = safeUrl(item.href ?? item.url);
  if (direct) return direct;
  const anchor = pick(item, "anchor", "id", "slug").replace(/^#/, "").trim();
  if (anchor && /^[a-z0-9_-]+$/i.test(anchor)) return `#${anchor}`;
  return undefined;
}

export default function TableOfContents({ props, emit }: AtomProps<"table_of_contents">) {
  const raw = rec(props);
  const items = records(props.headings ?? raw.items);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items.length) return null;

  const title = text(raw.title) || "Contents";
  const minLevel = items.reduce(
    (min, item) => Math.min(min, clamp(num(item.level, 1), 1, 6)),
    6,
  );

  const handleSelect = (index: number, href?: string) => {
    setActiveIndex(index);
    emit("press");
    if (href && href.startsWith("#") && typeof document !== "undefined") {
      const target = document.getElementById(href.slice(1));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <AtomCard
      as="nav"
      title={
        <span className="inline-flex items-center gap-2">
          <ListTree className="size-4 text-[var(--aurora-accent)]" />
          <span>{title}</span>
        </span>
      }
    >
      <ol aria-label={title} className="flex flex-col gap-0.5">
        {items.map((item, index) => {
          const label = pick(item, "text", "title", "label", "name");
          if (!label) return null;
          const level = clamp(num(item.level, minLevel), 1, 6);
          const depth = Math.max(0, level - minLevel);
          const isActive = index === activeIndex;
          const href = safeAnchor(item);
          const isExternal = Boolean(href && /^https:/i.test(href));

          const classes = `flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
            isActive
              ? "bg-[var(--aurora-selected)] font-semibold text-[var(--aurora-accent)]"
              : "text-[var(--aurora-text2)] hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]"
          }`;

          const content = (
            <>
              <span
                aria-hidden
                className={`size-1.5 shrink-0 rounded-full ${
                  isActive ? "bg-[var(--aurora-accent)]" : "bg-[var(--aurora-line2)]"
                }`}
              />
              <span className={`min-w-0 truncate ${depth === 0 ? "text-[13.5px]" : "text-[12.5px]"}`}>
                {label}
              </span>
            </>
          );

          return (
            <li key={index} style={{ paddingLeft: `${depth * 16}px` }}>
              {href ? (
                <a
                  href={href}
                  aria-current={isActive ? "location" : undefined}
                  {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={classes}
                  onClick={() => handleSelect(index, href)}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  aria-current={isActive ? "location" : undefined}
                  className={classes}
                  onClick={() => handleSelect(index)}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </AtomCard>
  );
}
