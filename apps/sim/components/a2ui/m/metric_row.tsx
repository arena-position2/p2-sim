'use client'

import { useStateValue } from '@json-render/react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  brandColor,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  pick,
  text,
} from '../shared'

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 @[340px]:grid-cols-2',
  3: 'grid-cols-1 @[480px]:grid-cols-3',
  4: 'grid-cols-1 @[340px]:grid-cols-2 @[640px]:grid-cols-4',
  5: 'grid-cols-1 @[340px]:grid-cols-2 @[760px]:grid-cols-5',
  6: 'grid-cols-1 @[340px]:grid-cols-2 @[560px]:grid-cols-3 @[880px]:grid-cols-6',
}

/** Adapts value font size to text length so short KPIs stay bold while phrases like "Replacement Policy" never clip. */
function valueSizeClass(value: string): string {
  const len = value.trim().length
  if (len <= 8) return 'text-[22px] sm:text-[26px] leading-tight tracking-[-0.02em]'
  if (len <= 16) return 'text-[16px] sm:text-[18px] leading-snug tracking-[-0.01em]'
  return 'text-[14px] sm:text-[15px] leading-snug'
}

/** Keeps a metric on the Aurora palette. A theme name or token is kept; raw hex falls back. */
function themeColor(value: unknown, fallback: string): string {
  const resolved = color(value, '')
  return resolved.startsWith('var(--aurora-') ? resolved : fallback
}

export default function MetricRow({ props }: AtomProps<'metric_row'>) {
  const runStatus = useStateValue('/run/status')
  const metrics = itemsOf(props, 'metrics', 'items')
  if (runStatus === 'running') return null
  if (!metrics.length) {
    return (
      <AtomCard>
        <EmptyNote>No metrics provided.</EmptyNote>
      </AtomCard>
    )
  }

  const cols = clamp(Math.min(metrics.length, Math.round(num(props.cols, 4))), 1, 6)
  const gridClass = GRID_COLS[cols] ?? GRID_COLS[4]

  return (
    <AtomCard bodyClassName='@container p-0' className='!p-0 overflow-hidden'>
      <div
        className={`grid ${gridClass} @[480px]:divide-x divide-y @[480px]:divide-y-0 divide-[var(--aurora-line)]`}
      >
        {metrics.map((m, index) => {
          const itemAccent = themeColor(
            m.accent ?? m.color,
            themeColor(props.accent, brandColor(index))
          )
          const prefix = text(m.prefix)
          const value = text(m.value, '—')
          const suffix = text(m.suffix)
          const label = pick(m, 'label', 'title', 'name')
          const sub = pick(m, 'sub', 'subtitle', 'hint')
          const trend = text(m.trend).toLowerCase()
          const isUp = trend === 'up'
          const isDown = trend === 'down'

          return (
            <div
              key={index}
              className='flex min-w-0 flex-col items-center justify-center px-3 py-3.5 text-center sm:px-4'
            >
              <div
                className={`flex max-w-full flex-wrap items-baseline justify-center gap-0.5 font-bold tabular-nums ${valueSizeClass(value)}`}
                style={{ color: itemAccent }}
              >
                {prefix ? (
                  <span className='font-semibold text-[14px] opacity-85'>{prefix}</span>
                ) : null}
                <span className='break-words'>{value}</span>
                {suffix ? (
                  <span className='font-semibold text-[14px] opacity-85'>{suffix}</span>
                ) : null}
                {isUp ? (
                  <TrendingUp
                    aria-label='Trending up'
                    className='ml-1 size-4 shrink-0 text-[var(--aurora-done)]'
                  />
                ) : isDown ? (
                  <TrendingDown
                    aria-label='Trending down'
                    className='ml-1 size-4 shrink-0 text-[var(--aurora-bad-text)]'
                  />
                ) : null}
              </div>
              {label ? (
                <div className='mt-1.5 max-w-full break-words font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                  {label}
                </div>
              ) : null}
              {sub ? (
                <div className='mt-0.5 max-w-full break-words text-[11px] text-[var(--aurora-text2)]'>
                  {sub}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </AtomCard>
  )
}
