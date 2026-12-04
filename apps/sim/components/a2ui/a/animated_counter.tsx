"use client";

import {
  AtomCard,
  clamp,
  color,
  EmptyNote,
  MotionStyles,
  num,
  optNum,
  pick,
  records,
  seriesColor,
  text,
  useCountUp,
  type AtomProps,
} from "../shared";

interface CounterEntry {
  start: number;
  end: number;
  decimals: number;
  prefix: string;
  suffix: string;
  label: string;
  accent: string;
}

function inferDecimals(raw: unknown, parsed: number): number {
  const s = text(raw).replace(/,/g, "");
  const m = s.match(/\.(\d+)/);
  if (m) return clamp(m[1].length, 0, 4);
  if (!Number.isInteger(parsed)) return 1;
  return 0;
}

function CounterItem({ entry, durationMs }: { entry: CounterEntry; durationMs: number }) {
  const delta = entry.end - entry.start;
  const [ref, animatedDelta] = useCountUp(delta, durationMs);
  const current = entry.start + animatedDelta;
  const formatted =
    entry.decimals > 0
      ? current.toLocaleString(undefined, {
          minimumFractionDigits: entry.decimals,
          maximumFractionDigits: entry.decimals,
        })
      : Math.round(current).toLocaleString();

  return (
    <div
      ref={ref as React.RefObject<HTMLDivElement>}
      className="flex min-w-[120px] flex-1 flex-col items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-4 text-center"
    >
      <div
        className="font-mono text-[28px] font-bold leading-tight tracking-[-0.03em] tabular-nums sm:text-[32px]"
        style={{ color: entry.accent }}
      >
        {entry.prefix}
        {formatted}
        {entry.suffix}
      </div>
      {entry.label ? (
        <div className="mt-1.5 text-[12px] font-medium text-[var(--aurora-text2)]">{entry.label}</div>
      ) : null}
    </div>
  );
}

export default function AnimatedCounter({ props }: AtomProps<"animated_counter">) {
  const raw = props as Record<string, unknown>;
  const rawCounters = records(props.counters);

  const rawDur = optNum(props.duration);
  const durationMs = clamp(rawDur === undefined ? 1800 : rawDur > 30 ? rawDur : rawDur * 1000, 150, 10000);

  const entries: CounterEntry[] = [];
  if (rawCounters.length > 0) {
    rawCounters.forEach((c, index) => {
      const endVal = num(c.value ?? c.end ?? c.target, 0);
      const startVal = num(c.start, 0);
      const dec = optNum(c.decimals) ?? inferDecimals(c.value ?? c.end, endVal);
      entries.push({
        start: startVal,
        end: endVal,
        decimals: clamp(Math.round(dec), 0, 4),
        prefix: text(c.prefix),
        suffix: text(c.suffix),
        label: pick(c, "label", "title", "name"),
        accent: c.color ? color(c.color) : seriesColor(index),
      });
    });
  } else if (raw.value !== undefined || raw.end !== undefined) {
    const endVal = num(raw.value ?? raw.end, 0);
    const startVal = num(raw.start, 0);
    const dec = optNum(raw.decimals) ?? inferDecimals(raw.value ?? raw.end, endVal);
    entries.push({
      start: startVal,
      end: endVal,
      decimals: clamp(Math.round(dec), 0, 4),
      prefix: text(raw.prefix),
      suffix: text(raw.suffix),
      label: pick(raw, "label", "title", "name"),
      accent: raw.color ? color(raw.color) : "var(--aurora-accent)",
    });
  }

  if (!entries.length) {
    return (
      <AtomCard>
        <EmptyNote>No counter values provided.</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard>
      <MotionStyles />
      <div
        data-a2ui-motion
        className="flex flex-wrap items-stretch justify-center gap-3"
      >
        {entries.map((entry, index) => (
          <CounterItem key={index} entry={entry} durationMs={durationMs} />
        ))}
      </div>
    </AtomCard>
  );
}
