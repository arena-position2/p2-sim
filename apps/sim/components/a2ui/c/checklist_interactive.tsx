"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import {
  AtomCard,
  bool,
  EmptyNote,
  itemsOf,
  Meter,
  pick,
  rec,
  text,
  type AtomProps,
} from "../shared";

export default function ChecklistInteractive({ props, emit }: AtomProps<"checklist_interactive">) {
  const items = itemsOf(props, "items");
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    items.forEach((item, index) => {
      if (bool(item.checked ?? item.done ?? item.completed)) {
        initial[index] = true;
      }
    });
    return initial;
  });

  if (!items.length) {
    return (
      <AtomCard>
        <EmptyNote>No checklist items</EmptyNote>
      </AtomCard>
    );
  }

  const completedCount = items.reduce((acc, _, idx) => acc + (checkedMap[idx] ? 1 : 0), 0);
  const progress = Math.round((completedCount / items.length) * 100);

  const toggle = (index: number) => {
    setCheckedMap((prev) => ({ ...prev, [index]: !prev[index] }));
    emit("change");
  };

  return (
    <AtomCard
      bodyClassName="flex flex-col gap-3"
      actions={
        <span className="font-mono text-[12px] font-semibold text-[var(--aurora-text2)]">
          {completedCount}/{items.length}
        </span>
      }
      title={text(rec(props).title) || undefined}
    >
      <Meter value={progress} label="Checklist completion" />
      <ul className="divide-y divide-[var(--aurora-line)]">
        {items.map((item, index) => {
          const isChecked = Boolean(checkedMap[index]);
          const label = pick(item, "text", "label", "title", "name");
          const detail = pick(item, "description", "hint", "subtitle");

          return (
            <li key={index} className="py-2 first:pt-0 last:pb-0">
              <label className="group flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(index)}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className={`mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-md border transition-colors group-focus-within:ring-2 group-focus-within:ring-[var(--aurora-accent)] ${
                    isChecked
                      ? "border-transparent bg-[var(--aurora-accent)] text-white"
                      : "border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] group-hover:border-[var(--aurora-accent)]"
                  }`}
                >
                  {isChecked ? <Check className="size-3 stroke-[3]" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[14px] leading-snug transition-colors ${
                      isChecked
                        ? "text-[var(--aurora-text3)] line-through"
                        : "text-[var(--aurora-text)]"
                    }`}
                  >
                    {label}
                  </span>
                  {detail ? (
                    <span className="mt-0.5 block text-[12px] text-[var(--aurora-text3)]">
                      {detail}
                    </span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </AtomCard>
  );
}
