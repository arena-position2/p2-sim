"use client";

import { cn } from "@sim/emcn";
import { pick, records, text, useAtomValue, type AtomProps } from "../shared";
import { AtomIcon } from "../shared/icon";

function keyOf(item: Record<string, unknown>, index: number): string {
  return pick(item, "value", "label", "text", "title") || String(index);
}

export default function BottomTabBar({ props, emit, bindings }: AtomProps<"bottom_tab_bar">) {
  const items = records(props.items);
  const first = items[0] ? keyOf(items[0], 0) : "0";
  const [active, setActive] = useAtomValue<string>(props.value ?? undefined, bindings?.value, first);
  if (!items.length) return null;

  return (
    <nav aria-label={text(props.label, "Primary")} className="sticky bottom-0 z-10 w-full min-w-0">
      <ul role="list" className="aurora-g flex items-stretch justify-around !rounded-2xl !p-1.5">
        {items.map((item, index) => {
          const key = keyOf(item, index);
          const on = key === active;
          const label = pick(item, "label", "text", "title", "name") || `Tab ${index + 1}`;
          const badge = text(item.badge);
          return (
            <li key={key} className="flex min-w-0 flex-1">
              <button
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => {
                  setActive(key);
                  emit("change");
                }}
                className={cn(
                  "relative flex w-full min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]",
                  on ? "text-[var(--aurora-accent)]" : "text-[var(--aurora-text3)]",
                )}
              >
                <AtomIcon name={text(item.icon, "circle")} size={20} />
                <span className="max-w-full truncate">{label}</span>
                {badge ? (
                  <span className="absolute top-0.5 right-[28%] min-w-4 rounded-full bg-[var(--aurora-bad-text)] px-1 text-center text-[10px] leading-4 font-bold text-white">
                    {badge}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
