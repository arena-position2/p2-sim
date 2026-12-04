"use client";

import { AURORA_UI } from "@/app/app-builder/aurora-ui";
import { AtomIcon } from "../shared/icon";
import { itemsOf, pick, rec, text, brandColor, type AtomProps } from "../shared";

export default function StoreHero({ props, emit }: AtomProps<"store_hero">) {
  const badge = text(props.badge);
  const title = text(props.title, "Discover products");
  const body = text(props.body);
  const primary = text(props.primary_label, "Shop Now");
  const secondary = text(props.secondary_label);
  const stats = itemsOf(rec(props), "stats").slice(0, 4);

  return (
    <section className="aurora-g @container flex h-full min-w-0 flex-col p-4 sm:p-5">
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 items-stretch gap-4 @[720px]:grid-cols-2">
        <div className="flex h-full min-w-0 flex-col justify-between gap-5">
          <div className="flex min-w-0 flex-col gap-3">
            {badge ? (
              <span className="inline-flex w-fit items-center rounded-full bg-[var(--aurora-running-bg)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-running-text)]">
                {badge}
              </span>
            ) : null}
            <h2 className="text-[26px] font-bold leading-tight tracking-[-0.03em] text-[var(--aurora-text)] sm:text-[30px]">{title}</h2>
            {body ? <p className="max-w-[36rem] text-[14px] leading-relaxed text-[var(--aurora-text2)]">{body}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={AURORA_UI.buttonPrimary} onClick={() => emit("press")}>
              {props.primary_icon ? <AtomIcon name={props.primary_icon} size={16} /> : null}
              {primary}
            </button>
            {secondary ? (
              <button type="button" className={AURORA_UI.buttonSecondary} onClick={() => emit("select")}>
                {props.secondary_icon ? <AtomIcon name={props.secondary_icon} size={16} /> : null}
                {secondary}
              </button>
            ) : null}
          </div>
        </div>
        <div className="grid h-full min-h-[180px] grid-cols-2 overflow-hidden rounded-2xl border border-[var(--aurora-line)]">
          {(stats.length ? stats : [{ value: "—", label: "Products" }]).map((stat, index) => {
            const tone = brandColor(index);
            return (
              <div
                key={index}
                className="flex min-w-0 flex-col items-center justify-center border-[var(--aurora-line)] px-3 py-4 text-center [&:nth-child(odd)]:border-r [&:nth-child(-n+2)]:border-b"
                style={{ background: `color-mix(in srgb, ${tone} 16%, transparent)` }}
              >
                <div className="text-[22px] font-bold tracking-[-0.02em] sm:text-[26px]" style={{ color: tone }}>
                  {pick(stat, "value", "stat", "title") || "—"}
                </div>
                <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text3)]">
                  {pick(stat, "label", "name", "title")}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
