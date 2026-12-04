function skipSpace(text: string, index: number): number {
  let cursor = index;
  while (cursor < text.length && /\s/.test(text[cursor])) cursor += 1;
  return cursor;
}

/** End index (exclusive) of the JSON string, object, or array that starts at `start`, or null when it never closes. */
export function jsonValueEnd(text: string, start = 0): number | null {
  const index = skipSpace(text, start);
  if (index >= text.length) return null;
  const first = text[index];

  if (first === '"') {
    for (let cursor = index + 1; cursor < text.length; cursor += 1) {
      if (text[cursor] === "\\") {
        cursor += 1;
        continue;
      }
      if (text[cursor] === '"') return cursor + 1;
    }
    return null;
  }

  if (first !== "{" && first !== "[") return null;

  const stack: string[] = [];
  let inString = false;
  for (let cursor = index; cursor < text.length; cursor += 1) {
    const char = text[cursor];
    if (inString) {
      if (char === "\\") {
        cursor += 1;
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
    else if (char === "}" || char === "]") {
      if (stack.at(-1) !== char) return null;
      stack.pop();
      if (stack.length === 0) return cursor + 1;
    }
  }
  return null;
}

/** Index of the first `{` or `[`, or -1. */
export function firstContainerStart(text: string): number {
  const object = text.indexOf("{");
  const array = text.indexOf("[");
  if (object === -1) return array;
  if (array === -1) return object;
  return Math.min(object, array);
}

/** Nesting depth of a parsed value, stopping once `limit` is passed. */
export function valueDepth(value: unknown, limit: number): number {
  let max = 0;
  const walk = (node: unknown, depth: number) => {
    if (depth > max) max = depth;
    if (max > limit || !node || typeof node !== "object") return;
    for (const child of Object.values(node as Record<string, unknown>)) {
      walk(child, depth + 1);
      if (max > limit) return;
    }
  };
  walk(value, 0);
  return max;
}
