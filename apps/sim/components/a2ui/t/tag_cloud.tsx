"use client";

import {
  AtomCard,
  clamp,
  color,
  EmptyNote,
  num,
  pick,
  rec,
  records,
  safeUrl,
  text,
  type AtomProps,
} from "../shared";

export default function TagCloud({ props, emit }: AtomProps<"tag_cloud">) {
  const raw = rec(props);
  const items = records(props.tags ?? raw.items);
  const title = text(props.title);

  if (!items.length) {
    return title ? (
      <AtomCard title={title}>
        <EmptyNote>No tags to display.</EmptyNote>
      </AtomCard>
    ) : null;
  }

  const accent = color(props.accent);
  const minSize = clamp(num(props.min_size, 12), 10, 48);
  const maxSize = Math.max(minSize, clamp(num(props.max_size, 22), 10, 48));
  const range = maxSize - minSize;

  const parsed = items
    .map((item) => ({
      label: pick(item, "label", "text", "title", "name"),
      weight: Math.max(0, num(item.weight, 1)),
      tint: text(item.color).trim() ? color(item.color, accent) : accent,
      href: safeUrl(item.url ?? item.href),
    }))
    .filter((entry) => Boolean(entry.label));

  if (!parsed.length) return null;

  const maxWeight = Math.max(1, ...parsed.map((p) => p.weight));

  return (
    <AtomCard title={title || undefined}>
      <div className="flex flex-wrap items-center gap-2">
        {parsed.map((tag, index) => {
          const ratio = tag.weight / maxWeight;
          const fontSize = Math.round(minSize + ratio * range);
          const bgPct = Math.round(8 + ratio * 14);
          const borderPct = Math.round(18 + ratio * 22);
          const style = {
            fontSize: `${fontSize}px`,
            fontWeight: fontSize > 16 ? 700 : 500,
            color: tag.tint,
            background: `color-mix(in srgb, ${tag.tint} ${bgPct}%, transparent)`,
            borderColor: `color-mix(in srgb, ${tag.tint} ${borderPct}%, transparent)`,
          };
          const classes =
            "inline-flex max-w-full cursor-pointer items-center truncate rounded-full border px-3 py-1 leading-tight transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

          if (tag.href && tag.href !== "#") {
            const isExternal = /^https:/i.test(tag.href);
            return (
              <a
                key={index}
                href={tag.href}
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                onClick={() => emit("press")}
                className={classes}
                style={style}
              >
                {tag.label}
              </a>
            );
          }

          return (
            <button
              key={index}
              type="button"
              onClick={() => emit("press")}
              className={classes}
              style={style}
            >
              {tag.label}
            </button>
          );
        })}
      </div>
    </AtomCard>
  );
}
