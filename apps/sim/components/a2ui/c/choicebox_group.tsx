"use client";

import { useId } from "react";
import { Check } from "lucide-react";
import { AtomIcon } from "../shared/icon";
import {
  ActionLink,
  AtomCard,
  bool,
  color,
  EmptyNote,
  itemsOf,
  pick,
  rec,
  text,
  useAtomValue,
  type AtomProps,
} from "../shared";

export default function ChoiceboxGroup({ props, bindings, emit }: AtomProps<"choicebox_group">) {
  const uid = useId();
  const raw = rec(props);
  const label = pick(raw, "label", "question", "title");
  const name = text(props.name, `choice_${uid}`);
  const multiple = bool(props.multiple, false);
  const accent = color(props.accent);
  const submitLabel = text(props.submit_label);
  const items = itemsOf(raw, "items", "options");

  const initialSelected: string[] = Array.isArray(raw.value)
    ? raw.value.map((v) => text(v)).filter(Boolean)
    : text(raw.value)
      ? [text(raw.value)]
      : [];

  const [selected, setSelected] = useAtomValue<string[]>(
    Array.isArray(raw.value) ? raw.value.map((v) => text(v)).filter(Boolean) : undefined,
    bindings?.value,
    initialSelected,
  );

  if (!items.length) {
    return (
      <AtomCard title={label || undefined}>
        <EmptyNote>No choices available</EmptyNote>
      </AtomCard>
    );
  }

  const handleToggle = (val: string, disabled: boolean) => {
    if (disabled) return;
    if (multiple) {
      const next = selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val];
      setSelected(next);
    } else {
      setSelected([val]);
    }
    emit("change");
  };

  return (
    <AtomCard title={label || undefined} bodyClassName="flex flex-col gap-3">
      <div
        role={multiple ? "group" : "radiogroup"}
        aria-label={label || name}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {items.map((item, index) => {
          const val = pick(item, "value", "id") || String(index);
          const itemTitle = pick(item, "title", "label", "name") || `Option ${index + 1}`;
          const description = pick(item, "description", "desc", "subtitle");
          const icon = text(item.icon);
          const disabled = bool(item.disabled, false);
          const isChecked = selected.includes(val);
          const inputId = `${uid}-${index}`;

          return (
            <label
              key={index}
              htmlFor={inputId}
              className={`relative flex items-start gap-3 rounded-xl border p-3.5 transition-all focus-within:ring-2 focus-within:ring-[var(--aurora-accent)] ${
                disabled
                  ? "cursor-not-allowed opacity-45"
                  : "cursor-pointer hover:border-[var(--aurora-line2)]"
              }`}
              style={
                isChecked
                  ? {
                      borderColor: accent,
                      background: `color-mix(in srgb, ${accent} 10%, transparent)`,
                    }
                  : {
                      borderColor: "var(--aurora-line)",
                      background: "var(--aurora-glass2)",
                    }
              }
            >
              <input
                id={inputId}
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={val}
                checked={isChecked}
                disabled={disabled}
                onChange={() => handleToggle(val, disabled)}
                className="sr-only"
              />
              {icon ? (
                <span
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-card)]"
                  style={isChecked ? { color: accent } : undefined}
                >
                  <AtomIcon name={icon} size={18} />
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold leading-snug text-[var(--aurora-text)]">
                  {itemTitle}
                </span>
                {description ? (
                  <span className="mt-0.5 block text-[12.5px] leading-relaxed text-[var(--aurora-text2)]">
                    {description}
                  </span>
                ) : null}
              </span>
              <span
                aria-hidden
                className={`mt-0.5 flex size-4.5 shrink-0 items-center justify-center border transition-colors ${
                  multiple ? "rounded-md" : "rounded-full"
                }`}
                style={
                  isChecked
                    ? { background: accent, borderColor: accent, color: "#ffffff" }
                    : { borderColor: "var(--aurora-line2)", background: "var(--aurora-panel)" }
                }
              >
                {isChecked ? (
                  multiple ? (
                    <Check className="size-3 stroke-[3]" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-white" />
                  )
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {submitLabel ? (
        <div className="pt-1">
          <ActionLink
            label={submitLabel}
            variant="primary"
            onClick={() => emit("submit")}
          />
        </div>
      ) : null}
    </AtomCard>
  );
}
