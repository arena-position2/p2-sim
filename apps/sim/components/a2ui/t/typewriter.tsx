'use client'

import { useEffect, useState } from 'react'
import {
  type AtomProps,
  animation,
  bool,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  pick,
  rec,
  text,
} from '../shared'

const SPEED_MS: Record<string, number> = {
  slow: 110,
  normal: 55,
  fast: 26,
}

const WEIGHT_MAP: Record<string, string> = {
  '100': '100',
  '200': '200',
  '300': '300',
  '400': '400',
  '500': '500',
  '600': '600',
  '700': '700',
  '800': '800',
  '900': '900',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
}

function resolveSpeedMs(speed: unknown): number {
  const key = text(speed, 'normal').trim().toLowerCase()
  if (SPEED_MS[key]) return SPEED_MS[key]
  const parsed = num(speed, Number.NaN)
  if (Number.isFinite(parsed) && parsed > 0) return clamp(parsed, 15, 250)
  return SPEED_MS.normal
}

export default function Typewriter({ props }: AtomProps<'typewriter'>) {
  const raw = rec(props)
  const content = pick(raw, 'text', 'content', 'label')
  const showCursor = bool(props.cursor, true)
  const msPerChar = resolveSpeedMs(props.speed)
  const fontSize = length(props.size, '1.25rem') ?? '1.25rem'
  const fontWeight = WEIGHT_MAP[text(props.weight, '600').trim().toLowerCase()] ?? '600'
  const hasCustomColor = Boolean(text(props.color).trim())
  const textColor = hasCustomColor ? color(props.color, 'var(--aurora-text)') : 'var(--aurora-text)'
  const hasCustomBg = Boolean(text(props.background).trim())
  const bg = hasCustomBg ? color(props.background, '') : ''

  const [count, setCount] = useState(content.length)

  useEffect(() => {
    if (!content) {
      setCount(0)
      return
    }
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setCount(content.length)
      return
    }

    setCount(0)
    let idx = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    const step = () => {
      idx += 1
      setCount(idx)
      if (idx < content.length) {
        timer = setTimeout(step, msPerChar)
      }
    }

    timer = setTimeout(step, msPerChar)
    return () => {
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [content, msPerChar])

  if (!content) return null

  const visibleText = content.slice(0, count)

  return (
    <div
      data-a2ui-motion
      className='min-w-0 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-5 py-4 font-mono'
      style={bg ? { background: `color-mix(in srgb, ${bg} 22%, var(--aurora-inset))` } : undefined}
    >
      <MotionStyles />
      <p
        aria-label={content}
        className='m-0 min-h-[1.4em] whitespace-pre-wrap break-words leading-relaxed'
        style={{ fontSize, fontWeight, color: textColor }}
      >
        <span>{visibleText}</span>
        {showCursor ? (
          <span
            aria-hidden
            className='ml-0.5 inline-block h-[1em] w-[2px] align-[-0.12em]'
            style={{
              background: textColor,
              animation: animation('a2ui-blink', 750, 0, 'step-end infinite'),
            }}
          />
        ) : null}
      </p>
    </div>
  )
}
