'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { type AtomProps, bool, clamp, num, optNum, rec, text, useAtomValue } from '../shared'

export default function RatingStars({ props, emit, bindings }: AtomProps<'rating_stars'>) {
  const raw = rec(props)
  const maxRating = clamp(Math.floor(num(props.max_rating, 5)), 1, 20)
  const rawRating = optNum(props.rating) ?? optNum(raw.value) ?? 0
  const initial = clamp(rawRating, 0, maxRating)
  const interactive = bool(props.is_interactive, false)
  const label = text(props.label)

  const [rating, setRating] = useAtomValue<number>(initial, bindings?.value, initial)
  const [hovered, setHovered] = useState<number | null>(null)

  const displayValue = hovered ?? rating
  const full = Math.floor(displayValue)
  const formatted = Number.isInteger(rating) ? String(rating) : rating.toFixed(1)

  const choose = (value: number) => {
    setRating(value)
    emit('change')
    emit('select')
  }

  return (
    <div className='flex min-w-0 flex-col gap-1.5'>
      {label ? (
        <div className='font-semibold text-[13px] text-[var(--aurora-text)]'>{label}</div>
      ) : null}

      <div
        role={interactive ? 'group' : 'img'}
        aria-label={
          interactive ? (label ? `Rate: ${label}` : 'Rate') : `Rating: ${formatted} of ${maxRating}`
        }
        className='flex flex-wrap items-center gap-1'
        onMouseLeave={() => setHovered(null)}
      >
        {Array.from({ length: maxRating }, (_, idx) => {
          const starNum = idx + 1
          const active = starNum <= full

          if (interactive) {
            return (
              <button
                key={starNum}
                type='button'
                aria-label={`Rate ${starNum} of ${maxRating}`}
                aria-pressed={starNum <= rating}
                onMouseEnter={() => setHovered(starNum)}
                onClick={() => choose(starNum)}
                className='cursor-pointer rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <Star
                  aria-hidden
                  className='size-5'
                  style={{
                    color: active ? 'var(--aurora-c8)' : 'var(--aurora-line2)',
                    fill: active ? 'var(--aurora-c8)' : 'none',
                  }}
                />
              </button>
            )
          }

          return (
            <Star
              key={starNum}
              aria-hidden
              className='size-5'
              style={{
                color: active ? 'var(--aurora-c8)' : 'var(--aurora-line2)',
                fill: active ? 'var(--aurora-c8)' : 'none',
              }}
            />
          )
        })}

        <span className='ml-1.5 font-mono font-semibold text-[13px] text-[var(--aurora-text2)]'>
          {formatted}
          <span className='font-normal text-[var(--aurora-text3)]'> / {maxRating}</span>
        </span>
      </div>
    </div>
  )
}
