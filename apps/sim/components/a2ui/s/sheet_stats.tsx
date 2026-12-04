"use client";

import { ExternalLink, FileSpreadsheet } from "lucide-react";
import {
  AtomCard,
  color,
  EmptyNote,
  isRec,
  list,
  optNum,
  Pill,
  rec,
  safeUrl,
  text,
  type AtomProps,
} from "../shared";

const STAT_LABELS: Record<string, string> = {
  sum: "Total",
  average: "Average",
  avg: "Average",
  count: "Count",
  min: "Min",
  max: "Max",
};

function flattenNumbers(input: unknown): number[] {
  if (!Array.isArray(input)) return [];
  const out: number[] = [];
  for (const item of input) {
    if (Array.isArray(item)) {
      out.push(...flattenNumbers(item));
    } else {
      const n = optNum(item);
      if (n !== undefined) out.push(n);
    }
  }
  return out;
}

function formatStat(op: string, val: number): string {
  if (op === "average" || op === "avg") {
    return val.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }
  return val.toLocaleString();
}

export default function SheetStats({ props, emit }: AtomProps<"sheet_stats">) {
  const raw = rec(props);
  const label = text(props.label, "Sheet Stats");
  const spreadsheetId = text(props.spreadsheet_id).trim();
  const sheetName = text(props.sheet_name, "Sheet1");
  const range = text(props.range);
  const accent = color(props.accent);

  const requestedOps = list(props.show)
    .map((o) => text(o).trim().toLowerCase())
    .filter(Boolean);
  const ops = requestedOps.length ? requestedOps : ["sum", "average", "count"];

  const computed: Record<string, string> = {};
  if (isRec(raw.stats)) {
    for (const op of ops) {
      const v = raw.stats[op] ?? (op === "average" ? raw.stats.avg : undefined);
      const s = text(v);
      if (s) computed[op] = s;
    }
  } else {
    const nums = flattenNumbers(raw.values ?? raw.data ?? raw.rows);
    if (nums.length) {
      const sum = nums.reduce((acc, n) => acc + n, 0);
      const avg = sum / nums.length;
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const map: Record<string, number> = { sum, average: avg, avg, count: nums.length, min, max };
      for (const op of ops) {
        if (op in map) computed[op] = formatStat(op, map[op]);
      }
    }
  }

  const hasStats = Object.keys(computed).length > 0;
  const rangeLabel = range ? `${sheetName}!${range}` : sheetName;
  const safeSheetUrl =
    spreadsheetId && /^[a-zA-Z0-9_-]+$/.test(spreadsheetId)
      ? safeUrl(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}`)
      : undefined;

  return (
    <AtomCard
      title={label}
      subtitle={range ? rangeLabel : undefined}
      actions={
        <div className="flex items-center gap-2">
          <Pill tone="info">
            <FileSpreadsheet aria-hidden className="size-3" />
            {sheetName}
          </Pill>
          {safeSheetUrl ? (
            <a
              href={safeSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => emit("press")}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[12px] font-medium text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
            >
              Open
              <ExternalLink aria-hidden className="size-3" />
            </a>
          ) : null}
        </div>
      }
    >
      {hasStats ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ops.map((op) => (
            <div
              key={op}
              className="flex min-w-0 flex-col items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-3 text-center"
            >
              <div
                className="truncate text-[22px] font-bold leading-tight tracking-[-0.02em]"
                style={{ color: accent }}
              >
                {computed[op] ?? "—"}
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--aurora-text3)]">
                {STAT_LABELS[op] ?? op}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyNote>
          {spreadsheetId
            ? `No aggregate values supplied for ${rangeLabel} (${ops.map((o) => STAT_LABELS[o] ?? o).join(", ")}).`
            : "No spreadsheet data supplied."}
        </EmptyNote>
      )}
    </AtomCard>
  );
}
