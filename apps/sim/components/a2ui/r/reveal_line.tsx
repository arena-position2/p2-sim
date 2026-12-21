'use client'

import {
  type AtomProps,
  animation,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  pick,
  rec,
  text,
  useInView,
} from '../shared'

const DEFAULT_GRADIENT =
  'linear-gradient(90deg, var(--aurora-c1), var(--aurora-accent), var(--aurora-c4))'
const DEFAULT_SIZE = 'clamp(1.75rem, 5vw, 3.5rem)'
const SAFE_CLAMP =
  /^clamp\(\s*\d+(\.\d+)?(px|rem|em|vw|vh)\s*,\s*\d+(\.\d+)?(px|rem|em|vw|vh)\s*,\s*\d+(\.\d+)?(px|rem|em|vw|vh)\s*\)$/i
const SAFE_DIRECTION =
  /^(\d+(\.\d+)?deg|to\s+(left|right|top|bottom)(\s+(left|right|top|bottom))?)$/i

const REVEAL_LINE_KEYFRAMES = `
@keyframes a2ui-reveal_line-sweep {
  from { clip-path: inset(0 100% 0 0); }
  to { clip-path: inset(0 0% 0 0); }
}
`

function safeGradient(value: unknown): string {
  const raw = text(value).trim()
  if (!raw) return DEFAULT_GRADIENT
  const match = raw.match(/^linear-gradient\(([^;{}<>]+)\)$/i)
  if (!match) return DEFAULT_GRADIENT
  const parts = match[1]
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length < 2) return DEFAULT_GRADIENT

  const validated: string[] = []
  let startIndex = 0
  if (SAFE_DIRECTION.test(parts[0])) {
    validated.push(parts[0])
    startIndex = 1
  }

  const stops = parts.slice(startIndex)
  if (stops.length < 2) return DEFAULT_GRADIENT

  for (const stop of stops) {
    const tokens = stop.split(/\s+/)
    const col = color(tokens[0], '')
    if (!col) return DEFAULT_GRADIENT
    if (tokens.length === 1) {
      validated.push(col)
    } else if (tokens.length === 2 && /^\d+(\.\d+)?%$/.test(tokens[1])) {
      validated.push(`${col} ${tokens[1]}`)
    } else {
      return DEFAULT_GRADIENT
    }
  }

  return `linear-gradient(${validated.join(', ')})`
}

function safeFontSize(value: unknown): string {
  const raw = text(value).trim()
  if (!raw) return DEFAULT_SIZE
  if (SAFE_CLAMP.test(raw)) return raw
  return length(raw, DEFAULT_SIZE) ?? DEFAULT_SIZE
}

export default function RevealLine({ props }: AtomProps<'reveal_line'>) {
  const raw = rec(props)
  const content = pick(raw, 'text', 'title', 'label')
  const [ref, visible] = useInView<HTMLDivElement>(true)

  if (!content) return null

  const gradient = safeGradient(props.gradient)
  const fontSize = safeFontSize(props.size)
  const fontWeight = clamp(Math.round(num(props.weight, 900)), 100, 900)
  const durationMs = clamp(Math.round(num(props.duration, 800)), 120, 10000)
  const delayMs = clamp(Math.round(num(props.delay, 200)), 0, 10000)

  return (
    <div ref={ref} data-a2ui-motion className='min-w-0 overflow-hidden py-1'>
      <MotionStyles />
      <style href='a2ui-reveal_line' precedence='default'>
        {REVEAL_LINE_KEYFRAMES}
      </style>
      <div
        className='inline-block max-w-full break-words leading-[1.12] tracking-[-0.025em]'
        style={{
          fontSize,
          fontWeight,
          backgroundImage: gradient,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
          clipPath: visible ? undefined : 'inset(0 100% 0 0)',
          animation: visible
            ? animation(
                'a2ui-reveal_line-sweep',
                durationMs,
                delayMs,
                'both cubic-bezier(0.77, 0, 0.18, 1)'
              )
            : undefined,
        }}
      >
        {content}
      </div>
    </div>
  )
}
