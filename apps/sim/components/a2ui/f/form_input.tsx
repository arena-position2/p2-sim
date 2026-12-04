"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { bool, list, text, useAtomValue, type AtomProps } from "../shared";

const VALID_TYPES = new Set(["text", "email", "password", "number", "url"]);

export default function FormInput({ props, emit, bindings }: AtomProps<"form_input">) {
  const uid = useId();
  const label = text(props.label);
  const name = text(props.name, `input_${uid}`);
  const rawType = text(props.type, "text").toLowerCase();
  const inputType = VALID_TYPES.has(rawType) ? rawType : "text";
  const placeholder = text(props.placeholder);
  const hint = text(props.hint);
  const error = text(props.error);
  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase());
  const required = bool(props.required, false) || rules.includes("required");

  const propValue = props.value !== undefined && props.value !== null ? text(props.value) : undefined;
  const initial = text(props.default_value);
  const [value, setValue] = useAtomValue<string>(propValue, bindings?.value, initial);
  const [showPassword, setShowPassword] = useState(false);

  const effectiveType = inputType === "password" && showPassword ? "text" : inputType;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? (
        <label htmlFor={uid} className="text-[13px] font-medium leading-5 text-[var(--aurora-text2)]">
          {label}
          {required ? <span className="ml-0.5 text-[var(--aurora-bad-text)]">*</span> : null}
        </label>
      ) : null}
      <div className="relative flex min-w-0 items-center">
        <input
          id={uid}
          type={effectiveType}
          name={name}
          aria-label={label || placeholder || name}
          aria-invalid={error ? true : undefined}
          placeholder={placeholder || undefined}
          required={required}
          value={value ?? ""}
          onChange={(e) => {
            setValue(e.target.value);
            emit("change");
          }}
          className={`h-10 w-full min-w-0 rounded-xl border bg-[var(--aurora-inset)] px-3 text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] outline-none transition-colors focus:ring-2 ${
            inputType === "password" ? "pr-9" : ""
          } ${
            error
              ? "border-[var(--aurora-bad-text)] focus:border-[var(--aurora-bad-text)] focus:ring-[var(--aurora-bad-text)]/20"
              : "border-[var(--aurora-line2)] focus:border-[var(--aurora-accent)] focus:ring-[var(--aurora-accent)]/20"
          }`}
        />
        {inputType === "password" ? (
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 inline-flex cursor-pointer items-center justify-center rounded p-1 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          >
            {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        ) : null}
      </div>
      {hint && !error ? <p className="text-[12px] text-[var(--aurora-text3)]">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-[12px] text-[var(--aurora-bad-text)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
