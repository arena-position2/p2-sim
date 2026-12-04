"use client";

import { useId } from "react";
import { bool, clamp, list, num, optNum, text, useAtomValue, type AtomProps } from "../shared";

export default function FormSlider({ props, emit, bindings }: AtomProps<"form_slider">) {
  const uid = useId();
  const label = text(props.label);
  const name = text(props.name, `slider_${uid}`);
  const min = num(props.min, 0);
  const rawMax = num(props.max, 100);
  const max = rawMax > min ? rawMax : min + 100;
  const step = Math.max(0.001, optNum(props.step) ?? 1);
  const variant = text(props.variant, "continuous").toLowerCase() === "discrete" ? "discrete" : "continuous";
  const unit = text(props.unit);
  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase());
  const required = bool(props.required, false) || rules.includes("required");

  const propValue = optNum(props.value);
  const initial = clamp(propValue ?? optNum(props.default_value) ?? min, min, max);
  const [value, setValue] = useAtomValue<number>(propValue, bindings?.value, initial);

  const safeValue = clamp(Number.isFinite(value) ? value : initial, min, max);
  const pct = max > min ? ((safeValue - min) / (max - min)) * 100 : 0;
  const formattedUnit = unit ? (unit.startsWith("%") ? unit : ` ${unit}`) : "";

  const tickCount = variant === "discrete" ? Math.floor((max - min) / step) + 1 : 0;
  const showTicks = variant === "discrete" && tickCount >= 2 && tickCount <= 21;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        {label ? (
          <label htmlFor={uid} className="text-[13px] font-semibold text-[var(--aurora-text)]">
            {label}
            {required ? <span className="ml-0.5 text-[var(--aurora-bad-text)]">*</span> : null}
          </label>
        ) : (
          <span />
        )}
        <span className="rounded-full border border-[var(--aurora-accent)]/30 bg-[var(--aurora-selected)] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-[var(--aurora-accent)]">
          {safeValue}
          {formattedUnit}
        </span>
      </div>

      <div className="relative flex items-center py-1">
        <input
          id={uid}
          type="range"
          name={name}
          aria-label={label || name}
          min={min}
          max={max}
          step={step}
          value={safeValue}
          onChange={(e) => {
            setValue(Number(e.target.value));
            emit("change");
          }}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none accent-[var(--aurora-accent)] focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          style={{
            background: `linear-gradient(to right, var(--aurora-accent) 0%, var(--aurora-accent) ${pct}%, var(--aurora-track) ${pct}%, var(--aurora-track) 100%)`,
          }}
        />
      </div>

      {showTicks ? (
        <div aria-hidden="true" className="flex items-center justify-between px-1">
          {Array.from({ length: tickCount }, (_, i) => {
            const tickVal = min + i * step;
            const active = tickVal <= safeValue;
            return (
              <span
                key={i}
                className={`size-1 rounded-full ${active ? "bg-[var(--aurora-accent)]" : "bg-[var(--aurora-line2)]"}`}
              />
            );
          })}
        </div>
      ) : null}

      <div className="flex items-center justify-between font-mono text-[11px] text-[var(--aurora-text3)]">
        <span>
          {min}
          {formattedUnit}
        </span>
        <span>
          {max}
          {formattedUnit}
        </span>
      </div>
    </div>
  );
}
