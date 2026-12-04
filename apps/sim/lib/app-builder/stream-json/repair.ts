export function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const complete = trimmed.match(/^```[\w-]*\s*([\s\S]*?)\s*```$/);
  if (complete) return (complete[1] ?? "").trim();
  const open = trimmed.match(/^```[\w-]*\s*([\s\S]*)$/);
  if (open) return (open[1] ?? "").trim();
  return trimmed;
}

const CURLY_DOUBLE = /[\u201C\u201D\u201E\u2033]/;

function closesString(text: string, from: number): boolean {
  const next = nextNonSpace(text, from);
  return next === "" || next === "," || next === ":" || next === "}" || next === "]";
}

/**
 * Turn curly double quotes used as string delimiters into `"`. Quotes inside values are
 * kept as typed (a straight `"` inside a curly-delimited string is escaped).
 */
export function straightenQuotes(text: string): string {
  let out = "";
  let delimiter: "straight" | "curly" | null = null;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (delimiter === null) {
      if (char === '"') delimiter = "straight";
      else if (CURLY_DOUBLE.test(char)) delimiter = "curly";
      out += delimiter === "curly" && char !== '"' ? '"' : char;
      continue;
    }
    if (char === "\\") {
      out += char + (text[index + 1] ?? "");
      index += 1;
      continue;
    }
    if (delimiter === "straight") {
      if (char === '"') delimiter = null;
      out += char;
      continue;
    }
    if (char === '"' || CURLY_DOUBLE.test(char)) {
      if (closesString(text, index + 1)) {
        delimiter = null;
        out += '"';
      } else {
        out += char === '"' ? '\\"' : char;
      }
      continue;
    }
    out += char;
  }
  return out;
}

const CONTROL_ESCAPES: Record<string, string> = { "\n": "\\n", "\r": "\\r", "\t": "\\t", "\b": "\\b", "\f": "\\f" };

/** Escape raw control characters that appear inside string literals. */
export function escapeControlsInStrings(text: string): string {
  let out = "";
  let inString = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (!inString) {
      if (char === '"') inString = true;
      out += char;
      continue;
    }
    if (char === "\\") {
      out += char + (text[index + 1] ?? "");
      index += 1;
      continue;
    }
    if (char === '"') {
      inString = false;
      out += char;
      continue;
    }
    const code = char.charCodeAt(0);
    if (code < 0x20) {
      out += CONTROL_ESCAPES[char] ?? `\\u${code.toString(16).padStart(4, "0")}`;
      continue;
    }
    out += char;
  }
  return out;
}

function nextNonSpace(text: string, from: number): string {
  for (let index = from; index < text.length; index += 1) {
    if (!/\s/.test(text[index])) return text[index];
  }
  return "";
}

/** Drop commas before `}`/`]` and fill empty values (`"a": ,`) with null, outside strings only. */
export function removeTrailingCommas(text: string): string {
  let out = "";
  let inString = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      out += char;
      if (char === "\\") {
        out += text[index + 1] ?? "";
        index += 1;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }
    if (char === '"') {
      inString = true;
      out += char;
      continue;
    }
    const next = nextNonSpace(text, index + 1);
    if (char === "," && (next === "}" || next === "]")) continue;
    out += char;
    if (char === ":" && (next === "," || next === "}")) out += " null";
  }
  return out;
}

/** Turn a backslash-escaped JSON body such as `{\"a\":1}` into plain JSON text. */
export function decodeEscapedBody(text: string): string | null {
  if (!/^[[{]\s*\\"/.test(text) && !/^[[{]\\n/.test(text)) return null;
  try {
    const decoded = JSON.parse(`"${text.replace(/(^|[^\\])"/g, '$1\\"')}"`) as unknown;
    return typeof decoded === "string" ? decoded : null;
  } catch {
    return null;
  }
}

/**
 * Close truncated JSON so a partial stream can be parsed.
 * Returns null when the text is not object/array JSON.
 */
export function closePartialJson(raw: string): string | null {
  const input = raw.trim();
  if (!input.startsWith("{") && !input.startsWith("[")) return null;

  let inString = false;
  let escape = false;
  const stack: string[] = [];

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (inString) {
      if (escape) {
        escape = false;
        continue;
      }
      if (char === "\\") {
        escape = true;
        continue;
      }
      if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      continue;
    }
    if (char === "{") stack.push("}");
    else if (char === "[") stack.push("]");
    else if ((char === "}" || char === "]") && stack.at(-1) === char) stack.pop();
  }

  let out = input;
  if (escape) out = out.slice(0, -1);
  if (inString) {
    out += '"';
  } else {
    out = out.replace(/(^|[\s,[{:])(?:-|t|tr|tru|f|fa|fal|fals|n|nu|nul)$/u, "$1");
    out = out.replace(/(\d)(?:[.eE]|[eE][+-])$/u, "$1");
  }

  const inObject = stack.at(-1) === "}";
  out = out.replace(/,\s*"(?:\\.|[^"\\])*"\s*:\s*$/u, "");
  if (inObject) out = out.replace(/([,{])\s*"(?:\\.|[^"\\])*"\s*$/u, "$1");
  out = out.replace(/([{,])\s*"(?:\\.|[^"\\])*"\s*:\s*$/u, "$1");
  out = out.replace(/[,:]\s*$/u, "");

  while (stack.length > 0) out += stack.pop();
  return out;
}
