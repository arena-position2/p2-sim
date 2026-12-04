const E10 = Math.sqrt(50);
const E5 = Math.sqrt(10);
const E2 = Math.sqrt(2);
const P10 = [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8];

export const HG_MAX_BINS = 200;
export const HG_RATIO_CAP = 1e6;

export function hgFinite(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e12;
}

export function hgUsable(raw: unknown[]): number[] {
  const out: number[] = [];
  for (const v of raw) {
    if (hgFinite(v)) out.push(v);
  }
  return out;
}

export function hgTarget(bv: unknown): number | undefined {
  if (typeof bv !== "number" || !Number.isFinite(bv)) return undefined;
  return Math.round(Math.min(40, Math.max(3, bv)));
}

export function bisectRight(arr: number[], x: number, lo = 0, hi = arr.length): number {
  let l = lo;
  let r = hi;
  while (l < r) {
    const mid = (l + r) >>> 1;
    if (x < arr[mid]) r = mid;
    else l = mid + 1;
  }
  return l;
}

export function hgTickSpec(start: number, stop: number, count: number): [number, number, number] {
  const step = (stop - start) / Math.max(0, count);
  if (!(step > 0) || !Number.isFinite(step)) {
    return [Number.NaN, Number.NaN, step <= 0 ? -Infinity : Infinity];
  }
  const power = Math.floor(Math.log10(step));
  const error = step / 10 ** power;
  const factor = error >= E10 ? 10 : error >= E5 ? 5 : error >= E2 ? 2 : 1;
  let i1: number;
  let i2: number;
  let inc: number;
  if (power < 0) {
    inc = 10 ** -power / factor;
    i1 = Math.round(start * inc);
    i2 = Math.round(stop * inc);
    if (i1 / inc < start) i1 += 1;
    if (i2 / inc > stop) i2 -= 1;
    inc = -inc;
  } else {
    inc = 10 ** power * factor;
    i1 = Math.round(start / inc);
    i2 = Math.round(stop / inc);
    if (i1 * inc < start) i1 += 1;
    if (i2 * inc > stop) i2 -= 1;
  }
  if (i2 < i1 && count >= 0.5 && count < 2) {
    return hgTickSpec(start, stop, count * 2);
  }
  return [i1, i2, inc];
}

export function hgTicks(start: number, stop: number, count: number): number[] {
  if (!(count > 0)) return [];
  if (start === stop) return [start];
  const rev = stop < start;
  const [i1, i2, inc] = rev ? hgTickSpec(stop, start, count) : hgTickSpec(start, stop, count);
  if (!(i2 >= i1)) return [];
  const n = Math.trunc(i2 - i1 + 1);
  const out: number[] = [];
  for (let i = 0; i < n; i += 1) {
    if (rev) out.push(inc < 0 ? (i2 - i) / -inc : (i2 - i) * inc);
    else out.push(inc < 0 ? (i1 + i) / -inc : (i1 + i) * inc);
  }
  return out;
}

export function hgTickIncrement(start: number, stop: number, count: number): number {
  return hgTickSpec(start, stop, count)[2];
}

export function hgNice(startIn: number, stopIn: number, count: number): [number, number] {
  let start = startIn;
  let stop = stopIn;
  let pre: number | undefined;
  for (let guard = 0; guard < 16; guard += 1) {
    const step = hgTickIncrement(start, stop, count);
    if ((pre !== undefined && step === pre) || step === 0 || !Number.isFinite(step)) {
      return [start, stop];
    }
    if (step > 0) {
      start = Math.floor(start / step) * step;
      stop = Math.ceil(stop / step) * step;
    } else if (step < 0) {
      start = Math.ceil(start * step) / step;
      stop = Math.floor(stop * step) / step;
    }
    pre = step;
  }
  return [start, stop];
}

export function hgBin(values: number[], target?: number): { edges: Array<[number, number]>; counts: number[] } {
  const n = values.length;
  let mn = values[0];
  let mx = values[0];
  for (let i = 1; i < n; i += 1) {
    if (values[i] < mn) mn = values[i];
    if (values[i] > mx) mx = values[i];
  }
  const tn = target !== undefined ? target : Math.max(1, Math.ceil(Math.log2(n)) + 1);
  let [x0, x1] = hgNice(mn, mx, tn);
  const tz = hgTicks(x0, x1, tn);
  let step: number | undefined;
  if (tz.length && tz[0] <= x0) {
    step = hgTickIncrement(x0, x1, tn);
  }
  if (tz.length && tz[tz.length - 1] >= x1) {
    if (mx >= x1) {
      const st = hgTickIncrement(x0, x1, tn);
      if (Number.isFinite(st)) {
        if (st > 0) x1 = (Math.floor(x1 / st) + 1) * st;
        else if (st < 0) x1 = (Math.ceil(x1 * -st) + 1) / -st;
      }
    } else {
      tz.pop();
    }
  }
  let a = 0;
  let b = tz.length;
  while (a < tz.length && tz[a] <= x0) a += 1;
  while (b - 1 >= 0 && tz[b - 1] > x1) b -= 1;
  const trimmed = a > 0 || b < tz.length ? tz.slice(a, b) : tz;
  const m = trimmed.length;
  const edges: Array<[number, number]> = Array.from({ length: m + 1 }, (_, i) => [
    i === 0 ? x0 : trimmed[i - 1],
    i < m ? trimmed[i] : x1,
  ]);
  const counts = new Array<number>(m + 1).fill(0);
  const fin = step !== undefined && Number.isFinite(step);
  for (const x of values) {
    if (x < x0 || x > x1) continue;
    if (fin && step !== undefined && step > 0) {
      counts[Math.min(m, Math.floor((x - x0) / step))] += 1;
    } else if (fin && step !== undefined && step < 0) {
      const j = Math.floor((x0 - x) * step);
      const bump = j >= 0 && j < trimmed.length && trimmed[j] <= x ? 1 : 0;
      counts[Math.min(m, j + bump)] += 1;
    } else {
      counts[bisectRight(trimmed, x, 0, m)] += 1;
    }
  }
  return { edges, counts };
}

export function hgFixed(
  vals: number[],
  start: number,
  size: number,
  end: number,
): { edges: Array<[number, number]>; indices: number[] } {
  const full = Math.max(1, Math.ceil(Math.min((end - start) / size, HG_RATIO_CAP)));
  const nb = Math.min(HG_MAX_BINS, full);
  const t = Array.from({ length: nb + 1 }, (_, k) => (k === full ? end : start + k * size));
  const edges: Array<[number, number]> = Array.from({ length: nb }, (_, k) => [t[k], t[k + 1]]);
  const top = t[nb];
  const inner = t.slice(1, nb);
  const indices = vals.map((x) => (x >= start && x <= top ? bisectRight(inner, x, 0, nb - 1) : -1));
  return { edges, indices };
}

export function hgRidge(
  series: number[][],
  target?: number,
): { edges: Array<[number, number]>; counts: number[][] } {
  const pooled = series.flat();
  const { edges } = hgBin(pooled, target);
  const m = edges.length;
  const X0 = edges[0][0];
  const X1 = edges[m - 1][1];
  const inner = edges.slice(1).map((e) => e[0]);
  const counts = series.map((s) => {
    const c = new Array<number>(m).fill(0);
    for (const x of s) {
      if (x >= X0 && x <= X1) c[bisectRight(inner, x)] += 1;
    }
    return c;
  });
  return { edges, counts };
}

export function hgDecimals(vals: number[]): number {
  for (let d = 0; d < 9; d += 1) {
    const k = P10[d];
    if (vals.every((v) => Math.abs(v * k - Math.round(v * k)) <= Math.max(1e-7, Math.abs(v * k) * 1e-12))) {
      return d;
    }
  }
  return 8;
}

export function hgFormatNum(v: number, decimals: number): string {
  const fixed = Object.is(v, -0) ? (0).toFixed(decimals) : v.toFixed(decimals);
  const neg = fixed.startsWith("-");
  const body = neg ? fixed.slice(1) : fixed;
  const [ip, fp] = body.split(".");
  const grouped = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "-" : ""}${grouped}${fp !== undefined ? `.${fp}` : ""}`;
}

export function hgYFormat(v: number): string {
  let s = v.toFixed(3);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  return s === "-0" || s === "" ? "0" : s;
}
