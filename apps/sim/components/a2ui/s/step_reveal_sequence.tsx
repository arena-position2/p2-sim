"use client";

import { useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import {
  animation,
  AtomCard,
  AtomTitle,
  cnTab,
  MotionStyles,
  pick,
  records,
  Rich,
  type AtomProps,
} from "../shared";

export default function StepRevealSequence({ props, emit, children }: AtomProps<"step_reveal_sequence">) {
  const steps = records(props.steps).slice(0, 50);
  const [active, setActive] = useState(0);
  const id = useId();

  if (!steps.length && !children) return null;

  const safeActive = steps.length ? Math.min(active, steps.length - 1) : 0;
  const current = steps[safeActive];

  const selectStep = (next: number) => {
    setActive(next);
    emit("change");
  };

  const stepTitle = current ? pick(current, "title", "label", "name") : "";
  const stepBody = current ? pick(current, "text", "content", "body", "description") : "";
  const stepHasBlocks = current ? hasBlocks(current.blocks ?? current.children) : false;

  return (
    <AtomCard bodyClassName="flex flex-col gap-4">
      <MotionStyles />
      {steps.length > 0 ? (
        <>
          <div
            role="tablist"
            aria-label="Steps"
            className="flex flex-wrap gap-1.5 border-b border-[var(--aurora-line)] pb-3"
          >
            {steps.map((step, index) => {
              const label = pick(step, "title", "label", "name");
              const isSelected = index === safeActive;
              return (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${index}`}
                  aria-selected={isSelected}
                  aria-controls={`${id}-panel`}
                  className={cnTab(isSelected)}
                  onClick={() => selectStep(index)}
                >
                  {index + 1}
                  {label ? `. ${label}` : ""}
                </button>
              );
            })}
          </div>

          <div
            key={safeActive}
            role="tabpanel"
            id={`${id}-panel`}
            aria-labelledby={`${id}-tab-${safeActive}`}
            data-a2ui-motion
            className="flex min-w-0 flex-col gap-3"
            style={{ animation: animation("a2ui-fade-up", 280, 0, "both ease-out") }}
          >
            {stepTitle ? <AtomTitle>{stepTitle}</AtomTitle> : null}
            {stepBody ? <Rich value={stepBody} className="text-[var(--aurora-text2)]" /> : null}
            {stepHasBlocks ? (
              <div className="flex flex-col gap-3">
                <AtomBlocks blocks={current?.blocks ?? current?.children} />
              </div>
            ) : null}
          </div>

          {steps.length > 1 ? (
            <div className="flex items-center justify-between gap-2 border-t border-[var(--aurora-line)] pt-3">
              <button
                type="button"
                disabled={safeActive === 0}
                onClick={() => selectStep(safeActive - 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1.5 text-[12px] font-medium text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" aria-hidden />
                Previous
              </button>
              <span className="text-[12px] text-[var(--aurora-text3)] tabular-nums">
                {safeActive + 1} / {steps.length}
              </span>
              <button
                type="button"
                disabled={safeActive >= steps.length - 1}
                onClick={() => selectStep(safeActive + 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1.5 text-[12px] font-medium text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden />
              </button>
            </div>
          ) : null}
        </>
      ) : null}
      {children}
    </AtomCard>
  );
}
