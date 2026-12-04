"use client";

import { Clock, RotateCcw } from "lucide-react";
import {
  ActionLink,
  AtomCard,
  clamp,
  Meter,
  num,
  Pill,
  text,
  TONE,
  useCountUp,
  type AtomProps,
} from "../shared";

export default function ScoreSummary({ props, emit }: AtomProps<"score_summary">) {
  const correct = Math.max(0, Math.floor(num(props.correct, 0)));
  const total = Math.max(1, Math.floor(num(props.total, 1)));
  const threshold = clamp(num(props.pass_threshold, 60), 0, 100);
  const pct = clamp(Math.round((correct / total) * 100), 0, 100);
  const passed = pct >= threshold;
  const tone = passed ? "success" : "error";
  const timeTaken = text(props.time_taken);
  const retryLabel = text(props.retry_label);
  const continueLabel = text(props.continue_label);
  const [ref, animatedPct] = useCountUp(pct, 900);

  return (
    <AtomCard bodyClassName="flex flex-col items-center gap-3 py-2 text-center">
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        className={`text-[40px] font-extrabold leading-none tracking-[-0.04em] ${TONE[tone].text}`}
      >
        {Math.round(animatedPct)}%
      </div>

      <Pill tone={tone} dot>
        {passed ? "Passed" : "Failed"}
      </Pill>

      <div className="w-full max-w-[280px]">
        <Meter
          value={pct}
          label="Score percentage"
          color={passed ? "var(--aurora-done)" : "var(--aurora-bad-text)"}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-[13px] text-[var(--aurora-text2)]">
        <span>
          <strong className="font-semibold text-[var(--aurora-text)]">
            {correct} / {total}
          </strong>{" "}
          correct
        </span>
        {timeTaken ? (
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5 text-[var(--aurora-text3)]" aria-hidden />
            {timeTaken}
          </span>
        ) : null}
      </div>

      {retryLabel || continueLabel ? (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {retryLabel ? (
            <button
              type="button"
              onClick={() => emit("press")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-4 py-2 text-[13px] font-semibold text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-panel)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              {retryLabel}
            </button>
          ) : null}
          {continueLabel ? (
            <ActionLink
              label={continueLabel}
              href={props.continue_url}
              onClick={() => emit("press")}
              variant="primary"
            />
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  );
}
