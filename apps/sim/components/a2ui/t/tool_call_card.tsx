"use client";

import { Check, Copy, Terminal } from "lucide-react";
import { useState } from "react";
import { AtomCard, optNum, Pill, rec, text, type AtomProps, type Tone } from "../shared";

function formatPayload(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        return JSON.stringify(JSON.parse(trimmed), null, 2);
      } catch {
        return value;
      }
    }
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return text(value);
  }
}

function statusMeta(status: string): { tone: Tone; label: string } {
  const normalized = status.toLowerCase();
  if (normalized === "success" || normalized === "ok" || normalized === "completed") {
    return { tone: "success", label: "success" };
  }
  if (normalized === "error" || normalized === "failed") {
    return { tone: "error", label: "error" };
  }
  if (normalized === "running" || normalized === "in_progress") {
    return { tone: "info", label: "running" };
  }
  return { tone: "neutral", label: normalized || "pending" };
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => undefined);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

export default function ToolCallCard({ props }: AtomProps<"tool_call_card">) {
  const raw = rec(props);
  const toolName = text(props.tool_name ?? raw.name, "tool");
  const { tone, label: statusLabel } = statusMeta(text(props.status, "running"));
  const latency = optNum(props.latency_ms);
  const argsStr = formatPayload(props.args ?? raw.arguments ?? raw.input);
  const errorStr = text(props.error);
  const resultStr = errorStr ? "" : formatPayload(props.result ?? raw.output);

  return (
    <AtomCard
      title={
        <span className="inline-flex items-center gap-2 font-mono text-[14px]">
          <Terminal aria-hidden className="size-4 text-[var(--aurora-accent)]" />
          <span className="truncate">{toolName}</span>
        </span>
      }
      actions={
        <div className="flex items-center gap-2">
          {latency !== undefined ? (
            <span className="font-mono text-[12px] text-[var(--aurora-text3)]">
              {latency >= 1000 ? `${(latency / 1000).toFixed(2)}s` : `${Math.round(latency)}ms`}
            </span>
          ) : null}
          <Pill tone={tone} dot>
            {statusLabel}
          </Pill>
        </div>
      }
      bodyClassName="flex flex-col gap-3"
    >
      {argsStr ? (
        <div className="min-w-0">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text3)]">
              Arguments
            </span>
            <CopyButton value={argsStr} label="arguments" />
          </div>
          <pre className="m-0 overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3 font-mono text-[12px] leading-relaxed text-[var(--aurora-text)]">
            {argsStr}
          </pre>
        </div>
      ) : null}

      {errorStr ? (
        <div className="min-w-0">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-bad-text)]">
            Error
          </div>
          <pre className="m-0 overflow-x-auto rounded-xl border border-[var(--aurora-bad-text)]/30 bg-[var(--aurora-bad-bg)] p-3 font-mono text-[12px] leading-relaxed text-[var(--aurora-bad-text)]">
            {errorStr}
          </pre>
        </div>
      ) : resultStr ? (
        <div className="min-w-0">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text3)]">
              Result
            </span>
            <CopyButton value={resultStr} label="result" />
          </div>
          <pre className="m-0 overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3 font-mono text-[12px] leading-relaxed text-[var(--aurora-text)]">
            {resultStr}
          </pre>
        </div>
      ) : null}
    </AtomCard>
  );
}
