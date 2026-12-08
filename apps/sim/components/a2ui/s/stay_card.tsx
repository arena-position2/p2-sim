'use client'

import { useState } from 'react'
import { Heart, Star } from 'lucide-react'
import { type AtomProps, bool, MediaImage, num, safeMediaUrl, text } from '../shared'

export default function StayCard({ props, emit }: AtomProps<'stay_card'>) {
  const title = text(props.title, 'Stay')
  const location = text(props.location)
  const rating = num(props.rating, 0)
  const reviews = Math.max(0, Math.round(num(props.review_count, 0)))
  const dates = text(props.dates)
  const price = text(props.price)
  const unit = text(props.price_unit, 'night')
  const badge = text(props.badge)
  const image = safeMediaUrl(props.image_url)
  const [wished, setWished] = useState(bool(props.wished, false))

  return (
    <article className='aurora-g !p-0 flex h-full min-w-0 flex-col overflow-hidden'>
      <div className='relative aspect-[4/3] w-full overflow-hidden bg-[var(--aurora-glass2)]'>
        <button
          type='button'
          onClick={() => emit('select')}
          aria-label={`Open ${title}`}
          className='absolute inset-0 cursor-pointer'
        >
          {image ? (
            <MediaImage src={image} alt='' className='absolute inset-0 h-full object-cover' />
          ) : null}
        </button>
        {badge ? (
          <span className='pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2 py-0.5 font-semibold text-[#0b0b10] text-[11px]'>
            {badge}
          </span>
        ) : null}
        <button
          type='button'
          aria-pressed={wished}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => {
            setWished(!wished)
            emit('wish')
          }}
          className='absolute top-2.5 right-2.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm'
        >
          <Heart
            aria-hidden
            className={`size-4 ${wished ? 'fill-[var(--aurora-bad-text)] text-[var(--aurora-bad-text)]' : ''}`}
          />
        </button>
      </div>

      <div className='flex min-w-0 flex-1 flex-col gap-1.5 p-3.5'>
        <div className='flex items-start justify-between gap-2'>
          <div className='min-w-0'>
            <div className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
              {title}
            </div>
            {location ? (
              <div className='truncate text-[12px] text-[var(--aurora-text3)]'>{location}</div>
            ) : null}
          </div>
          {rating > 0 ? (
            <span className='inline-flex shrink-0 items-center gap-1 font-semibold text-[12px] text-[var(--aurora-text)]'>
              <Star aria-hidden className='size-3.5 fill-current text-[var(--aurora-c8)]' />
              {rating.toFixed(1)}
              {reviews > 0 ? (
                <span className='font-normal text-[var(--aurora-text3)]'>({reviews})</span>
              ) : null}
            </span>
          ) : null}
        </div>
        {dates ? <div className='text-[12px] text-[var(--aurora-text2)]'>{dates}</div> : null}
        {price ? (
          <div className='mt-auto pt-1 text-[14px] text-[var(--aurora-text)]'>
            <span className='font-bold tabular-nums'>{price}</span>{' '}
            <span className='text-[12px] text-[var(--aurora-text3)]'>/ {unit}</span>
          </div>
        ) : null}
      </div>
    </article>
  )
}
