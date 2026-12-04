"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { Pill, text, type AtomProps } from "../shared";

export default function ScriptRunButton({ props, emit }: AtomProps<"script_run_button">) {
  const label = text(props.label, "Run Script");
  const fnName = text(props.function_name);
  const argument = text(props.argument);
  const [triggered, setTriggered] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3 py-1">
      <button
        type="button"
        onClick={() => {
          setTriggered(true);
          emit("press");
        }}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[image:var(--aurora-grad-primary)] px-4 py-2.5 text-[14px] font-semibold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
      >
        <Play className="size-4 fill-current" aria-hidden />
        <span>{label}</span>
      </button>

      {fnName ? (
        <Pill tone="neutral" className="font-mono">
          {fnName}({argument ? `"${argument}"` : ""})
        </Pill>
      ) : null}

      {triggered ? (
        <span role="status" className="text-[12px] text-[var(--aurora-text3)]">
          Action dispatched
        </span>
      ) : null}
    </div>
  );
}
