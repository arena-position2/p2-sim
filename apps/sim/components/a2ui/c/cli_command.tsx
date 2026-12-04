"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { AtomCard, EmptyNote, text, type AtomProps } from "../shared";

export default function CliCommand({ props, emit }: AtomProps<"cli_command">) {
  const command = text(props.command);
  const [copied, setCopied] = useState(false);

  if (!command) {
    return (
      <AtomCard>
        <EmptyNote>No command specified</EmptyNote>
      </AtomCard>
    );
  }

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    emit("press");
  };

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-[#14151f] px-4 py-3 font-mono text-[13px] text-[#e2e8f0] shadow-sm">
      <Terminal aria-hidden className="size-4 shrink-0 text-[#a78bfa]" />
      <span aria-hidden className="select-none font-semibold text-[#a78bfa]">
        $
      </span>
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[#f1f5f9] [scrollbar-width:thin]">
        {command}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied command" : "Copy command"}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#cbd5e1] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-emerald-400" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}
