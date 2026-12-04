"use client";

import { useState } from "react";
import { BarChart3, Check } from "lucide-react";
import { AtomCard, EmptyNote, itemsOf, num, pick, type AtomProps } from "../shared";

export default function PollBlock({ props, emit }: AtomProps<"poll_block">) {
  const question = pick(props, "question", "title", "prompt");
  const options = itemsOf(props, "options", "choices");
  const [selected, setSelected] = useState<number | null>(null);

  if (!question && !options.length) {
    return <EmptyNote>No poll options configured.</EmptyNote>;
  }

  const baseVotes = options.map((opt) => Math.max(0, Math.round(num(opt.votes, 0))));
  const liveVotes = baseVotes.map((v, idx) => v + (selected === idx ? 1 : 0));
  const totalVotes = liveVotes.reduce((sum, v) => sum + v, 0);

  return (
    <AtomCard
      title={
        question ? (
          <span className="inline-flex items-center gap-2">
            <BarChart3 className="size-4 shrink-0 text-[var(--aurora-accent)]" aria-hidden />
            <span>{question}</span>
          </span>
        ) : undefined
      }
      footer={
        <div className="flex items-center justify-between text-[12px] text-[var(--aurora-text3)]">
          <span>
            {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
          </span>
          <span>{selected !== null ? "Vote recorded" : "Select an option to vote"}</span>
        </div>
      }
      bodyClassName="flex flex-col gap-2.5"
    >
      {options.map((opt, idx) => {
        const label = pick(opt, "text", "label", "title", "value") || `Option ${idx + 1}`;
        const votes = liveVotes[idx] ?? 0;
        const pct = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
        const isChosen = selected === idx;

        return (
          <button
            key={idx}
            type="button"
            aria-pressed={isChosen}
            onClick={() => {
              setSelected(idx);
              emit("select");
            }}
            className={`group relative w-full cursor-pointer overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
              isChosen
                ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)]"
                : "border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:border-[var(--aurora-line2)]"
            }`}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
              style={{
                width: `${pct.toFixed(1)}%`,
                background: isChosen
                  ? "color-mix(in srgb, var(--aurora-accent) 22%, transparent)"
                  : "color-mix(in srgb, var(--aurora-accent) 12%, transparent)",
              }}
            />
            <div className="relative flex items-center justify-between gap-3 text-[13px]">
              <span className="flex min-w-0 items-center gap-2 font-medium text-[var(--aurora-text)]">
                {isChosen ? (
                  <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-accent)] text-white">
                    <Check className="size-3" aria-hidden />
                  </span>
                ) : null}
                <span className="truncate">{label}</span>
              </span>
              <span className="shrink-0 font-mono text-[12px] text-[var(--aurora-text2)]">
                {votes} ({pct.toFixed(1)}%)
              </span>
            </div>
          </button>
        );
      })}
    </AtomCard>
  );
}
