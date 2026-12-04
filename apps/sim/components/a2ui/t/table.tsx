"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  AtomCard,
  EmptyNote,
  isRec,
  length,
  list,
  optNum,
  Rich,
  text,
  type AtomProps,
} from "../shared";

type SortDir = "asc" | "desc";

function normalizeRow(row: unknown, headers: string[]): string[] {
  if (Array.isArray(row)) return row.map((cell) => text(cell));
  if (isRec(row)) {
    if (headers.length) return headers.map((h) => text(row[h]));
    return Object.values(row).map((cell) => text(cell));
  }
  return [text(row)];
}

export default function Table({ props }: AtomProps<"table">) {
  const headers = list(props.headers).map((h) => text(h));
  const rawRows = Array.isArray(props.rows) ? props.rows : [];
  const rows = useMemo(() => rawRows.map((r) => normalizeRow(r, headers)), [rawRows, headers]);
  const caption = text(props.caption);
  const colWidths = Array.isArray(props.col_widths)
    ? props.col_widths.map((w) => length(w))
    : [];
  const hasColWidths = colWidths.some(Boolean);

  const [sort, setSort] = useState<{ col: number; dir: SortDir } | null>(null);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const { col, dir } = sort;
    const mult = dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = a[col] ?? "";
      const bv = b[col] ?? "";
      const an = optNum(av);
      const bn = optNum(bv);
      if (an !== undefined && bn !== undefined) {
        return (an - bn) * mult;
      }
      const as = av.toLowerCase();
      const bs = bv.toLowerCase();
      if (as < bs) return -1 * mult;
      if (as > bs) return 1 * mult;
      return 0;
    });
  }, [rows, sort]);

  if (!headers.length && !rows.length) {
    return (
      <AtomCard>
        <EmptyNote>No table data provided.</EmptyNote>
      </AtomCard>
    );
  }

  const toggleSort = (col: number) => {
    setSort((prev) => {
      if (!prev || prev.col !== col) return { col, dir: "asc" };
      if (prev.dir === "asc") return { col, dir: "desc" };
      return null;
    });
  };

  return (
    <AtomCard className="overflow-hidden !p-0">
      <div className="overflow-x-auto">
        <table
          className={`w-full border-collapse text-left text-[13px] ${hasColWidths ? "table-fixed" : "table-auto"}`}
        >
          {caption ? (
            <caption className="caption-top border-b border-[var(--aurora-line)] px-4 py-2.5 text-left text-[12px] font-medium text-[var(--aurora-text3)]">
              {caption}
            </caption>
          ) : null}
          {hasColWidths ? (
            <colgroup>
              {colWidths.map((w, i) => (
                <col key={i} style={w ? { width: w } : undefined} />
              ))}
            </colgroup>
          ) : null}
          {headers.length ? (
            <thead>
              <tr className="border-b border-[var(--aurora-line)] bg-[var(--aurora-glass2)]">
                {headers.map((header, index) => {
                  const isSorted = sort?.col === index;
                  const ariaSort = isSorted
                    ? sort.dir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none";
                  return (
                    <th
                      key={index}
                      scope="col"
                      aria-sort={ariaSort}
                      className="px-3.5 py-2.5 font-semibold text-[var(--aurora-text)]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(index)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-left hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
                      >
                        <span>{header}</span>
                        {isSorted ? (
                          sort.dir === "asc" ? (
                            <ArrowUp className="size-3.5 shrink-0 text-[var(--aurora-accent)]" />
                          ) : (
                            <ArrowDown className="size-3.5 shrink-0 text-[var(--aurora-accent)]" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3 shrink-0 opacity-40" />
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {sortedRows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b border-[var(--aurora-line)] last:border-b-0 odd:bg-transparent even:bg-[var(--aurora-glass2)]/40 hover:bg-[var(--aurora-glass2)]"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-3.5 py-2.5 align-top text-[var(--aurora-text2)]"
                  >
                    <Rich value={cell} className="text-[13px] leading-5" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AtomCard>
  );
}
