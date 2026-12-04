import {
  closePartialJson,
  decodeEscapedBody,
  escapeControlsInStrings,
  removeTrailingCommas,
  straightenQuotes,
  stripCodeFences,
} from "./repair";
import { firstContainerStart, jsonValueEnd } from "./scan";

export type JsonRepair =
  | "fences"
  | "embedded"
  | "decoded"
  | "control-chars"
  | "trailing-commas"
  | "trailing-text"
  | "smart-quotes"
  | "closed-truncated"
  | "skipped-invalid";

export type LooseParse =
  | { ok: true; value: unknown; repairs: JsonRepair[] }
  | { ok: false; raw: string };

export type ParseLooseOptions = {
  /** Close unfinished objects and arrays. Turn off to reject cut-off JSON instead of guessing its end. */
  allowTruncated?: boolean;
};

export const MAX_PARSE_CHARS = 4_000_000;
/** Prose before embedded JSON longer than this means the text is prose that happens to contain a bracket. */
const MAX_EMBEDDED_PREFIX = 240;
const MAX_TRAILING_SHARE = 0.25;

function tryParse(text: string): { value: unknown } | null {
  try {
    return { value: JSON.parse(text) as unknown };
  } catch {
    return null;
  }
}

function isEmptyContainer(value: unknown): boolean {
  if (Array.isArray(value)) return value.length === 0;
  return !!value && typeof value === "object" && Object.keys(value).length === 0;
}

/**
 * Parse JSON produced by a model or a cut-off stream. Tries the text as-is, then applies
 * repairs one at a time and stops at the first parse that succeeds. Never throws.
 */
export function parseLoose(input: string, options: ParseLooseOptions = {}): LooseParse {
  const allowTruncated = options.allowTruncated ?? true;
  const raw = input;
  let text = input.trim();
  if (!text || text.length > MAX_PARSE_CHARS) return { ok: false, raw };

  const repairs: JsonRepair[] = [];
  const finish = (value: unknown): LooseParse | null => {
    const guessed = repairs.includes("closed-truncated") || repairs.includes("embedded");
    if (guessed && isEmptyContainer(value)) return null;
    if (typeof value === "string") {
      const inner = value.trim();
      if (inner.startsWith("{") || inner.startsWith("[")) {
        const decoded = tryParse(inner);
        if (decoded) return { ok: true, value: decoded.value, repairs: [...repairs, "decoded"] };
      }
    }
    return { ok: true, value, repairs: [...repairs] };
  };
  const attempt = (candidate: string): LooseParse | null => {
    const parsed = tryParse(candidate);
    return parsed ? finish(parsed.value) : null;
  };
  const step = (repair: JsonRepair, next: string): LooseParse | null => {
    if (next === text) return null;
    text = next;
    repairs.push(repair);
    return attempt(text);
  };

  const direct = attempt(text);
  if (direct) return direct;

  let result = step("fences", stripCodeFences(text));
  if (result) return result;

  if (!/^[[{"]/.test(text)) {
    const start = firstContainerStart(text);
    if (start === -1 || start > MAX_EMBEDDED_PREFIX) return { ok: false, raw };
    result = step("embedded", text.slice(start));
    if (result) return result;
  }

  const decoded = decodeEscapedBody(text);
  if (decoded) {
    result = step("decoded", decoded);
    if (result) return result;
  }

  result = step("control-chars", escapeControlsInStrings(text));
  if (result) return result;

  result = step("trailing-commas", removeTrailingCommas(text));
  if (result) return result;

  const end = jsonValueEnd(text, 0);
  // A tail that opens another value is a JSON sequence; leave it for `scanJsonSequence`.
  if (end != null && end < text.length && !/^\s*[[{]/.test(text.slice(end))) {
    // A short tail is junk after the data; a long tail means the "data" was only a bracketed aside in prose.
    if (text.length - end > text.length * MAX_TRAILING_SHARE) return { ok: false, raw };
    result = step("trailing-text", text.slice(0, end));
    if (result) return result;
  }

  const beforeQuotes = text;
  result = step("smart-quotes", straightenQuotes(text));
  if (result) return result;

  if (allowTruncated && end == null) {
    for (const candidate of new Set([beforeQuotes, text])) {
      const closed = closePartialJson(candidate);
      if (!closed) continue;
      const cleaned = removeTrailingCommas(closed);
      const parsed = tryParse(cleaned);
      if (!parsed) continue;
      const withoutQuotes = candidate === beforeQuotes ? repairs.filter((item) => item !== "smart-quotes") : repairs;
      repairs.splice(0, repairs.length, ...withoutQuotes, "closed-truncated");
      text = cleaned;
      const finished = finish(parsed.value);
      if (finished) return finished;
    }
  }

  return { ok: false, raw };
}

/** `JSON.parse` that returns `fallback` instead of throwing. */
export function parseJsonOr<T>(text: string, fallback: T): unknown | T {
  const parsed = tryParse(text);
  return parsed ? parsed.value : fallback;
}
