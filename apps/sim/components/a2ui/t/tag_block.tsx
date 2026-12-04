"use client";

import { color, isRec, list, pick, safeUrl, text, type AtomProps } from "../shared";

export default function TagBlock({ props, emit }: AtomProps<"tag_block">) {
  const tags = list(props.tags);
  if (!tags.length) return null;

  const blockColor = text(props.color).trim() ? color(props.color, "") : "";

  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((entry, index) => {
        const label = isRec(entry) ? pick(entry, "text", "label", "title", "name") : text(entry);
        if (!label) return null;
        const tagColor = isRec(entry) && text(entry.color).trim() ? color(entry.color, "") : blockColor;
        const href = isRec(entry) ? safeUrl(entry.url ?? entry.href) : undefined;
        const isExternal = Boolean(href && /^https:/i.test(href));

        const style = tagColor
          ? {
              color: tagColor,
              background: `color-mix(in srgb, ${tagColor} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${tagColor} 30%, transparent)`,
            }
          : undefined;

        const baseClasses =
          "inline-flex max-w-full items-center truncate rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--aurora-text2)]";

        if (href && href !== "#") {
          return (
            <a
              key={index}
              href={href}
              {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onClick={() => emit("press")}
              className={`${baseClasses} transition-colors hover:border-[var(--aurora-accent)] hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]`}
              style={style}
            >
              {label}
            </a>
          );
        }

        return (
          <span key={index} className={baseClasses} style={style}>
            {label}
          </span>
        );
      })}
    </div>
  );
}
