"use client";

import { cnTab, isRec, list, pick, text, useAtomValue, type AtomProps } from "../shared";

interface SegOption {
  label: string;
  value: string;
}

export default function SegmentedControl({ props, emit, bindings }: AtomProps<"segmented_control">) {
  const rawOptions = list(props.options);
  const options: SegOption[] = rawOptions
    .map((item, idx) => {
      if (isRec(item)) {
        const val = text(item.value ?? item.id ?? item.label, String(idx));
        const lbl = pick(item, "label", "title", "name", "value") || val;
        return { label: lbl, value: val };
      }
      const s = text(item);
      return s ? { label: s, value: s } : null;
    })
    .filter((o): o is SegOption => o !== null);

  const label = pick(props, "label", "name");
  const initial = text(props.selected_value ?? (props as Record<string, unknown>).selected) || options[0]?.value || "";
  const [selected, setSelected] = useAtomValue<string>(
    props.selected_value ?? undefined,
    bindings?.selected_value,
    initial,
  );

  if (!options.length) return null;

  const activeValue = options.some((o) => o.value === selected) ? selected : options[0].value;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <div className="text-[12px] font-semibold text-[var(--aurora-text2)]">{label}</div>
      ) : null}
      <div
        role="radiogroup"
        aria-label={label || "Segmented control"}
        className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-1"
      >
        {options.map((opt) => {
          const isSelected = opt.value === activeValue;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelected(opt.value);
                emit("change");
              }}
              className={cnTab(isSelected)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
