"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { AtomCard, EmptyNote, Eyebrow, Pill, text, type AtomProps, type Rec } from "../shared";

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

function computeParts(targetMs: number, nowMs: number): CountdownParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds, done: false };
}

export default function DeadlineTicker({ props }: AtomProps<"deadline_ticker">) {
  const raw = props as Rec;
  const targetStr = text(props.target_date ?? raw.target);
  const label = text(props.label ?? raw.title, "Countdown");
  const targetMs = targetStr ? Date.parse(targetStr) : Number.NaN;
  const validDate = Number.isFinite(targetMs);

  const [parts, setParts] = useState<CountdownParts>(() =>
    validDate ? computeParts(targetMs, Date.now()) : { days: 0, hours: 0, minutes: 0, seconds: 0, done: false },
  );

  useEffect(() => {
    if (!validDate) return;
    setParts(computeParts(targetMs, Date.now()));
    const timer = window.setInterval(() => {
      setParts(computeParts(targetMs, Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs, validDate]);

  if (!targetStr) return <EmptyNote>No target date set.</EmptyNote>;

  const units: Array<[string, string]> = [
    ["Days", String(parts.days)],
    ["Hours", String(parts.hours).padStart(2, "0")],
    ["Min", String(parts.minutes).padStart(2, "0")],
    ["Sec", String(parts.seconds).padStart(2, "0")],
  ];

  return (
    <AtomCard className="text-center" bodyClassName="flex flex-col items-center gap-3 py-1">
      <div className="inline-flex items-center gap-1.5">
        <Clock className="size-3.5 text-[var(--aurora-accent)]" />
        <Eyebrow className="mb-0">{label}</Eyebrow>
      </div>

      {!validDate ? (
        <div className="font-mono text-[15px] font-semibold text-[var(--aurora-text)]">{targetStr}</div>
      ) : parts.done ? (
        <div className="flex flex-col items-center gap-1.5 py-2">
          <Pill tone="success" dot>
            Deadline reached
          </Pill>
        </div>
      ) : (
        <div className="grid w-full max-w-[28rem] grid-cols-4 gap-2">
          {units.map(([unitLabel, value]) => (
            <div
              key={unitLabel}
              className="flex flex-col items-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-2.5"
            >
              <span className="font-mono text-[22px] font-bold leading-none tabular-nums text-[var(--aurora-accent)] sm:text-[26px]">
                {value}
              </span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--aurora-text3)]">
                {unitLabel}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="text-[12px] text-[var(--aurora-text3)]">{targetStr}</div>
    </AtomCard>
  );
}
