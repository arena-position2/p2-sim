export const TYPE_FONT_STACKS: Record<string, string> = {
  sans: "system-ui, -apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  display: "'Arial Black', Impact, 'Helvetica Neue', Arial, sans-serif",
};

export const TYPE_FONT_WEIGHTS: Record<string, string> = {
  regular: "400",
  bold: "700",
  black: "900",
};

export const TYPE_DEFAULT_PALETTE = ["#38bdf8", "#818cf8", "#f472b6"];

export interface PaletteEntry {
  hex: string;
  rgb: string;
}

const HEX6 = /^#[0-9a-f]{6}$/i;

export function parseHex6(value: unknown, fallback: string): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (HEX6.test(trimmed)) return trimmed.toLowerCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

export function parseTypePalette(raw: unknown): PaletteEntry[] {
  const entries: PaletteEntry[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (entries.length >= 4) break;
      if (typeof item === "string" && HEX6.test(item.trim())) {
        const hex = item.trim().toLowerCase();
        entries.push({ hex, rgb: hexToRgb(hex) });
      }
    }
  }
  if (entries.length > 0) return entries;
  return TYPE_DEFAULT_PALETTE.map((hex) => ({ hex, rgb: hexToRgb(hex) }));
}

export function parseTypeLines(raw: unknown, fallback = "A2UI"): string[] {
  if (typeof raw !== "string") return [fallback];
  const out: string[] = [];
  for (const part of raw.split("\n")) {
    if (out.length >= 3) break;
    const trimmed = part.trim();
    if (trimmed) out.push(trimmed.slice(0, 40));
  }
  return out.length > 0 ? out : [fallback];
}

export function pickFontStack(raw: unknown): string {
  const key = typeof raw === "string" ? raw.trim().toLowerCase() : "sans";
  return TYPE_FONT_STACKS[key] ?? TYPE_FONT_STACKS.sans;
}

export function pickFontWeight(raw: unknown): string {
  const key = typeof raw === "string" ? raw.trim().toLowerCase() : "black";
  return TYPE_FONT_WEIGHTS[key] ?? TYPE_FONT_WEIGHTS.black;
}

const PERM = (() => {
  const p = new Uint8Array(512);
  let s = 1337;
  for (let i = 0; i < 256; i += 1) p[i] = i;
  for (let i = 255; i > 0; i -= 1) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 256; i += 1) p[i + 256] = p[i];
  return p;
})();

function hash3(x: number, y: number, z: number): number {
  return PERM[(PERM[(PERM[x & 255] + y) & 255] + z) & 255] / 255;
}

function fade(v: number): number {
  return v * v * (3 - 2 * v);
}

function lerp(a: number, b: number, v: number): number {
  return a + (b - a) * v;
}

export function noise3D(x: number, y: number, z: number): number {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const Z = Math.floor(z);
  const fx = x - X;
  const fy = y - Y;
  const fz = z - Z;
  const u = fade(fx);
  const v = fade(fy);
  const w = fade(fz);
  return lerp(
    lerp(
      lerp(hash3(X, Y, Z), hash3(X + 1, Y, Z), u),
      lerp(hash3(X, Y + 1, Z), hash3(X + 1, Y + 1, Z), u),
      v,
    ),
    lerp(
      lerp(hash3(X, Y, Z + 1), hash3(X + 1, Y, Z + 1), u),
      lerp(hash3(X, Y + 1, Z + 1), hash3(X + 1, Y + 1, Z + 1), u),
      v,
    ),
    w,
  );
}

export function fitTextSize(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  maxW: number,
  maxH: number,
  font: string,
  weight: string,
): number {
  let lo = 8;
  let hi = 400;
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2;
    ctx.font = `${weight} ${mid}px ${font}`;
    let w = 0;
    for (const line of lines) {
      w = Math.max(w, ctx.measureText(line).width);
    }
    if (w <= maxW && mid * 1.1 * lines.length <= maxH) lo = mid;
    else hi = mid;
  }
  return lo;
}
