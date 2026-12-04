export type ParsedLine =
  | { type: "frame"; value: unknown }
  | { type: "invalid" }
  | { type: "oversized" }
  | { type: "done" };

const DATA_PREFIX = "data: ";
/** A single unterminated line longer than this is dropped so a broken stream cannot grow memory without bound. */
export const MAX_SSE_LINE_CHARS = 8_000_000;

function parseDataLine(line: string): ParsedLine[] {
  if (!line.startsWith(DATA_PREFIX)) return [];
  const raw = line.slice(DATA_PREFIX.length);
  try {
    const value = JSON.parse(raw) as unknown;
    if (value === "[DONE]") return [{ type: "done" }];
    return [{ type: "frame", value }];
  } catch {
    return [{ type: "invalid" }];
  }
}

/** Incremental `data: ` line parser. An incomplete trailing line stays buffered. */
export function createSseLineParser(maxLineChars = MAX_SSE_LINE_CHARS) {
  let buffer = "";
  let skippingOversized = false;

  const takeLines = (final: boolean): ParsedLine[] => {
    const lines = buffer.split("\n");
    buffer = final ? "" : (lines.pop() ?? "");
    const parsed: ParsedLine[] = [];
    for (const [index, line] of lines.entries()) {
      if (skippingOversized && index === 0) {
        skippingOversized = false;
        continue;
      }
      if (final && line.length === 0) continue;
      parsed.push(...parseDataLine(line));
    }
    if (buffer.length > maxLineChars) {
      buffer = "";
      skippingOversized = true;
      parsed.push({ type: "oversized" });
    }
    return parsed;
  };

  return {
    push(chunk: string): ParsedLine[] {
      buffer += chunk.replace(/\r\n?/g, "\n");
      return takeLines(false);
    },
    flush(): ParsedLine[] {
      return takeLines(true);
    },
  };
}
