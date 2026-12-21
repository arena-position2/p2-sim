'use client'

import { cn } from '@sim/emcn'
import { Bike, Clock, Star } from 'lucide-react'
import { type AtomProps, MediaImage, num, safeMediaUrl, text } from '../shared'

export default function RestaurantCard({ props, emit }: AtomProps<'restaurant_card'>) {
  const name = text(props.name, 'Restaurant')
  const cuisine = text(props.cuisine)
  const rating = num(props.rating, 0)
  const reviews = Math.max(0, Math.round(num(props.review_count, 0)))
  const deliveryTime = text(props.delivery_time)
  const fee = text(props.delivery_fee)
  const promo = text(props.promo)
  const image = safeMediaUrl(props.image_url)
  const closed = Boolean(props.closed)

  return (
    <button
      type='button'
      disabled={closed}
      onClick={() => emit('select')}
      aria-label={closed ? `${name} is closed` : `Open ${name}`}
      className={cn(
        'aurora-g !p-0 flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed',
        closed && 'opacity-60'
      )}
    >
      <span className='relative block aspect-[16/10] w-full overflow-hidden bg-[var(--aurora-glass2)]'>
        {image ? (
          <MediaImage src={image} alt='' className='absolute inset-0 h-full object-cover' />
        ) : null}
        {promo ? (
          <span className='absolute top-2.5 left-2.5 rounded-full bg-[var(--aurora-c4)] px-2 py-0.5 font-semibold text-[11px] text-white'>
            {promo}
          </span>
        ) : null}
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-1.5 p-3.5'>
        <span className='flex items-start justify-between gap-2'>
          <span className='truncate font-semibold text-[15px] text-[var(--aurora-text)]'>
            {name}
          </span>
          {rating > 0 ? (
            <span className='inline-flex shrink-0 items-center gap-1 font-semibold text-[12px] text-[var(--aurora-text)]'>
              <Star aria-hidden className='size-3.5 fill-current text-[var(--aurora-c8)]' />
              {rating.toFixed(1)}
              {reviews > 0 ? (
                <span className='font-normal text-[var(--aurora-text3)]'>({reviews})</span>
              ) : null}
            </span>
          ) : null}
        </span>
        {cuisine ? (
          <span className='truncate text-[12px] text-[var(--aurora-text3)]'>{cuisine}</span>
        ) : null}
        <span className='mt-auto flex flex-wrap items-center gap-3 pt-1 text-[12px] text-[var(--aurora-text2)]'>
          {deliveryTime ? (
            <span className='inline-flex items-center gap-1'>
              <Clock aria-hidden className='size-3.5' />
              {deliveryTime}
            </span>
          ) : null}
          {fee ? (
            <span className='inline-flex items-center gap-1'>
              <Bike aria-hidden className='size-3.5' />
              {fee}
            </span>
          ) : null}
        </span>
        {closed ? (
          <span className='font-semibold text-[12px] text-[var(--aurora-bad-text)]'>
            Closed now
          </span>
        ) : null}
      </span>
    </button>
  )
}
