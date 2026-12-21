'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, ImageOff, Maximize2, Star, X } from 'lucide-react'
import {
  type AtomProps,
  bool,
  color,
  EmptyNote,
  itemsOf,
  pick,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'

export default function PhotoStepper({ props, emit }: AtomProps<'photo_stepper'>) {
  const images = itemsOf(props, 'images', 'rows')
  const accent = color(props.accent, '#0f766e')
  const triggerLabel = text(props.trigger_label, 'Browse full screen')

  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [starred, setStarred] = useState<Record<string, boolean>>({})

  const total = images.length
  const safeIndex = total ? ((index % total) + total) % total : 0

  useEffect(() => {
    if (!open || !total) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      else if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + total) % total)
      else if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % total)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, total])

  if (!total) {
    return <EmptyNote>Nothing to show yet.</EmptyNote>
  }

  const first = images[0]
  const firstUrl = safeMediaUrl(first.url ?? first.src ?? first.image)
  const current = images[safeIndex]
  const currentKey = text(current.id, String(safeIndex))
  const currentUrl = safeMediaUrl(current.url ?? current.src ?? current.image)
  const currentName = pick(current, 'name', 'caption', 'title', 'alt') || `Photo ${safeIndex + 1}`
  const currentPrice = text(current.price_display).trim()
  const currentVoters = text(current.starred_by_display).trim()
  const currentBadge = text(current.badge).trim()
  const currentSource = safeUrl(current.source_url)
  const isStarred = Object.hasOwn(starred, currentKey)
    ? starred[currentKey]
    : bool(current.active, false)

  const toggleStar = () => {
    setStarred((prev) => ({ ...prev, [currentKey]: !isStarred }))
    emit('select')
  }

  return (
    <>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='group relative block min-h-[180px] w-full cursor-pointer overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-slate-950 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        {firstUrl ? (
          <img
            src={firstUrl}
            alt={text(first.alt, triggerLabel)}
            loading='lazy'
            className='block max-h-[340px] w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-[1.02]'
          />
        ) : (
          <div className='flex h-48 items-center justify-center text-slate-400'>
            <ImageOff className='size-7' aria-hidden />
          </div>
        )}
        <div className='absolute inset-0 flex items-center justify-center bg-black/30 px-4'>
          <span className='inline-flex items-center gap-2 rounded-full bg-black/65 px-4 py-2 font-semibold text-[14px] text-white backdrop-blur-sm transition-colors group-hover:bg-black/80'>
            <Maximize2 className='size-4' aria-hidden />
            <span>
              {triggerLabel} · {total} {total === 1 ? 'photo' : 'photos'}
            </span>
          </span>
        </div>
      </button>

      {open ? (
        <div
          role='dialog'
          aria-modal='true'
          aria-label='Photo viewer'
          className='fixed inset-0 z-50 flex flex-col bg-black/95 text-white'
        >
          <div className='flex items-center justify-between px-4 py-3 sm:px-6'>
            <button
              type='button'
              onClick={() => setOpen(false)}
              className='inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 font-semibold text-[13px] text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
            >
              <X className='size-4' aria-hidden />
              <span>Back</span>
            </button>

            <div className='flex items-center gap-2'>
              {currentBadge ? (
                <span
                  className='rounded-full px-2.5 py-0.5 font-bold text-[12px] text-white'
                  style={{ background: isStarred ? accent : 'rgba(255,255,255,0.18)' }}
                >
                  {currentBadge}
                </span>
              ) : null}
              <span className='rounded-full bg-white/15 px-3 py-1 font-mono text-[12px] text-slate-200'>
                {safeIndex + 1} / {total}
              </span>
            </div>
          </div>

          <div className='relative flex min-h-0 flex-1 items-center justify-center px-12'>
            {total > 1 ? (
              <button
                type='button'
                aria-label='Previous photo'
                onClick={() => setIndex((i) => (i - 1 + total) % total)}
                className='-translate-y-1/2 absolute top-1/2 left-3 z-10 cursor-pointer rounded-full bg-white/15 p-2.5 text-white transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
              >
                <ChevronLeft className='size-6' aria-hidden />
              </button>
            ) : null}

            {currentUrl ? (
              <img
                src={currentUrl}
                alt={text(current.alt, currentName)}
                className='max-h-full max-w-full rounded-lg object-contain'
              />
            ) : (
              <div className='flex flex-col items-center gap-2 text-slate-400'>
                <ImageOff className='size-8' aria-hidden />
                <span className='text-[13px]'>No photo available</span>
              </div>
            )}

            {total > 1 ? (
              <button
                type='button'
                aria-label='Next photo'
                onClick={() => setIndex((i) => (i + 1) % total)}
                className='-translate-y-1/2 absolute top-1/2 right-3 z-10 cursor-pointer rounded-full bg-white/15 p-2.5 text-white transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
              >
                <ChevronRight className='size-6' aria-hidden />
              </button>
            ) : null}
          </div>

          <div className='bg-gradient-to-t from-black via-black/90 to-transparent px-6 pt-5 pb-6'>
            <div className='mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-4'>
              <div className='min-w-0'>
                <div className='font-semibold text-[16px] text-white'>{currentName}</div>
                {currentPrice ? (
                  <div className='mt-0.5 text-[13px] text-slate-300'>{currentPrice}</div>
                ) : null}
                {currentVoters ? (
                  <div className='mt-1 text-[12px] text-slate-400'>{currentVoters}</div>
                ) : null}
              </div>

              <div className='flex flex-wrap items-center gap-3'>
                <button
                  type='button'
                  aria-pressed={isStarred}
                  onClick={toggleStar}
                  className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-semibold text-[13px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
                  style={{ background: accent }}
                >
                  <Star className={`size-4 ${isStarred ? 'fill-current' : ''}`} aria-hidden />
                  <span>{isStarred ? 'Starred — tap to unstar' : 'Star this one'}</span>
                </button>

                {currentSource ? (
                  <a
                    href={currentSource}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex items-center gap-1 text-[13px] text-slate-300 underline hover:text-white'
                  >
                    <span>Open source listing</span>
                    <ExternalLink className='size-3.5' aria-hidden />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
