"use client";

import { ArrowDown, ArrowRight, Braces, Sparkles, Terminal } from "lucide-react";
import { color, list, text, type AtomProps } from "../shared";

function formatSchema(raw: unknown): string {
  if (raw === undefined || raw === null || raw === "") return '{ "blocks": [] }';
  if (typeof raw === "object") {
    try {
      return JSON.stringify(raw, null, 2);
    } catch {
      return "{}";
    }
  }
  const str = text(raw);
  try {
    return JSON.stringify(JSON.parse(str), null, 2);
  } catch {
    return str;
  }
}

export default function PromptToSchema({ props }: AtomProps<"prompt_to_schema">) {
  const prompt = text(props.prompt, "Describe what you'd like to create.");
  const schemaStr = formatSchema(props.schema);
  const output = text(props.output, "Rendered output");
  const accent = color(props.accent, "var(--aurora-accent)");

  const rawLabels = list(props.labels).map((l) => text(l)).filter(Boolean);
  const labels: [string, string, string] = [
    rawLabels[0] ?? "Natural language",
    rawLabels[1] ?? "Generated schema",
    rawLabels[2] ?? "Rendered page",
  ];

  return (
    <section className="aurora-g min-w-0 !rounded-2xl p-4 sm:p-5">
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1fr)]">
        <div
          className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)]"
          style={{ background: `color-mix(in srgb, ${accent} 8%, var(--aurora-inset))` }}
        >
          <div className="flex items-center gap-1.5 border-b border-[var(--aurora-line)] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
            <Sparkles className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{labels[0]}</span>
          </div>
          <div className="flex-1 p-3.5 text-[13px] italic leading-relaxed text-[var(--aurora-text)]">“{prompt}”</div>
        </div>

        <div className="flex items-center justify-center text-[var(--aurora-text3)]" aria-hidden>
          <ArrowRight className="hidden size-4 md:block" />
          <ArrowDown className="size-4 md:hidden" />
        </div>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]">
          <div className="flex items-center gap-1.5 border-b border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--aurora-text2)]">
            <Braces className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{labels[1]}</span>
          </div>
          <pre className="m-0 flex-1 overflow-x-auto p-3.5 font-mono text-[12px] leading-relaxed text-[var(--aurora-text)]">{schemaStr}</pre>
        </div>

        <div className="flex items-center justify-center text-[var(--aurora-text3)]" aria-hidden>
          <ArrowRight className="hidden size-4 md:block" />
          <ArrowDown className="size-4 md:hidden" />
        </div>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)]">
          <div className="flex items-center gap-1.5 border-b border-[var(--aurora-done)]/20 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--aurora-done)]">
            <Terminal className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{labels[2]}</span>
          </div>
          <div className="flex-1 p-3.5 text-[13px] font-medium leading-relaxed text-[var(--aurora-text)]">{output}</div>
        </div>
      </div>
    </section>
  );
}
