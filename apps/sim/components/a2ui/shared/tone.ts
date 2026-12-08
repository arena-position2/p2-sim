import { hash, text } from './coerce'

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'accent'

/** Tailwind classes per tone, on Aurora tokens so light and dark themes both work. */
export const TONE: Record<
  Tone,
  { text: string; bg: string; border: string; dot: string; solid: string }
> = {
  neutral: {
    text: 'text-[var(--aurora-text2)]',
    bg: 'bg-[var(--aurora-glass2)]',
    border: 'border-[var(--aurora-line)]',
    dot: 'bg-[var(--aurora-text3)]',
    solid: 'var(--aurora-text3)',
  },
  info: {
    text: 'text-[var(--aurora-running-text)]',
    bg: 'bg-[var(--aurora-running-bg)]',
    border: 'border-[var(--aurora-c2)]/30',
    dot: 'bg-[var(--aurora-c2)]',
    solid: 'var(--aurora-c2)',
  },
  success: {
    text: 'text-[var(--aurora-done)]',
    bg: 'bg-[var(--aurora-done-bg)]',
    border: 'border-[var(--aurora-done)]/30',
    dot: 'bg-[var(--aurora-done)]',
    solid: 'var(--aurora-done)',
  },
  warning: {
    text: 'text-[var(--aurora-warn-text)]',
    bg: 'bg-[var(--aurora-warn-bg)]',
    border: 'border-[var(--aurora-warn-text)]/30',
    dot: 'bg-[var(--aurora-warn-text)]',
    solid: 'var(--aurora-warn-text)',
  },
  error: {
    text: 'text-[var(--aurora-bad-text)]',
    bg: 'bg-[var(--aurora-bad-bg)]',
    border: 'border-[var(--aurora-bad-text)]/30',
    dot: 'bg-[var(--aurora-bad-text)]',
    solid: 'var(--aurora-bad-text)',
  },
  accent: {
    text: 'text-[var(--aurora-accent)]',
    bg: 'bg-[var(--aurora-accent-tint)]',
    border: 'border-[var(--aurora-accent)]/30',
    dot: 'bg-[var(--aurora-accent)]',
    solid: 'var(--aurora-accent)',
  },
}

const TONE_WORDS: Array<[Tone, RegExp]> = [
  [
    'error',
    /^(error|danger|critical|fail(ed|ure)?|bad|red|high|severe|blocked|down|negative|rejected|overdue|urgent|alert|destructive)$/,
  ],
  [
    'warning',
    /^(warn(ing)?|caution|amber|yellow|orange|medium|pending|at[\s_-]?risk|degraded|review|paused|moderate|stale)$/,
  ],
  [
    'success',
    /^(success|ok|good|green|done|complete(d)?|pass(ed)?|healthy|up|positive|approved|active|live|resolved|low|on[\s_-]?track|paid|shipped)$/,
  ],
  ['info', /^(info|blue|note|running|in[\s_-]?progress|new|beta|draft|scheduled|open|tip)$/],
  ['accent', /^(accent|primary|brand|purple|violet|indigo|featured|highlight|pro)$/],
]

/** Maps a payload's status, severity, variant or color word to a tone. */
export function toneOf(value: unknown, fallback: Tone = 'neutral'): Tone {
  const word = text(value).trim().toLowerCase()
  if (!word) return fallback
  for (const [tone, pattern] of TONE_WORDS) if (pattern.test(word)) return tone
  return fallback
}

/** Twelve Aurora hues. Light and dark each tune the same slots so a chart or icon stays on theme. */
export const BRAND_COLORS = [
  'var(--aurora-c1)',
  'var(--aurora-c2)',
  'var(--aurora-c3)',
  'var(--aurora-c4)',
  'var(--aurora-c5)',
  'var(--aurora-c6)',
  'var(--aurora-c7)',
  'var(--aurora-c8)',
  'var(--aurora-c9)',
  'var(--aurora-c10)',
  'var(--aurora-c11)',
  'var(--aurora-c12)',
] as const

/** One brand hue by position, wrapping through the twelve. */
export function brandColor(index: number): string {
  const count = BRAND_COLORS.length
  return BRAND_COLORS[((index % count) + count) % count]
}

/** A stable brand hue for a label, so the same category or coupon keeps its color. */
export function brandColorFor(seed: string): string {
  return brandColor(hash(seed || 'aurora'))
}

/** The chart series palette: the twelve Aurora hues, in brand order. */
export const SERIES_COLORS: readonly string[] = BRAND_COLORS

export function seriesColor(index: number): string {
  return SERIES_COLORS[
    ((index % SERIES_COLORS.length) + SERIES_COLORS.length) % SERIES_COLORS.length
  ]
}
