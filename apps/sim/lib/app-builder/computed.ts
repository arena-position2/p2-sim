import type { ComputedFunction } from "@json-render/core";

/** Reads a dot path such as `blockId.primary.0.keyword`, or a literal dotted key such as `block.content`. */
export function readPath(source: unknown, path: string): unknown {
  if (source !== null && typeof source === "object" && !Array.isArray(source)) {
    const direct = (source as Record<string, unknown>)[path];
    if (direct !== undefined) return direct;
  }
  let current: unknown = source;
  for (const segment of path.split(".").filter(Boolean)) {
    if (Array.isArray(current)) {
      const index = Number(segment);
      if (!Number.isInteger(index)) return undefined;
      current = current[index];
    } else if (current !== null && typeof current === "object") {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return undefined;
    }
  }
  return current;
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function toDate(value: unknown): Date | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const DATE_STYLES = ["short", "medium", "long", "full"] as const;
type DateStyle = (typeof DATE_STYLES)[number];

function isDateStyle(value: unknown): value is DateStyle {
  return typeof value === "string" && (DATE_STYLES as readonly string[]).includes(value);
}

/** Formats a number with fixed decimals and thousands separators. Empty string for non-numbers. */
function formatNumber({ value, decimals }: Record<string, unknown>): string {
  const number = toFiniteNumber(value);
  if (number === null) return "";
  const digits = Math.min(20, Math.max(0, Math.trunc(toFiniteNumber(decimals) ?? 0)));
  return number.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Formats an amount in an ISO 4217 currency. Falls back to USD for an unknown code. */
function formatCurrency({ value, currency }: Record<string, unknown>): string {
  const number = toFiniteNumber(value);
  if (number === null) return "";
  const code = typeof currency === "string" && /^[A-Za-z]{3}$/.test(currency) ? currency.toUpperCase() : "USD";
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code }).format(number);
  } catch {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(number);
  }
}

/** Formats an ISO date string or epoch number. `style` is short, medium (default), long, or full. */
function formatDate({ value, style }: Record<string, unknown>): string {
  const date = toDate(value);
  if (!date) return "";
  const dateStyle = isDateStyle(style) ? style : "medium";
  return new Intl.DateTimeFormat("en-US", { dateStyle }).format(date);
}

/** Picks `one` when the count is exactly 1, otherwise `other`. */
function pluralize({ count, one, other }: Record<string, unknown>): string {
  const number = toFiniteNumber(count);
  const chosen = number === 1 ? one : other;
  return typeof chosen === "string" ? chosen : "";
}

function matchesCriterion(cell: unknown, expected: unknown): boolean {
  if (expected === null || expected === undefined || expected === "") return true;
  if (Array.isArray(expected)) {
    const active = expected.filter((v) => v !== null && v !== undefined && v !== "");
    if (active.length === 0) return true;
    return active.some((v) => matchesCriterion(cell, v));
  }
  if (typeof expected === "string") {
    const target = expected.trim().toLowerCase();
    if (!target) return true;
    return String(cell ?? "").trim().toLowerCase() === target;
  }
  return cell === expected;
}

/**
 * Filters an array of row objects by exact/case-insensitive field matches (`where`) and/or substring `search`.
 * Empty string, null, or undefined filter values are ignored so "All" dropdown options pass every row through.
 */
function filterRows({ rows, where, search, searchFields }: Record<string, unknown>): unknown[] {
  if (!Array.isArray(rows)) return [];
  const criteria =
    where !== null && typeof where === "object" && !Array.isArray(where)
      ? Object.entries(where as Record<string, unknown>)
      : [];
  const query = typeof search === "string" ? search.trim().toLowerCase() : "";
  const fields = Array.isArray(searchFields)
    ? searchFields.filter((f): f is string => typeof f === "string" && f.length > 0)
    : [];

  return rows.filter((row) => {
    const record = row !== null && typeof row === "object" && !Array.isArray(row)
      ? (row as Record<string, unknown>)
      : null;

    for (const [key, expected] of criteria) {
      const cell = record ? readPath(record, key) : undefined;
      if (!matchesCriterion(cell, expected)) return false;
    }

    if (query) {
      const values = record
        ? (fields.length > 0 ? fields.map((f) => readPath(record, f)) : Object.values(record))
        : Array.isArray(row)
          ? row
          : [row];
      const hit = values.some((v) => v !== null && v !== undefined && String(v).toLowerCase().includes(query));
      if (!hit) return false;
    }

    return true;
  });
}

/** Functions available to `$computed` in generated specs. */
export const auroraComputedFunctions: Record<string, ComputedFunction> = {
  pick: ({ source, path }) =>
    typeof path === "string" ? readPath(source, path) : undefined,
  count: ({ value }) => (Array.isArray(value) ? value.length : 0),
  filterRows,
  formatNumber,
  formatCurrency,
  formatDate,
  pluralize,
};
