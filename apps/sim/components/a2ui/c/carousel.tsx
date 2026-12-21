'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react'
import { type AtomProps, color, EmptyNote, itemsOf, pick, rec, safeMediaUrl, text } from '../shared'

export default function Carousel({ props, emit }: AtomProps<'carousel'>) {
  const slides = itemsOf(rec(props), 'slides')
  const [index, setIndex] = useState(0)
  const accent = color(props.accent)
  const caption = text(props.caption)

  if (slides.length === 0) {
    return <EmptyNote>No slides to display.</EmptyNote>
  }

  const total = slides.length
  const active = ((index % total) + total) % total

  const goTo = (next: number) => {
    setIndex(((next % total) + total) % total)
    emit('change')
  }

  return (
    <figure
      className='min-w-0'
      aria-roledescription='carousel'
      aria-label={caption || 'Image carousel'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goTo(active - 1)
        if (e.key === 'ArrowRight') goTo(active + 1)
      }}
    >
      <div className='aurora-g !rounded-2xl relative overflow-hidden border border-[var(--aurora-line)]'>
        <div
          className='flex transition-transform duration-500 ease-out'
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((slide, i) => {
            const imgUrl = safeMediaUrl(slide.url ?? slide.image ?? slide.src)
            const label = pick(slide, 'label', 'title', 'name')
            const subtitle = pick(slide, 'subtitle', 'description', 'caption')

            return (
              <div
                key={i}
                role='group'
                aria-roledescription='slide'
                aria-label={`Slide ${i + 1} of ${total}`}
                className='relative w-full shrink-0'
              >
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={label || `Slide ${i + 1}`}
                    loading='lazy'
                    className='block aspect-[16/9] max-h-[420px] w-full object-cover'
                  />
                ) : (
                  <div className='flex aspect-[16/9] max-h-[320px] w-full flex-col items-center justify-center gap-2 bg-[var(--aurora-inset)] p-6 text-center'>
                    <ImageIcon className='size-8 text-[var(--aurora-text3)]' aria-hidden />
                    {label ? (
                      <div className='font-semibold text-[15px] text-[var(--aurora-text)]'>
                        {label}
                      </div>
                    ) : null}
                    {subtitle ? (
                      <div className='max-w-[28rem] text-[13px] text-[var(--aurora-text2)]'>
                        {subtitle}
                      </div>
                    ) : null}
                  </div>
                )}

                {imgUrl && (label || subtitle) ? (
                  <div className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-4 pt-10 pb-3.5 text-white'>
                    {label ? (
                      <div className='font-semibold text-[14px] leading-snug'>{label}</div>
                    ) : null}
                    {subtitle ? (
                      <div className='mt-0.5 text-[12px] text-white/80'>{subtitle}</div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>

        {total > 1 ? (
          <>
            <button
              type='button'
              aria-label='Previous slide'
              onClick={() => goTo(active - 1)}
              className='-translate-y-1/2 absolute top-1/2 left-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <ChevronLeft className='size-4' />
            </button>
            <button
              type='button'
              aria-label='Next slide'
              onClick={() => goTo(active + 1)}
              className='-translate-y-1/2 absolute top-1/2 right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <ChevronRight className='size-4' />
            </button>
          </>
        ) : null}

        {total > 1 ? (
          <div className='flex items-center justify-center gap-2 border-[var(--aurora-line)] border-t bg-[var(--aurora-panel)] py-2.5'>
            {slides.map((_, i) => {
              const isCurrent = i === active
              return (
                <button
                  key={i}
                  type='button'
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => goTo(i)}
                  className='h-2 cursor-pointer rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  style={{
                    width: isCurrent ? 20 : 8,
                    background: isCurrent ? accent : 'var(--aurora-line2)',
                  }}
                />
              )
            })}
          </div>
        ) : null}
      </div>

      {caption ? (
        <figcaption className='mt-2 text-center text-[12px] text-[var(--aurora-text3)]'>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
