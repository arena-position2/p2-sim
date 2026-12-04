"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { isRec, text, useAtomValue, type AtomProps, type Rec } from "../shared";

export default function DomainPicker({ props, bindings, emit }: AtomProps<"domain_picker">) {
  const raw = props as Rec;
  const defaultOption = props.default_option;
  const freeEntry = props.free_entry;

  const pillLabel =
    (isRec(defaultOption) ? text(defaultOption.label) : text(defaultOption)) || "From my profile";
  const placeholder =
    (isRec(freeEntry) ? text(freeEntry.placeholder) : text(freeEntry)) || "Or type a domain…";
  const defaultDomains = text(props.default_domains);

  const [value, setValue] = useAtomValue<string>(
    typeof raw.value === "string" ? raw.value : undefined,
    bindings?.value ?? bindings?.target,
    defaultDomains,
  );
  const [customText, setCustomText] = useState(
    value && value !== defaultDomains ? value : "",
  );
  const usingDefault = customText.trim() === "";

  const handleUseDefault = () => {
    setCustomText("");
    setValue(defaultDomains);
    emit("change");
  };

  const handleInputChange = (next: string) => {
    setCustomText(next);
    setValue(next || defaultDomains);
    emit("change");
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={usingDefault}
        onClick={handleUseDefault}
        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
          usingDefault
            ? "border-[var(--aurora-accent)] bg-[var(--aurora-accent)] text-white"
            : "border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]"
        }`}
      >
        {usingDefault ? <Check className="size-3.5 shrink-0" /> : null}
        <span>{pillLabel}</span>
      </button>
      <input
        type="text"
        value={customText}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-[160px] flex-1 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3 py-2 text-[14px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus:border-[var(--aurora-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--aurora-accent)]/30"
      />
    </div>
  );
}
