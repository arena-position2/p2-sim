"use client";

import { Play } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { AtomBlocks } from "../shared/blocks";
import { AtomCard, color, isRec, text, type AtomProps } from "../shared";

const DEFAULT_SAMPLE = '{ "type": "heading", "level": 2, "text": "Hello from Live Edit" }';

export default function LiveEdit({ props, emit }: AtomProps<"live_edit">) {
  const placeholder = text(props.placeholder, DEFAULT_SAMPLE);
  const accent = color(props.accent);
  const [source, setSource] = useState(placeholder);
  const [rendered, setRendered] = useState<Record<string, unknown> | null>(() => {
    try {
      const parsed: unknown = JSON.parse(placeholder);
      return isRec(parsed) ? parsed : null;
    } catch {
      return null;
    }
  });
  const [error, setError] = useState<string | null>(null);

  const runPreview = () => {
    const trimmed = source.trim();
    if (!trimmed) {
      setRendered(null);
      setError(null);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (!isRec(parsed)) {
        setError("Expected a JSON object describing an atom block.");
        return;
      }
      setError(null);
      setRendered(parsed);
      emit("submit");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      runPreview();
    }
  };

  return (
    <AtomCard
      eyebrow="Live Editor"
      title="Atom JSON Playground"
      actions={
        <button
          type="button"
          onClick={runPreview}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          style={{ background: accent }}
        >
          <Play aria-hidden className="size-3.5" />
          <span>Render</span>
        </button>
      }
      bodyClassName="flex flex-col gap-3"
    >
      <div className="overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[#0b1120]">
        <textarea
          aria-label="Atom JSON source"
          spellCheck={false}
          value={source}
          placeholder={placeholder}
          onChange={(e) => {
            setSource(e.target.value);
            emit("change");
          }}
          onKeyDown={onKeyDown}
          rows={5}
          className="block w-full resize-y bg-transparent p-3.5 font-mono text-[12px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <div className="flex items-center justify-between border-t border-slate-800 px-3.5 py-1.5 font-mono text-[11px] text-slate-400">
          <span>Ctrl/Cmd + Enter to render</span>
          <span>{source.length} chars</span>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--aurora-bad-text)]/30 bg-[var(--aurora-bad-bg)] px-3.5 py-2 font-mono text-[12px] text-[var(--aurora-bad-text)]"
        >
          {error}
        </div>
      ) : null}

      <div className="min-h-[72px] rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4">
        {rendered ? (
          <AtomBlocks blocks={[rendered]} />
        ) : (
          <div className="text-center text-[12px] text-[var(--aurora-text3)]">
            Enter a valid atom JSON object and click Render to preview.
          </div>
        )}
      </div>
    </AtomCard>
  );
}
