"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { isRec, list, pick, text, type AtomProps } from "../shared";

const SHELL_PROMPTS: Record<string, string> = {
  bash: "$",
  zsh: "%",
  powershell: "PS>",
  cmd: ">",
};

interface TerminalLine {
  kind: "command" | "output";
  content: string;
}

export default function TerminalBlock({ props, emit }: AtomProps<"terminal_block">) {
  const shell = text(props.shell, "bash").toLowerCase();
  const prompt = SHELL_PROMPTS[shell] ?? "$";
  const command = text(props.command);
  const output = text(props.output);
  const rawLines = list(props.lines);

  const lines: TerminalLine[] = [];
  if (rawLines.length) {
    for (const entry of rawLines) {
      if (isRec(entry)) {
        const content = pick(entry, "content", "text", "command", "line");
        if (!content) continue;
        const kind = text(entry.type).toLowerCase() === "command" ? "command" : "output";
        lines.push({ kind, content });
      } else {
        const content = text(entry);
        if (content) lines.push({ kind: "output", content });
      }
    }
  } else {
    if (command) lines.push({ kind: "command", content: command });
    if (output) lines.push({ kind: "output", content: output });
  }

  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!lines.length) return null;

  const copyPayload =
    command ||
    lines
      .filter((l) => l.kind === "command")
      .map((l) => l.content)
      .join("\n") ||
    lines.map((l) => l.content).join("\n");

  const handleCopy = async () => {
    if (!copyPayload) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyPayload);
      }
      setCopied(true);
      emit("press");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-[#2a2f45] bg-[#141724] font-mono text-[12.5px] shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-[#252a3d] bg-[#1c2033] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span aria-hidden className="inline-block size-2.5 rounded-full bg-[#ff5f56]" />
          <span aria-hidden className="inline-block size-2.5 rounded-full bg-[#ffbd2e]" />
          <span aria-hidden className="inline-block size-2.5 rounded-full bg-[#27c93f]" />
          <span className="ml-1.5 text-[11px] font-medium text-[#94a3b8]">{shell}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied command" : "Copy command"}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#333a54] bg-[#141724] px-2 py-0.5 text-[11px] text-[#cbd5e1] transition-colors hover:border-[#4b557a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          {copied ? <Check className="size-3 text-[#22c55e]" /> : <Copy className="size-3" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <pre className="m-0 overflow-x-auto px-4 py-3.5 leading-relaxed">
        <code className="flex flex-col gap-1.5">
          {lines.map((line, index) =>
            line.kind === "command" ? (
              <span key={index} className="whitespace-pre-wrap break-words text-[#e2e8f0]">
                <span aria-hidden className="mr-2 select-none text-[#a78bfa]">
                  {prompt}
                </span>
                {line.content}
              </span>
            ) : (
              <span key={index} className="whitespace-pre-wrap break-words text-[#94a3b8]">
                {line.content}
              </span>
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
