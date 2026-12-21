'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  num,
  pick,
  records,
  safeMediaUrl,
  text,
} from '../shared'

interface GalleryImage {
  url: string
  alt: string
  caption: string
}

const GRID_COLS: Record<number, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
}

export default function Gallery({ props, emit }: AtomProps<'gallery'>) {
  const rec = props as Record<string, unknown>
  const rawImages = records(props.images ?? rec.items)
  const images: GalleryImage[] = rawImages
    .map((item, idx) => {
      const url = safeMediaUrl(item.url ?? item.src ?? item.image_url)
      if (!url) return null
      return {
        url,
        alt: pick(item, 'alt', 'title', 'label') || `Image ${idx + 1}`,
        caption: text(item.caption),
      }
    })
    .filter((item): item is GalleryImage => item !== null)

  const cols = clamp(Math.round(num(props.cols, 3)), 2, 4)
  const caption = text(props.caption)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  useEffect(() => {
    if (activeIndex === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null)
      else if (e.key === 'ArrowRight')
        setActiveIndex((i) => (i === null ? null : (i + 1) % images.length))
      else if (e.key === 'ArrowLeft')
        setActiveIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, images.length])

  if (!images.length) {
    return (
      <AtomCard>
        <EmptyNote>No gallery images provided.</EmptyNote>
      </AtomCard>
    )
  }

  const activeImage = activeIndex !== null ? images[activeIndex] : null

  return (
    <div className='min-w-0'>
      <div className={`grid gap-2.5 ${GRID_COLS[cols] ?? GRID_COLS[3]}`}>
        {images.map((img, idx) => (
          <figure
            key={idx}
            className='group relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'
          >
            <button
              type='button'
              onClick={() => {
                setActiveIndex(idx)
                emit('select')
              }}
              aria-label={`View ${img.alt}`}
              className='block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <img
                src={img.url}
                alt={img.alt}
                loading='lazy'
                className='size-full object-cover transition-transform duration-200 group-hover:scale-105'
              />
            </button>
            {img.caption ? (
              <figcaption className='pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-2.5 py-2 font-medium text-[11px] text-white opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100'>
                {img.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {caption ? (
        <p className='mt-2.5 text-center text-[12px] text-[var(--aurora-text3)]'>{caption}</p>
      ) : null}

      {activeImage && activeIndex !== null ? (
        <div
          role='dialog'
          aria-modal='true'
          aria-label={activeImage.alt}
          onClick={() => setActiveIndex(null)}
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm'
        >
          <button
            type='button'
            aria-label='Close lightbox'
            onClick={() => setActiveIndex(null)}
            className='absolute top-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
          >
            <X className='size-5' />
          </button>

          {images.length > 1 ? (
            <>
              <button
                type='button'
                aria-label='Previous image'
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveIndex((activeIndex - 1 + images.length) % images.length)
                }}
                className='absolute left-3 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-6'
              >
                <ChevronLeft className='size-5' />
              </button>
              <button
                type='button'
                aria-label='Next image'
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveIndex((activeIndex + 1) % images.length)
                }}
                className='absolute right-3 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6'
              >
                <ChevronRight className='size-5' />
              </button>
            </>
          ) : null}

          <div
            onClick={(e) => e.stopPropagation()}
            className='flex max-h-[88vh] max-w-[90vw] flex-col items-center gap-2'
          >
            <img
              src={activeImage.url}
              alt={activeImage.alt}
              className='max-h-[78vh] max-w-full rounded-xl object-contain shadow-2xl'
            />
            <div className='flex items-center gap-3 text-[12px] text-white/80'>
              <span>
                {activeIndex + 1} / {images.length}
              </span>
              {activeImage.caption ? <span>· {activeImage.caption}</span> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
