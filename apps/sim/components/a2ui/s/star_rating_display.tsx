'use client'

import { Star } from 'lucide-react'
import { type AtomProps, clamp, num, optNum, rec } from '../shared'

export default function StarRatingDisplay({ props }: AtomProps<'star_rating_display'>) {
  const raw = rec(props)
  const rawMax = Math.max(1, num(props.max_rating, 5))
  const rawRating = clamp(num(props.rating ?? raw.value, 0), 0, rawMax)
  const reviewCount = optNum(props.review_count ?? raw.count)

  const starCount = Math.round(clamp(rawMax, 1, 10))
  const scaledRating = rawMax > 10 ? (rawRating / rawMax) * starCount : rawRating
  const full = Math.floor(scaledRating)
  const half = scaledRating - full >= 0.5 ? 1 : 0

  const formattedRating = Number.isInteger(rawRating) ? String(rawRating) : rawRating.toFixed(1)

  return (
    <div
      role='img'
      aria-label={`${formattedRating} out of ${rawMax} stars${reviewCount !== undefined ? `, ${reviewCount} reviews` : ''}`}
      className='inline-flex flex-wrap items-center gap-1.5 py-1'
    >
      <div className='inline-flex items-center gap-0.5' aria-hidden='true'>
        {Array.from({ length: starCount }, (_, index) => {
          const isFull = index < full
          const isHalf = !isFull && half === 1 && index === full
          return (
            <span key={index} className='relative inline-flex size-[18px]'>
              <Star className='size-[18px] text-[var(--aurora-line2)]' />
              {isFull ? (
                <Star className='absolute inset-0 size-[18px] fill-[#facc15] text-[#facc15]' />
              ) : isHalf ? (
                <span className='absolute inset-0 overflow-hidden' style={{ width: '50%' }}>
                  <Star className='size-[18px] fill-[#facc15] text-[#facc15]' />
                </span>
              ) : null}
            </span>
          )
        })}
      </div>
      <span className='ml-0.5 font-semibold text-[14px] text-[var(--aurora-text)] tabular-nums'>
        {formattedRating}
        {rawMax !== 5 ? (
          <span className='font-normal text-[12px] text-[var(--aurora-text3)]'>/{rawMax}</span>
        ) : null}
      </span>
      {reviewCount !== undefined ? (
        <span className='text-[12px] text-[var(--aurora-text3)]'>
          ({Math.round(reviewCount).toLocaleString()}{' '}
          {Math.round(reviewCount) === 1 ? 'review' : 'reviews'})
        </span>
      ) : null}
    </div>
  )
}
