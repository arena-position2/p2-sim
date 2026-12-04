"use client";

import { AtomIcon } from "../shared/icon";
import { AtomCard, clamp, color, EmptyNote, itemsOf, num, pick, text, type AtomProps } from "../shared";

export default function IconChecklist({ props }: AtomProps<"icon_checklist">) {
  const title = text(props.title);
  const items = itemsOf(props, "items");
  const defaultIcon = text(props.default_icon, "check_circle");
  const iconSize = clamp(Math.round(num(props.icon_size, 20)), 14, 40);
  const accent = color(props.accent, "var(--aurora-accent)");

  if (!items.length) {
    return title ? (
      <AtomCard title={title}>
        <EmptyNote>No checklist items.</EmptyNote>
      </AtomCard>
    ) : null;
  }

  return (
    <AtomCard title={title || undefined}>
      <ul className="divide-y divide-[var(--aurora-line)]">
        {items.map((item, idx) => {
          const itemText = pick(item, "text", "label", "title", "name");
          const itemIcon = text(item.icon) || defaultIcon;
          const itemColor = color(item.color ?? item.accent, accent);
          const sublabel = pick(item, "sublabel", "subtitle", "description");

          return (
            <li key={idx} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="mt-0.5 shrink-0" style={{ color: itemColor }}>
                <AtomIcon name={itemIcon} size={iconSize} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] leading-snug text-[var(--aurora-text)]">{itemText}</div>
                {sublabel ? (
                  <div className="mt-0.5 text-[12px] leading-relaxed text-[var(--aurora-text3)]">{sublabel}</div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </AtomCard>
  );
}
