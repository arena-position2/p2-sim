"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AtomCard, bool, EmptyNote, isRec, list, num, pick, text, type AtomProps, type Rec } from "../shared";

type ColumnDef = {
  key: string;
  label: string;
  type: string;
  index: number;
};

type SortState = { colIndex: number; dir: "asc" | "desc" } | null;

export default function DataTableSortable({ props, emit }: AtomProps<"data_table_sortable">) {
  const raw = props as Rec;
  const title = text(raw.title);
  const striped = bool(raw.striped, true);
  const compact = bool(raw.compact, false);
  const rawRows = list(props.rows);
  const rawCols = list(raw.columns ?? props.headers);

  const columns = useMemo<ColumnDef[]>(() => {
    if (rawCols.length) {
      return rawCols.map((c, index) => {
        if (isRec(c)) {
          const key = pick(c, "key", "field", "id") || String(index);
          const label = pick(c, "label", "header", "title", "name", "key") || `Column ${index + 1}`;
          return { key, label, type: text(c.type, "string").toLowerCase(), index };
        }
        const label = text(c, `Column ${index + 1}`);
        return { key: label, label, type: "string", index };
      });
    }
    if (rawRows.length) {
      const first = rawRows[0];
      if (isRec(first)) {
        return Object.keys(first).map((key, index) => ({ key, label: key, type: "string", index }));
      }
      if (Array.isArray(first)) {
        return first.map((_, index) => ({ key: String(index), label: `Column ${index + 1}`, type: "string", index }));
      }
    }
    return [];
  }, [rawCols, rawRows]);

  const [sort, setSort] = useState<SortState>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [deleted, setDeleted] = useState<Set<string>>(() => new Set());

  const normalizedRows = useMemo(() => {
    return rawRows
      .map((row, rowIndex) => {
        const id = isRec(row) ? pick(row, "id", "key") || String(rowIndex) : String(rowIndex);
        const cells = columns.map((col) => {
          if (isRec(row)) return row[col.key];
          if (Array.isArray(row)) return row[col.index];
          return col.index === 0 ? row : "";
        });
        return { id, cells, rowIndex };
      })
      .filter((r) => !deleted.has(r.id));
  }, [rawRows, columns, deleted]);

  const sortedRows = useMemo(() => {
    if (!sort) return normalizedRows;
    const col = columns[sort.colIndex];
    return [...normalizedRows].sort((a, b) => {
      const av = a.cells[sort.colIndex];
      const bv = b.cells[sort.colIndex];
      const aText = text(av);
      const bText = text(bv);
      const aNum = Number(aText.replace(/[,$%]/g, ""));
      const bNum = Number(bText.replace(/[,$%]/g, ""));
      const bothNumeric =
        col?.type === "number" ||
        (aText.trim() !== "" && bText.trim() !== "" && Number.isFinite(aNum) && Number.isFinite(bNum));
      const cmp = bothNumeric
        ? num(av) - num(bv)
        : aText.localeCompare(bText, undefined, { numeric: true, sensitivity: "base" });
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [normalizedRows, sort, columns]);

  if (!columns.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No columns defined.</EmptyNote>
      </AtomCard>
    );
  }

  const toggleSort = (colIndex: number) => {
    setSort((prev) => {
      if (!prev || prev.colIndex !== colIndex) return { colIndex, dir: "asc" };
      if (prev.dir === "asc") return { colIndex, dir: "desc" };
      return null;
    });
    emit("change");
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    emit("change");
  };

  const handleDelete = (id: string) => {
    setDeleted((prev) => new Set(prev).add(id));
    emit("press");
  };

  const pad = compact ? "px-2.5 py-1.5" : "px-3.5 py-2.5";

  return (
    <AtomCard title={title || undefined}>
      <div className="overflow-x-auto rounded-xl border border-[var(--aurora-line)]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--aurora-line2)] bg-[var(--aurora-glass2)]">
              {columns.map((col) => {
                if (col.key === "_select" || col.key === "_delete") {
                  return <th key={col.key} className={`w-10 ${pad}`} />;
                }
                const isSorted = sort?.colIndex === col.index;
                const alignRight = col.type === "number";
                return (
                  <th
                    key={`${col.key}-${col.index}`}
                    aria-sort={isSorted ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                    className={`whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text3)] ${pad} ${alignRight ? "text-right" : "text-left"}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(col.index)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${alignRight ? "flex-row-reverse" : ""}`}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sort.dir === "asc" ? (
                          <ArrowUp className="size-3 text-[var(--aurora-accent)]" />
                        ) : (
                          <ArrowDown className="size-3 text-[var(--aurora-accent)]" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3 opacity-45" />
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-6 text-center text-[13px] text-[var(--aurora-text3)]">
                  No items yet.
                </td>
              </tr>
            ) : null}
            {sortedRows.map((row, ri) => (
              <tr
                key={row.id}
                className={`border-b border-[var(--aurora-line)] last:border-b-0 ${
                  selected.has(row.id)
                    ? "bg-[var(--aurora-selected)]"
                    : striped && ri % 2 === 1
                      ? "bg-[var(--aurora-glass2)]/50"
                      : ""
                }`}
              >
                {columns.map((col) => {
                  if (col.key === "_select") {
                    return (
                      <td key={col.key} className={pad}>
                        <input
                          type="checkbox"
                          aria-label={`Select row ${row.id}`}
                          checked={selected.has(row.id)}
                          onChange={() => toggleSelect(row.id)}
                          className="size-3.5 cursor-pointer accent-[var(--aurora-accent)]"
                        />
                      </td>
                    );
                  }
                  if (col.key === "_delete") {
                    return (
                      <td key={col.key} className={pad}>
                        <button
                          type="button"
                          aria-label={`Delete row ${row.id}`}
                          onClick={() => handleDelete(row.id)}
                          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] hover:bg-[var(--aurora-bad-bg)] hover:text-[var(--aurora-bad-text)]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </td>
                    );
                  }
                  const alignRight = col.type === "number";
                  return (
                    <td
                      key={`${col.key}-${col.index}`}
                      className={`${pad} text-[var(--aurora-text)] ${alignRight ? "text-right font-mono tabular-nums" : ""}`}
                    >
                      {text(row.cells[col.index])}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AtomCard>
  );
}
