"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { EmptyNote, itemsOf, pick, rec, text, type AtomProps } from "../shared";

interface SnippetEntry {
  label: string;
  code: string;
  language: string;
}

export default function CodeSnippetPair({ props, emit }: AtomProps<"code_snippet_pair">) {
  const raw = rec(props);
  const sharedLang = text(props.language);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const fromArray = itemsOf(raw, "snippets", "items")
    .map((item, idx) => ({
      label: pick(item, "label", "title", "name") || `Snippet ${idx + 1}`,
      code: pick(item, "code", "content", "text"),
      language: text(item.language) || sharedLang,
    }))
    .filter((s) => s.code);

  const snippets: SnippetEntry[] = fromArray.length
    ? fromArray
    : [
        {
          label: pick(raw, "left_label", "label1") || "Before",
          code: pick(raw, "left_code", "code1", "before"),
          language: sharedLang,
        },
        {
          label: pick(raw, "right_label", "label2") || "After",
          code: pick(raw, "right_code", "code2", "after"),
          language: sharedLang,
        },
      ].filter((s) => s.code);

  if (!snippets.length) {
    return <EmptyNote>No code snippets provided</EmptyNote>;
  }

  const handleCopy = async (code: string, idx: number) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        setCopiedIdx(idx);
        window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1800);
      }
    } catch {
      // Clipboard may be unavailable
    }
    emit("press");
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
      {snippets.map((snippet, idx) => (
        <div
          key={idx}
          className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#161b22] px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#cbd5e1]">
                {snippet.label}
              </span>
              {snippet.language ? (
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#94a3b8]">
                  {snippet.language}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(snippet.code, idx)}
              aria-label={`Copy ${snippet.label}`}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-[#cbd5e1] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
            >
              {copiedIdx === idx ? (
                <Check className="size-3 text-emerald-400" />
              ) : (
                <Copy className="size-3" />
              )}
              <span>{copiedIdx === idx ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <pre className="flex-1 overflow-x-auto p-3.5 font-mono text-[12.5px] leading-relaxed text-[#e2e8f0]">
            <code>{snippet.code}</code>
          </pre>
        </div>
      ))}
    </div>
  );
}
