"use client";

import { useState } from "react";
import { ActionLink, AtomCard, Pill, text, type AtomProps, type Tone } from "../shared";

const STATES: Record<string, { label: string; tone: Tone }> = {
  waiting: { label: "Needs approval", tone: "warning" },
  running: { label: "Running", tone: "info" },
  done: { label: "Done", tone: "success" },
  denied: { label: "Denied", tone: "neutral" },
  failed: { label: "Failed", tone: "error" },
};

export default function ToolApproval({ props, emit }: AtomProps<"tool_approval">) {
  const [decision, setDecision] = useState<"approve" | "deny" | null>(null);
  const state = decision === "approve" ? "running" : decision === "deny" ? "denied" : text(props.state, "waiting");
  const config = STATES[state] ?? STATES.waiting;
  const waiting = state === "waiting";
  const input = props.input;
  const inputText = typeof input === "string" ? input : input == null ? "" : JSON.stringify(input, null, 2);
  const error = text(props.error);

  const decide = (choice: "approve" | "deny") => {
    setDecision(choice);
    emit(choice);
  };

  return (
    <AtomCard
      eyebrow="Approval"
      title={text(props.tool, "Tool call")}
      subtitle={text(props.summary) || undefined}
      actions={<Pill tone={config.tone}>{config.label}</Pill>}
      footer={
        waiting ? (
          <div className="flex flex-wrap items-center gap-2">
            <ActionLink label="Allow" variant="primary" onClick={() => decide("approve")} />
            <ActionLink label="Deny" variant="secondary" onClick={() => decide("deny")} />
          </div>
        ) : undefined
      }
    >
      {inputText ? (
        <pre className="max-h-48 overflow-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3 font-mono text-[12px] leading-relaxed text-[var(--aurora-text2)]">
          {inputText}
        </pre>
      ) : null}
      {error ? <p className="mt-2 text-[12.5px] text-[var(--aurora-bad-text)]">{error}</p> : null}
    </AtomCard>
  );
}
