"use client";

import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { bool, list, pick, records, text, useAtomValue, type AtomProps } from "../shared";

export default function FormSelect({ props, emit, bindings }: AtomProps<"form_select">) {
  const uid = useId();
  const label = text(props.label);
  const name = text(props.name, `select_${uid}`);
  const placeholder = text(props.placeholder);
  const options = records(props.options).map((opt, index) => {
    const value = text(opt.value ?? opt.name ?? opt.label, `opt_${index}`);
    const optLabel = pick(opt, "label", "title", "value", "name") || value;
    return { value, label: optLabel };
  });

  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase());
  const required = bool(props.required, false) || rules.includes("required");

  const propValue = props.value !== undefined && props.value !== null ? text(props.value) : undefined;
  const initial = text(props.selected_value ?? props.default_value);
  const [selected, setSelected] = useAtomValue<string>(propValue, bindings?.value, initial);

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? (
        <label htmlFor={uid} className="text-[13px] font-medium leading-5 text-[var(--aurora-text2)]">
          {label}
          {required ? <span className="ml-0.5 text-[var(--aurora-bad-text)]">*</span> : null}
        </label>
      ) : null}
      <div className="relative min-w-0">
        <select
          id={uid}
          name={name}
          aria-label={label || placeholder || name}
          required={required}
          value={selected ?? ""}
          onChange={(e) => {
            setSelected(e.target.value);
            emit("change");
          }}
          className="h-10 w-full min-w-0 cursor-pointer appearance-none rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] pl-3 pr-9 text-[13px] text-[var(--aurora-text)] outline-none transition-colors focus:border-[var(--aurora-accent)] focus:ring-2 focus:ring-[var(--aurora-accent)]/20"
        >
          {placeholder || !selected ? (
            <option value="" disabled={required && Boolean(placeholder)}>
              {placeholder || "Select an option…"}
            </option>
          ) : null}
          {options.map((opt, index) => (
            <option key={`${opt.value}-${index}`} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--aurora-text3)]"
        />
      </div>
    </div>
  );
}
