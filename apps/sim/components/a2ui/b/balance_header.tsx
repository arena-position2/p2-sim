"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { bool, TONE, text, toneOf, type AtomProps } from "../shared";

export default function BalanceHeader({ props, emit }: AtomProps<"balance_header">) {
  const label = text(props.label, "Balance");
  const amount = text(props.amount, "—");
  const currency = text(props.currency);
  const change = text(props.change);
  const tone = toneOf(props.change_tone, change.trim().startsWith("-") ? "error" : "success");
  const [hidden, setHidden] = useState(bool(props.hidden, false));

  return (
    <section className="aurora-g min-w-0">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-medium text-[var(--aurora-text3)]">{label}</span>
        <button
          type="button"
          aria-label={hidden ? "Show balance" : "Hide balance"}
          aria-pressed={hidden}
          onClick={() => {
            setHidden(!hidden);
            emit("toggle_hidden");
          }}
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[var(--aurora-text3)] hover:bg-[var(--aurora-glass2)]"
        >
          {hidden ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      </div>
      <div className="mt-1 flex items-baseline gap-2 text-[30px] font-bold tracking-[-0.03em] tabular-nums text-[var(--aurora-text)]">
        <span>{hidden ? "••••••" : amount}</span>
        {currency && !hidden ? <span className="text-[14px] font-semibold text-[var(--aurora-text3)]">{currency}</span> : null}
      </div>
      {change ? <div className={`mt-1 text-[13px] font-semibold ${TONE[tone].text}`}>{change}</div> : null}
    </section>
  );
}
