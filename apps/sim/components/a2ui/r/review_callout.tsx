'use client'

import { Quote, Star } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  clamp,
  EmptyNote,
  optNum,
  Pill,
  pick,
  rec,
  text,
} from '../shared'

export default function ReviewCallout({ props }: AtomProps<'review_callout'>) {
  const raw = rec(props)
  const reviewText = pick(raw, 'review_text', 'text', 'quote', 'content', 'body')
  const authorName = pick(raw, 'author_name', 'author', 'name')
  const authorRole = pick(raw, 'author_role', 'role', 'company')
  const productName = pick(raw, 'product_name', 'product', 'label', 'title')

  const rawMax = optNum(props.max_rating)
  const rawRating = optNum(props.rating)
  const hasRating = rawRating !== undefined

  const maxRaw = rawMax && rawMax > 0 ? rawMax : 5
  const ratingRaw = rawRating !== undefined ? clamp(rawRating, 0, maxRaw) : 5
  const starCount = maxRaw > 10 ? 5 : clamp(Math.round(maxRaw), 1, 10)
  const filledStars = maxRaw > 10 ? Math.round((ratingRaw / maxRaw) * 5) : Math.round(ratingRaw)
  const ratingLabel =
    maxRaw > 10
      ? `${Math.round(ratingRaw)}/${Math.round(maxRaw)}`
      : `${Number(ratingRaw.toFixed(1))}/${Math.round(maxRaw)}`

  if (!reviewText && !authorName && !productName) {
    return (
      <AtomCard>
        <EmptyNote>No review provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      eyebrow={productName || undefined}
      actions={hasRating ? <Pill tone='warning'>{ratingLabel}</Pill> : undefined}
      bodyClassName='flex flex-col gap-3'
    >
      <div role='img' aria-label={`${ratingLabel} stars`} className='flex items-center gap-1'>
        {Array.from({ length: starCount }, (_, index) => {
          const filled = index < filledStars
          return (
            <Star
              key={index}
              aria-hidden
              className={
                filled
                  ? 'size-4 fill-[var(--aurora-c8)] text-[var(--aurora-c8)]'
                  : 'size-4 text-[var(--aurora-line2)]'
              }
            />
          )
        })}
      </div>

      {reviewText ? (
        <blockquote className='relative pl-6 text-[14px] text-[var(--aurora-text)] italic leading-relaxed'>
          <Quote
            aria-hidden
            className='absolute top-0.5 left-0 size-4 text-[var(--aurora-accent)] opacity-70'
          />
          <span>“{text(reviewText)}”</span>
        </blockquote>
      ) : null}

      {authorName ? (
        <div className='flex items-center gap-2.5 pt-1'>
          <Avatar name={authorName} src={raw.avatar ?? raw.author_avatar} size={28} />
          <div className='min-w-0'>
            <div className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
              {authorName}
            </div>
            {authorRole ? (
              <div className='truncate text-[11px] text-[var(--aurora-text3)]'>{authorRole}</div>
            ) : null}
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
