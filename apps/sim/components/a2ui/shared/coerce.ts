/**
 * Readers for model-authored atom payloads. Catalog fields are loosely typed (many are `unknown`), so every
 * atom reads its props through these instead of trusting the shape.
 */

export type Rec = Record<string, unknown>

export function isRec(value: unknown): value is Rec {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function rec(value: unknown): Rec {
  return isRec(value) ? value : {}
}

/** An array, or a single value wrapped, or empty. A comma or newline separated string becomes its parts. */
export function list(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (value === undefined || value === null || value === '') return []
  if (typeof value === 'string' && /[\n,]/.test(value))
    return value
      .split(/\n|,/)
      .map((part) => part.trim())
      .filter(Boolean)
  return [value]
}

/** An array of records. Bare strings become `{ label: value }`. */
export function records(value: unknown): Rec[] {
  return list(value).map((item) => (isRec(item) ? item : { label: item }))
}

/** Display text for any scalar. Objects become empty so they never print `[object Object]`. String arrays join. */
export function text(value: unknown, fallback = ''): string {
  if (value === undefined || value === null) return fallback
  if (typeof value === 'string') return value
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : fallback
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) {
    const parts = value.map((item) => text(item)).filter((item) => item.length > 0)
    return parts.length ? parts.join(' · ') : fallback
  }
  if (isRec(value))
    return text(value.label ?? value.text ?? value.title ?? value.name ?? value.value, fallback)
  return fallback
}

/** A short label for a step status. Unknown values stay as received. */
export function statusLabel(raw: unknown): string {
  const key = text(raw).trim().toLowerCase()
  if (!key) return ''
  if (key === 'done' || key === 'completed' || key === 'complete' || key === 'success')
    return 'Done'
  if (key === 'active' || key === 'running' || key === 'in_progress' || key === 'in-progress')
    return 'Running'
  if (key === 'error' || key === 'failed' || key === 'failure') return 'Failed'
  if (key === 'pending' || key === 'upcoming') return 'Waiting'
  if (key === 'warning' || key === 'warn') return 'Warning'
  return text(raw).trim()
}

/** The first non-empty text among several candidate fields. Atoms accept the field aliases their payloads use. */
export function pick(source: Rec, ...keys: string[]): string {
  for (const key of keys) {
    const value = text(source[key])
    if (value) return value
  }
  return ''
}

/** A finite number. Strings like "42", "42%", "$1,200" and "3.5k" parse. */
export function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback
  if (typeof value !== 'string') return fallback
  const match = value.replace(/,/g, '').match(/-?\d+(\.\d+)?/)
  if (!match) return fallback
  const parsed = Number(match[0])
  const suffix = value.trim().slice(-1).toLowerCase()
  const scale = suffix === 'k' ? 1e3 : suffix === 'm' ? 1e6 : suffix === 'b' ? 1e9 : 1
  return Number.isFinite(parsed) ? parsed * scale : fallback
}

export function optNum(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const parsed = num(value, Number.NaN)
  return Number.isNaN(parsed) ? undefined : parsed
}

export function bool(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1 || value === '1' || value === 'yes') return true
  if (value === 'false' || value === 0 || value === '0' || value === 'no') return false
  return fallback
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** A 0 to 100 percentage from a ratio (0.42), a percent (42) or a string ("42%"). */
export function percent(value: unknown, max?: unknown): number {
  const raw = num(value)
  const ceiling = optNum(max)
  if (ceiling && ceiling > 0) return clamp((raw / ceiling) * 100, 0, 100)
  if (typeof value === 'string' && value.includes('%')) return clamp(raw, 0, 100)
  return clamp(raw > 0 && raw <= 1 && !Number.isInteger(raw) ? raw * 100 : raw, 0, 100)
}

const SAFE_URL = /^(https:\/\/|mailto:|tel:|#|\/(?!\/))/i

/** An https, mailto, tel, #anchor or same-origin path link, or undefined. Drops http, javascript:, data: and protocol-relative URLs. */
export function safeUrl(value: unknown): string | undefined {
  const candidate = text(value).trim()
  return candidate && SAFE_URL.test(candidate) ? candidate : undefined
}

/** An https media source (image, video, audio), or undefined. */
export function safeMediaUrl(value: unknown): string | undefined {
  const candidate = text(value).trim()
  if (/^https:\/\//i.test(candidate) || /^\/(?!\/)/.test(candidate)) return candidate
  if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(candidate)) return candidate
  return undefined
}

const NAMED_COLORS: Record<string, string> = {
  accent: 'var(--aurora-accent)',
  primary: 'var(--aurora-c1)',
  violet: 'var(--aurora-c1)',
  sky: 'var(--aurora-c2)',
  blue: 'var(--aurora-c2)',
  teal: 'var(--aurora-c3)',
  rose: 'var(--aurora-c4)',
  pink: 'var(--aurora-c4)',
  indigo: 'var(--aurora-c5)',
  purple: 'var(--aurora-c5)',
  cyan: 'var(--aurora-c6)',
  emerald: 'var(--aurora-c7)',
  mint: 'var(--aurora-c7)',
  amber: 'var(--aurora-c8)',
  yellow: 'var(--aurora-c8)',
  gold: 'var(--aurora-c8)',
  orange: 'var(--aurora-c9)',
  fuchsia: 'var(--aurora-c10)',
  magenta: 'var(--aurora-c10)',
  lime: 'var(--aurora-c11)',
  plum: 'var(--aurora-c12)',
  grape: 'var(--aurora-c12)',
  green: 'var(--aurora-done)',
  success: 'var(--aurora-done)',
  red: 'var(--aurora-bad-text)',
  error: 'var(--aurora-bad-text)',
  danger: 'var(--aurora-bad-text)',
  warning: 'var(--aurora-warn-text)',
  gray: 'var(--aurora-text3)',
  grey: 'var(--aurora-text3)',
  muted: 'var(--aurora-text3)',
  neutral: 'var(--aurora-text2)',
  white: '#ffffff',
  black: '#0b0b10',
}

const CSS_COLOR =
  /^(#[0-9a-f]{3,8}|(rgb|rgba|hsl|hsla|oklch|oklab)\([\d\s.,%/+-]+\)|var\(--[a-z0-9-]+\))$/i

/** A CSS color from a hex, rgb/hsl function, aurora var or color name. Anything else falls back, so payloads cannot inject CSS. */
export function color(value: unknown, fallback = 'var(--aurora-accent)'): string {
  const candidate = text(value).trim()
  if (!candidate) return fallback
  const named = NAMED_COLORS[candidate.toLowerCase()]
  if (named) return named
  return CSS_COLOR.test(candidate) ? candidate : fallback
}

/** A CSS length: numbers become px, and only px, %, rem, em, vh and vw strings pass. */
export function length(value: unknown, fallback?: string): string | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return `${value}px`
  const candidate = text(value).trim()
  return /^\d+(\.\d+)?(px|%|rem|em|vh|vw)?$/.test(candidate)
    ? /\d$/.test(candidate)
      ? `${candidate}px`
      : candidate
    : fallback
}

/** The fields a payload uses for a list of items, under any of the common names. */
export function itemsOf(source: Rec, ...keys: string[]): Rec[] {
  for (const key of [...keys, 'items', 'data', 'rows', 'entries', 'values']) {
    const value = source[key]
    if (Array.isArray(value) && value.length) return records(value)
  }
  return []
}

/** A short stable hash, for deterministic colors and ids derived from labels. */
export function hash(value: string): number {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

/** Up to two initials from a name. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
