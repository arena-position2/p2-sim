"use client";

import { cn } from "@sim/emcn";
import { Rich, text, type AtomProps } from "../shared";

export default function ConceptRung({ props }: AtomProps<"concept_rung">) {
  const kind = text(props.kind, "depth").toLowerCase() === "example" ? "example" : "depth";
  const badge = text(props.badge);
  const defaultLabel = kind === "example" ? "WORKED EXAMPLE" : badge ? `DEPTH ${badge}` : "DEPTH";
  const label = text(props.label, defaultLabel);
  const title = text(props.title);
  const body = text(props.body);
  const code = text(props.code);
  const codeCaption = text(props.code_caption);
  const takeaway = text(props.takeaway);

  if (!title && !body && !code && !takeaway) return null;

  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="flex min-w-0 flex-col gap-2.5 pb-6 last:pb-0">
      <div>
        <span
          className={cn(
            "inline-block rounded px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.07em]",
            kind === "example"
              ? "bg-[#0f172a] text-emerald-400"
              : "bg-[var(--aurora-selected)] text-[var(--aurora-accent)]",
          )}
        >
          {label}
        </span>
      </div>

      {title ? <h3 className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-[var(--aurora-text)]">{title}</h3> : null}

      {paragraphs.length ? (
        <div className="flex flex-col gap-2">
          {paragraphs.map((para, index) => (
            <Rich key={index} value={para} className="max-w-[62ch] text-[14px] leading-relaxed text-[var(--aurora-text)]" />
          ))}
        </div>
      ) : null}

      {code ? (
        <div className="flex flex-col gap-1.5">
          <pre className="overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[#0f172a] p-3.5 font-mono text-[12px] leading-relaxed text-slate-100">
            <code>{code}</code>
          </pre>
          {codeCaption ? <p className="text-[12px] italic text-[var(--aurora-text3)]">{codeCaption}</p> : null}
        </div>
      ) : null}

      {takeaway ? (
        <blockquote className="flex items-start gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2.5 font-mono text-[13px] leading-relaxed text-[var(--aurora-text)]">
          <span aria-hidden className="select-none font-bold text-[var(--aurora-accent)]">
            &gt;
          </span>
          <div className="min-w-0 flex-1">
            <Rich value={takeaway} className="text-[13px]" />
          </div>
        </blockquote>
      ) : null}
    </div>
  );
}
