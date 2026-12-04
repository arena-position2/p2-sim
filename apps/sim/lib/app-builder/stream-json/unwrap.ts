import { parseLoose, type JsonRepair } from "./parseLoose";

export type UnwrapOptions = {
  /** Apply loose repairs (fences, trailing commas, cut-off JSON). Use for completed output only. */
  repair?: boolean;
};

export type Unwrapped = { value: unknown; repairs: JsonRepair[] };

function looksLikeJson(text: string): boolean {
  return text.startsWith("{") || text.startsWith("[") || text.startsWith("```");
}

/** Parse a string that holds JSON and report the repairs used. Anything else is returned unchanged. */
export function unwrapJsonDetailed(value: unknown, options: UnwrapOptions = {}): Unwrapped {
  if (typeof value !== "string") return { value, repairs: [] };
  const trimmed = value.trim();
  if (!looksLikeJson(trimmed)) return { value, repairs: [] };
  if (!options.repair) {
    try {
      return { value: JSON.parse(trimmed) as unknown, repairs: [] };
    } catch {
      return { value, repairs: [] };
    }
  }
  const parsed = parseLoose(trimmed);
  return parsed.ok ? { value: parsed.value, repairs: parsed.repairs } : { value, repairs: [] };
}

/** Parse a string that holds JSON. Anything else, or JSON that cannot be read, is returned unchanged. */
export function unwrapJsonString(value: unknown, options?: UnwrapOptions): unknown {
  return unwrapJsonDetailed(value, options).value;
}
