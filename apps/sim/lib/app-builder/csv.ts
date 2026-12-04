type Row = Record<string, unknown>;

const MAX_EXPORT_ROWS = 10_000;

function escapeCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Columns are the union of keys across rows, in first-seen order. */
export function rowsToCsv(rows: Row[]): string {
  const limited = rows.slice(0, MAX_EXPORT_ROWS);
  const columns: string[] = [];
  const seen = new Set<string>();
  for (const row of limited) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    }
  }
  const lines = [columns.map(escapeCell).join(",")];
  for (const row of limited) {
    lines.push(columns.map((column) => escapeCell(row[column])).join(","));
  }
  return lines.join("\n");
}