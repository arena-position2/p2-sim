'use client'

import { Star } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  isRec,
  Meter,
  num,
  optNum,
  rec,
  records,
} from '../shared'

interface Bucket {
  stars: number
  count: number
}

export default function RatingSummaryBar({ props }: AtomProps<'rating_summary_bar'>) {
  const raw = rec(props)
  const accent = color(props.accent, '#f59e0b')

  let buckets: Bucket[] = []
  if (Array.isArray(props.breakdown) && props.breakdown.length) {
    buckets = records(props.breakdown).map((entry, idx) => ({
      stars: Math.round(num(entry.stars ?? entry.rating, 5 - idx)),
      count: Math.max(0, Math.round(num(entry.count ?? entry.value, 0))),
    }))
  } else if (isRec(raw.distribution)) {
    const dist = raw.distribution
    buckets = [5, 4, 3, 2, 1].map((s) => ({
      stars: s,
      count: Math.max(0, Math.round(num(dist[String(s)], 0))),
    }))
  } else {
    buckets = [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: 0 }))
  }

  const sumCounts = buckets.reduce((acc, b) => acc + b.count, 0)
  const total = Math.max(
    0,
    Math.round(optNum(props.total) ?? optNum(raw.total_reviews) ?? sumCounts)
  )
  const denom = total > 0 ? total : sumCounts

  const computedAvg =
    sumCounts > 0 ? buckets.reduce((acc, b) => acc + b.stars * b.count, 0) / sumCounts : 0
  const average = clamp(optNum(props.average) ?? optNum(raw.overall) ?? computedAvg, 0, 5)
  const fullStars = Math.round(average)

  return (
    <AtomCard bodyClassName='flex flex-col gap-5 sm:flex-row sm:items-center'>
      <div className='flex shrink-0 flex-col items-center justify-center sm:min-w-[110px]'>
        <div className='font-extrabold text-[36px] text-[var(--aurora-text)] leading-none tracking-[-0.03em]'>
          {average.toFixed(1)}
        </div>
        <div
          className='mt-1.5 flex items-center gap-0.5'
          role='img'
          aria-label={`${average.toFixed(1)} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              aria-hidden
              className='size-4'
              style={{
                color: s <= fullStars ? accent : 'var(--aurora-line2)',
                fill: s <= fullStars ? accent : 'none',
              }}
            />
          ))}
        </div>
        <div className='mt-1 text-[12px] text-[var(--aurora-text3)]'>
          {denom.toLocaleString()} {denom === 1 ? 'rating' : 'ratings'}
        </div>
      </div>

      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        {buckets.map((bucket, idx) => {
          const pct = denom > 0 ? Math.round((bucket.count / denom) * 100) : 0
          return (
            <div key={idx} className='flex items-center gap-2.5 text-[12px]'>
              <span className='w-3 text-right font-mono font-semibold text-[var(--aurora-text2)]'>
                {bucket.stars}
              </span>
              <Star
                aria-hidden
                className='size-3.5 shrink-0'
                style={{ color: accent, fill: accent }}
              />
              <Meter
                value={pct}
                color={accent}
                label={`${bucket.stars} star share`}
                className='flex-1'
              />
              <span className='w-9 text-right font-mono text-[var(--aurora-text3)]'>{pct}%</span>
            </div>
          )
        })}
      </div>
    </AtomCard>
  )
}
