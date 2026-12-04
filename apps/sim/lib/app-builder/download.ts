import { rowsToCsv } from "./csv";

type Row = Record<string, unknown>;

/** A result the page can save: a list of records as CSV, or text as a markdown file. */
export type Downloadable = { kind: "csv"; rows: Row[] } | { kind: "markdown"; text: string };

function isRecord(value: unknown): value is Row {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Returns what can be downloaded from a value, or null when it has no download form. */
export function downloadableOf(value: unknown): Downloadable | null {
  if (typeof value === "string") return value.trim() ? { kind: "markdown", text: value } : null;
  if (Array.isArray(value)) {
    const rows = value.filter(isRecord);
    return rows.length > 0 ? { kind: "csv", rows } : null;
  }
  return null;
}

/** The file extension shown on the download button. */
export function extensionOf(downloadable: Downloadable): string {
  return downloadable.kind === "csv" ? ".csv" : ".md";
}

function saveBlob(filename: string, body: string, type: string): void {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Saves the value as `<name>.csv` or `<name>.md`. The name is reduced to safe file characters. */
export function downloadValue(name: string, downloadable: Downloadable): void {
  const stem = name.trim().replace(/[^\w.-]+/g, "-") || "result";
  if (downloadable.kind === "csv") {
    saveBlob(`${stem}.csv`, rowsToCsv(downloadable.rows), "text/csv;charset=utf-8");
    return;
  }
  saveBlob(`${stem}.md`, downloadable.text, "text/markdown;charset=utf-8");
}
