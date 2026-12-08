'use client'

import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react'
import { type AtomProps, color, pick, rec, TONE, type Tone, text } from '../shared'

type Direction = 'up' | 'down' | 'stable'

function normalizeDirection(value: unknown): Direction {
  const word = text(value).trim().toLowerCase()
  if (word === 'up' || word === 'positive' || word === 'rising' || word === 'increase') return 'up'
  if (word === 'down' || word === 'negative' || word === 'falling' || word === 'decrease')
    return 'down'
  return 'stable'
}

const DIRECTION_TONE: Record<Direction, Tone> = {
  up: 'success',
  down: 'error',
  stable: 'neutral',
}

export default function TrendIndicator({ props }: AtomProps<'trend_indicator'>) {
  const raw = rec(props)
  const direction = normalizeDirection(props.trend_direction ?? raw.direction)
  const label = pick(raw, 'label', 'title', 'name')
  const context = text(props.context)
  const customColor = props.color ? color(props.color, '') : ''
  const tone = DIRECTION_TONE[direction]
  const palette = TONE[tone]

  const Icon = direction === 'up' ? TrendingUp : direction === 'down' ? TrendingDown : ArrowRight

  return (
    <span
      className={`inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-[13px] ${
        customColor ? '' : `${palette.bg} ${palette.border} ${palette.text}`
      }`}
      style={
        customColor
          ? {
              color: customColor,
              borderColor: `color-mix(in srgb, ${customColor} 32%, transparent)`,
              backgroundColor: `color-mix(in srgb, ${customColor} 12%, transparent)`,
            }
          : undefined
      }
    >
      <Icon aria-hidden className='size-3.5 shrink-0' />
      <span>
        {label || (direction === 'up' ? 'Upward' : direction === 'down' ? 'Downward' : 'Steady')}
      </span>
      {context ? (
        <span className='font-normal text-[12px] text-[var(--aurora-text3)]'>{context}</span>
      ) : null}
    </span>
  )
}
