"use client";

import { AtomIcon } from "../shared/icon";
import { AtomTitle, clamp, color, EmptyNote, itemsOf, num, pick, text, type AtomProps } from "../shared";

const GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export default function IconFeatureGrid({ props }: AtomProps<"icon_feature_grid">) {
  const title = text(props.title);
  const items = itemsOf(props, "items");
  const cols = clamp(Math.round(num(props.cols, 3)), 1, 4);
  const iconSize = clamp(Math.round(num(props.icon_size, 26)), 16, 48);
  const accent = color(props.accent, "var(--aurora-accent)");

  if (!items.length) {
    return title ? (
      <section className="flex flex-col gap-3">
        <AtomTitle>{title}</AtomTitle>
        <EmptyNote>No features provided.</EmptyNote>
      </section>
    ) : null;
  }

  return (
    <section className="flex min-w-0 flex-col gap-3">
      {title ? <AtomTitle>{title}</AtomTitle> : null}
      <div className={`grid gap-3 ${GRID_COLS[cols] ?? GRID_COLS[3]}`}>
        {items.map((item, idx) => {
          const iconName = pick(item, "icon", "name") || "star";
          const itemColor = color(item.color ?? item.accent, accent);
          const itemTitle = pick(item, "title", "label", "name");
          const itemBody = pick(item, "text", "description", "body");

          return (
            <div
              key={idx}
              className="aurora-g flex min-w-0 flex-col gap-2 !rounded-2xl p-4 transition-shadow hover:shadow-[var(--aurora-shadow)]"
            >
              <div
                className="inline-flex size-10 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: `color-mix(in srgb, ${itemColor} 14%, transparent)`,
                  color: itemColor,
                }}
              >
                <AtomIcon name={iconName} size={iconSize} />
              </div>
              {itemTitle ? (
                <div className="text-[14px] font-semibold leading-snug text-[var(--aurora-text)]">
                  {itemTitle}
                </div>
              ) : null}
              {itemBody ? (
                <p className="text-[13px] leading-relaxed text-[var(--aurora-text2)]">{itemBody}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
