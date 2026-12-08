"use client";

import { useState } from "react";
import {
  bool,
  color,
  Eyebrow,
  itemsOf,
  pick,
  safeUrl,
  text,
  useAtomValue,
  type AtomProps,
  type Rec,
} from "../shared";

function chipValue(chip: Rec, index: number): string {
  if (chip.value !== undefined && chip.value !== null) return text(chip.value);
  return pick(chip, "id", "label", "title", "name", "text") || String(index);
}

export default function ChipGroup({ props, emit, bindings }: AtomProps<"chip_group">) {
  const raw = props as Rec;
  const chips = itemsOf(props, "chips");
  const label = text(props.label);
  const scroll = text(props.layout, "wrap").toLowerCase() === "scroll";
  const sameTab = bool(props.same_tab, false);
  const singleSelect = raw.value !== undefined || Boolean(bindings?.value);

  const initialSelected = (() => {
    const preselected = chips.find((chip) => bool(chip.active));
    if (preselected) return chipValue(preselected, chips.indexOf(preselected));
    return chips[0] ? chipValue(chips[0], 0) : "";
  })();

  const [selectedValue, setSelectedValue] = useAtomValue<string>(
    typeof raw.value === "string" ? raw.value : undefined,
    bindings?.value,
    initialSelected,
  );

  const [activeSet, setActiveSet] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    chips.forEach((chip, index) => {
      if (bool(chip.active)) initial[index] = true;
    });
    return initial;
  });

  if (!chips.length) return null;

  return (
    <div className="min-w-0">
      {label ? <Eyebrow className="mb-2">{label}</Eyebrow> : null}
      <div
        className={
          scroll
            ? "flex flex-nowrap gap-2 overflow-x-auto pb-1.5 [scrollbar-width:none]"
            : "flex flex-wrap gap-2"
        }
      >
        {chips.map((chip, index) => {
          const chipLabel = pick(chip, "label", "title", "name", "text");
          if (!chipLabel) return null;
          const val = chipValue(chip, index);
          const isActive = singleSelect ? selectedValue === val : Boolean(activeSet[index]);
          const customColor = text(chip.color) ? color(chip.color) : undefined;
          const href = safeUrl(chip.url ?? chip.href);

          const style = customColor
            ? isActive
              ? { background: customColor, color: "#ffffff", borderColor: customColor }
              : {
                  background: `color-mix(in srgb, ${customColor} 14%, transparent)`,
                  color: customColor,
                  borderColor: `color-mix(in srgb, ${customColor} 32%, transparent)`,
                }
            : undefined;

          const baseClasses =
            "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 py-1 text-[12px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";
          const toneClasses = customColor
            ? ""
            : isActive
              ? "border-transparent bg-[var(--aurora-accent)] text-white"
              : "border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)] hover:text-[var(--aurora-text)]";

          if (href && href !== "#") {
            const external = /^https:/i.test(href) && !sameTab;
            return (
              <a
                key={index}
                href={href}
                className={`${baseClasses} ${toneClasses}`}
                style={style}
                onClick={() => emit("press")}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {chipLabel}
              </a>
            );
          }

          return (
            <button
              key={index}
              type="button"
              aria-pressed={isActive}
              className={`${baseClasses} ${toneClasses} cursor-pointer`}
              style={style}
              onClick={() => {
                if (singleSelect) {
                  setSelectedValue(val);
                  emit("change");
                } else {
                  setActiveSet((prev) => ({ ...prev, [index]: !prev[index] }));
                }
                emit("press");
              }}
            >
              {chipLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
