"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pick, type AtomProps } from "../shared";

export default function CopyCodeButton({ props, emit }: AtomProps<"copy_code_button">) {
  const value = pick(props, "text_to_copy", "code", "text", "value");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
    emit("press");
  };

  return (
    <div className="inline-block">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3 py-1.5 text-[13px] font-medium text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        {copied ? (
          <>
            <Check aria-hidden className="size-3.5 text-[var(--aurora-done)]" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy aria-hidden className="size-3.5 text-[var(--aurora-text2)]" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}
