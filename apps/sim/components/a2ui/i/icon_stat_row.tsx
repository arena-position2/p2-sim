"use client";

import { AtomIcon } from "../shared/icon";
import { AtomCard, clamp, color, EmptyNote, itemsOf, num, pick, text, type AtomProps } from "../shared";

const GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
};

export default function IconStatRow({ props }: AtomProps<"icon_stat_row">) {
  const stats = itemsOf(props, "stats", "items");
  const defaultAccent = color(props.accent, "var(--aurora-accent)");

  if (!stats.length) {
    return (
      <AtomCard>
        <EmptyNote>No stats provided.</EmptyNote>
      </AtomCard>
    );
  }

  const cols = clamp(Math.min(stats.length, Math.round(num(props.cols, 4))), 1, 6);

  return (
    <AtomCard bodyClassName="p-0" className="overflow-hidden !p-0">
      <div className={`grid divide-x divide-y divide-[var(--aurora-line)] ${GRID_COLS[cols] ?? GRID_COLS[4]}`}>
        {stats.map((stat, idx) => {
          const accent = color(stat.accent ?? stat.color, defaultAccent);
          const iconName = text(stat.icon);
          const prefix = text(stat.prefix);
          const value = text(stat.value, "—");
          const suffix = text(stat.suffix);
          const label = pick(stat, "label", "title", "name");
          const sub = pick(stat, "sub", "subtitle", "hint");

          return (
            <div key={idx} className="flex min-w-0 flex-col items-center px-3 py-5 text-center">
              <div
                className="mb-2.5 inline-flex size-10 items-center justify-center rounded-full"
                style={{
                  backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
                  color: accent,
                }}
              >
                <AtomIcon name={iconName || "sparkles"} size={22} />
              </div>
              <div
                className="flex max-w-full items-baseline justify-center truncate text-[24px] font-extrabold leading-none tracking-[-0.03em] sm:text-[28px]"
                style={{ color: accent }}
              >
                {prefix ? <span className="text-[15px] font-bold">{prefix}</span> : null}
                <span>{value}</span>
                {suffix ? <span className="text-[15px] font-bold">{suffix}</span> : null}
              </div>
              {label ? (
                <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text2)]">
                  {label}
                </div>
              ) : null}
              {sub ? (
                <div className="mt-0.5 text-[11px] text-[var(--aurora-text3)]">{sub}</div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AtomCard>
  );
}
