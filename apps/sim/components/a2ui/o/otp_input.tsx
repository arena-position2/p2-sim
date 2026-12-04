"use client";

import { type ClipboardEvent, type KeyboardEvent, useId, useRef } from "react";
import { AtomCard, clamp, num, text, useAtomValue, type AtomProps } from "../shared";

export default function OtpInput({ props, bindings, emit }: AtomProps<"otp_input">) {
  const boxCount = clamp(Math.round(num(props.length, 6)), 2, 8);
  const label = text(props.label);
  const initialDigits = text(props.value).replace(/\D/g, "").slice(0, boxCount);
  const [rawValue, setValue] = useAtomValue<string>(
    props.value ?? undefined,
    bindings?.value,
    initialDigits,
  );

  const digits = text(rawValue).replace(/\D/g, "").slice(0, boxCount);
  const id = useId();
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const updateAt = (nextChars: string[], focusIndex?: number) => {
    const joined = nextChars.join("").replace(/\D/g, "").slice(0, boxCount);
    setValue(joined);
    emit("change");
    if (focusIndex !== undefined) {
      const clamped = clamp(focusIndex, 0, boxCount - 1);
      inputRefs.current[clamped]?.focus();
    }
  };

  const handleChange = (index: number, incoming: string) => {
    const cleaned = incoming.replace(/\D/g, "");
    const chars = Array.from({ length: boxCount }, (_, i) => digits[i] ?? "");
    if (!cleaned) {
      chars[index] = "";
      updateAt(chars);
      return;
    }
    if (cleaned.length > 1) {
      for (let k = 0; k < cleaned.length && index + k < boxCount; k += 1) {
        chars[index + k] = cleaned[k];
      }
      updateAt(chars, Math.min(index + cleaned.length, boxCount - 1));
      return;
    }
    chars[index] = cleaned;
    updateAt(chars, index < boxCount - 1 ? index + 1 : index);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const chars = Array.from({ length: boxCount }, (_, i) => digits[i] ?? "");
      if (chars[index]) {
        chars[index] = "";
        updateAt(chars, index);
      } else if (index > 0) {
        chars[index - 1] = "";
        updateAt(chars, index - 1);
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < boxCount - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    const chars = Array.from({ length: boxCount }, (_, i) => digits[i] ?? "");
    for (let k = 0; k < pasted.length && index + k < boxCount; k += 1) {
      chars[index + k] = pasted[k];
    }
    updateAt(chars, Math.min(index + pasted.length, boxCount - 1));
  };

  return (
    <AtomCard bodyClassName="flex flex-col gap-2.5">
      {label ? (
        <label htmlFor={`${id}-0`} className="text-[13px] font-semibold text-[var(--aurora-text)]">
          {label}
        </label>
      ) : null}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label || "One-time passcode"}>
        {Array.from({ length: boxCount }, (_, index) => {
          const char = digits[index] ?? "";
          const filled = Boolean(char);
          return (
            <input
              key={index}
              id={`${id}-${index}`}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={char}
              aria-label={`Digit ${index + 1} of ${boxCount}`}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={(e) => handlePaste(index, e)}
              onFocus={(e) => e.currentTarget.select()}
              className={
                "h-13 w-11 rounded-xl border-2 text-center font-mono text-[20px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] " +
                (filled
                  ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)]"
                  : "border-[var(--aurora-line2)] bg-[var(--aurora-inset)] text-[var(--aurora-text)]")
              }
            />
          );
        })}
      </div>
    </AtomCard>
  );
}
