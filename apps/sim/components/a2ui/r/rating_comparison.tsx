'use client'

import { Star } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  Meter,
  num,
  pick,
  rec,
  text,
} from '../shared'

export default function RatingComparison({ props }: AtomProps<'rating_comparison'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'label', 'heading')
  const defaultMax = Math.max(1, num(raw.max, 5))
  const defaultAccent = color(raw.accent, '#f59e0b')
  const items = itemsOf(raw, 'items')

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No ratings to compare.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      bodyClassName='flex flex-col divide-y divide-[var(--aurora-line)]'
    >
      {items.map((item, idx) => {
        const label = pick(item, 'label', 'name', 'title') || `Item ${idx + 1}`
        const max = Math.max(1, num(item.max, defaultMax))
        const rating = clamp(num(item.rating ?? item.value ?? item.score, 0), 0, max)
        const pct = (rating / max) * 100
        const itemColor = color(item.color, defaultAccent)
        const starCount = Math.round(max)
        const useStars = starCount <= 10
        const filled = Math.round(rating)
        const note = text(item.note ?? item.subtitle)

        return (
          <div
            key={idx}
            className='flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0'
          >
            <div className='min-w-0 flex-1'>
              <div className='truncate font-medium text-[14px] text-[var(--aurora-text)]'>
                {label}
              </div>
              {note ? (
                <div className='truncate text-[12px] text-[var(--aurora-text3)]'>{note}</div>
              ) : null}
            </div>

            {useStars ? (
              <div className='flex items-center gap-2'>
                <div
                  className='flex items-center gap-0.5'
                  role='img'
                  aria-label={`${rating} out of ${max} stars`}
                >
                  {Array.from({ length: starCount }, (_, s) => {
                    const active = s + 1 <= filled
                    return (
                      <Star
                        key={s}
                        aria-hidden
                        className='size-4'
                        style={{
                          color: active ? itemColor : 'var(--aurora-line2)',
                          fill: active ? itemColor : 'none',
                        }}
                      />
                    )
                  })}
                </div>
                <span className='min-w-[3ch] text-right font-mono font-semibold text-[12px] text-[var(--aurora-text2)]'>
                  {Number(rating.toFixed(1))}
                </span>
              </div>
            ) : (
              <div className='flex w-40 items-center gap-2.5'>
                <Meter value={pct} color={itemColor} label={`${label} score`} className='flex-1' />
                <span className='font-mono font-semibold text-[12px] text-[var(--aurora-text2)]'>
                  {Number(rating.toFixed(1))}/{max}
                </span>
              </div>
            )}
          </div>
        )
      })}
    </AtomCard>
  )
}
