import { parseLoose, type JsonRepair } from "./parseLoose";
import { jsonValueEnd } from "./scan";

/**
 * Strict JSON literals only.
 * Accepts: true | false | null | 0 | 85 | -2.5 | 1e3
 * Rejects leading zeros: "01" — JSON.parse("01") throws.
 */
const JSON_LITERAL_RE = /^(true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/;

/** Looser "starts like a literal" check, used to spot prose such as "01 January 2024…". */
const JSON_LITERAL_PREFIX_RE = /^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/;

function matchJsonLiteral(text: string): string | null {
  const literal = text.match(JSON_LITERAL_RE);
  if (!literal) return null;
  const token = literal[1];
  const after = text[token.length];
  // Glued alphanumerics mean a prose token: "01 January", "3d model", "1st place", "trueblood".
  if (after && /[A-Za-z0-9_]/.test(after)) return null;
  return token;
}

export type JsonSequence = { values: unknown[]; repairs: JsonRepair[] };

export type ScanJsonSequenceOptions = {
  /** Close a cut-off final value. Leave off while the block is still streaming. */
  allowTruncated?: boolean;
};

/**
 * Pull successive JSON values (and leftover prose) from a concatenated block payload.
 * `true false 85 [{"name":"score"}]` gives [true, false, 85, [...]].
 * `01 January 2024 was launch day…` gives ["01 January 2024 was launch day…"].
 * A value that cannot be repaired is skipped and scanning continues after it. Never throws.
 */
export function scanJsonSequence(text: string, options: ScanJsonSequenceOptions = {}): JsonSequence {
  const values: unknown[] = [];
  const repairs = new Set<JsonRepair>();
  let rest = text.trim();

  while (rest) {
    rest = rest.replace(/^\s+/, "");
    if (!rest) break;
    const first = rest[0];

    if (first === "{" || first === "[" || first === '"') {
      const end = jsonValueEnd(rest, 0);
      if (end == null) {
        if (options.allowTruncated && first !== '"') {
          const closed = parseLoose(rest, { allowTruncated: true });
          if (closed.ok) {
            values.push(closed.value);
            closed.repairs.forEach((repair) => repairs.add(repair));
          }
        }
        break;
      }
      const slice = rest.slice(0, end);
      const parsed = parseLoose(slice, { allowTruncated: false });
      if (parsed.ok) {
        values.push(parsed.value);
        parsed.repairs.forEach((repair) => repairs.add(repair));
      } else {
        repairs.add("skipped-invalid");
      }
      rest = rest.slice(end);
      continue;
    }

    if (JSON_LITERAL_PREFIX_RE.test(rest)) {
      const literal = matchJsonLiteral(rest);
      if (!literal) {
        values.push(rest.trim());
        break;
      }
      try {
        values.push(JSON.parse(literal) as unknown);
      } catch {
        values.push(rest.trim());
        break;
      }
      rest = rest.slice(literal.length);
      continue;
    }

    const next = rest.search(/\s*[[{"]|\s+(?:true|false|null|-?\d)/);
    if (next === -1) {
      values.push(rest.trim());
      break;
    }
    const prose = rest.slice(0, next).trim();
    if (prose) values.push(prose);
    rest = rest.slice(next);
  }

  return { values, repairs: [...repairs] };
}

export function parseJsonSequence(text: string, options?: ScanJsonSequenceOptions): unknown[] {
  return scanJsonSequence(text, options).values;
}
