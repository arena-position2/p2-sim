"use client";

import { useId } from "react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { AtomIcon } from "../shared/icon";
import {
  bool,
  color,
  num,
  pick,
  rec,
  records,
  Rich,
  safeUrl,
  text,
  useAtomValue,
  type AtomProps,
} from "../shared";

function tabKey(tab: Record<string, unknown>, index: number): string {
  return pick(tab, "value", "id", "label", "text", "title") || String(index);
}

export default function TabBar({ props, bindings, emit }: AtomProps<"tab_bar">) {
  const raw = rec(props);
  const tabs = records(props.tabs);
  const id = useId();

  const initialIdx = (() => {
    const activePropIdx = tabs.findIndex((t) => bool(t.is_active) || bool(t.active));
    if (activePropIdx >= 0) return activePropIdx;
    const rawActive = num(raw.active_tab, 0);
    return rawActive >= 0 && rawActive < tabs.length ? rawActive : 0;
  })();

  const defaultValue = tabs[initialIdx] ? tabKey(tabs[initialIdx], initialIdx) : "0";
  const [active, setActive] = useAtomValue<string>(
    typeof raw.value === "string" ? raw.value : undefined,
    bindings?.value,
    defaultValue,
  );

  if (!tabs.length) return null;

  const accent = color(raw.accent);
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t, i) => tabKey(t, i) === active),
  );
  const current = tabs[activeIndex] ?? tabs[0];
  const hasPanelContent = tabs.some(
    (t) => hasBlocks(t.blocks) || Boolean(pick(t, "content", "body", "description")),
  );

  const selectTab = (key: string) => {
    setActive(key);
    emit("change");
  };

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label={text(raw.title) || "Tabs"}
        className="flex min-w-0 items-center gap-1 overflow-x-auto border-b border-[var(--aurora-line)]"
      >
        {tabs.map((tab, index) => {
          const key = tabKey(tab, index);
          const isActive = index === activeIndex;
          const label = pick(tab, "label", "text", "title", "name") || `Tab ${index + 1}`;
          const icon = text(tab.icon);
          const badge = pick(tab, "badge", "count");
          const href = safeUrl(tab.url ?? tab.href);
          const isExternal = Boolean(href && /^https:/i.test(href));

          const classes =
            "inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";
          const style = {
            borderBottomColor: isActive ? accent : "transparent",
            color: isActive ? accent : "var(--aurora-text2)",
            fontWeight: isActive ? 600 : 500,
          };

          const inner = (
            <>
              {icon ? <AtomIcon name={icon} size={15} /> : null}
              <span>{label}</span>
              {badge ? (
                <span className="rounded-full bg-[var(--aurora-glass2)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--aurora-text3)]">
                  {badge}
                </span>
              ) : null}
            </>
          );

          if (href && href !== "#") {
            return (
              <a
                key={key}
                id={`${id}-tab-${index}`}
                role="tab"
                href={href}
                aria-selected={isActive}
                aria-controls={hasPanelContent ? `${id}-panel` : undefined}
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={classes}
                style={style}
                onClick={() => selectTab(key)}
              >
                {inner}
              </a>
            );
          }

          return (
            <button
              key={key}
              id={`${id}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={hasPanelContent ? `${id}-panel` : undefined}
              className={classes}
              style={style}
              onClick={() => selectTab(key)}
            >
              {inner}
            </button>
          );
        })}
      </div>

      {hasPanelContent && current ? (
        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${activeIndex}`}
          className="mt-3 min-w-0"
        >
          {hasBlocks(current.blocks) ? (
            <div className="flex flex-col gap-3">
              <AtomBlocks blocks={current.blocks} />
            </div>
          ) : (
            <Rich value={pick(current, "content", "body", "description")} />
          )}
        </div>
      ) : null}
    </div>
  );
}
