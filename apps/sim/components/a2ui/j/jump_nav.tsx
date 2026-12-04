"use client";

import { useState } from "react";
import { ArrowDownRight } from "lucide-react";
import { cnTab, pick, records, safeUrl, text, type AtomProps } from "../shared";

export default function JumpNav({ props, emit }: AtomProps<"jump_nav">) {
  const links = records(props.links);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!links.length) return null;

  const scrollToTarget = (target: string, index: number) => {
    setActiveIndex(index);
    emit("press");
    if (typeof document === "undefined" || !target) return;
    const clean = target.replace(/^#/, "");
    const el = document.getElementById(`a2ui-${clean}`) ?? document.getElementById(clean);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav aria-label="Jump navigation" className="flex flex-wrap items-center gap-2 py-1">
      {links.map((item, index) => {
        const label = pick(item, "label", "title", "name") || `Section ${index + 1}`;
        const target = text(item.target);
        const href = !target ? safeUrl(item.url ?? item.href) : undefined;
        const active = activeIndex === index;

        if (href && href !== "#") {
          const external = /^https:/i.test(href);
          return (
            <a
              key={index}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              onClick={() => {
                setActiveIndex(index);
                emit("press");
              }}
              className={`${cnTab(active)} inline-flex items-center gap-1.5 whitespace-nowrap`}
            >
              <span>{label}</span>
              <ArrowDownRight aria-hidden className="size-3 opacity-60" />
            </a>
          );
        }

        return (
          <button
            key={index}
            type="button"
            onClick={() => scrollToTarget(target, index)}
            className={`${cnTab(active)} inline-flex items-center gap-1.5 whitespace-nowrap`}
          >
            <span>{label}</span>
            <ArrowDownRight aria-hidden className="size-3 opacity-60" />
          </button>
        );
      })}
    </nav>
  );
}
