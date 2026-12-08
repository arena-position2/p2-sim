'use client'

import { useState } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/app-builder/ui/dialog'
import { AtomCard, type AtomProps, clamp, EmptyNote, num, rec, safeMediaUrl, text } from '../shared'

export default function ZoomableImage({ props, emit }: AtomProps<'zoomable_image'>) {
  const raw = rec(props)
  const src = safeMediaUrl(props.image_url ?? raw.url)
  const alt = text(props.alt_text ?? raw.alt, 'Zoomable image')
  const factor = clamp(num(props.zoom_factor, 1.5), 1.1, 4)

  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [magnified, setMagnified] = useState(false)

  if (!src) {
    return (
      <AtomCard>
        <EmptyNote>No image provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <figure className='min-w-0'>
      <button
        type='button'
        aria-label={`Inspect ${alt}`}
        onClick={() => {
          setMagnified(false)
          setOpen(true)
          emit('press')
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className='group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        <img
          src={src}
          alt={alt}
          loading='lazy'
          className='block max-h-[420px] w-full object-cover transition-transform duration-300 ease-out motion-reduce:transform-none'
          style={{ transform: hovered ? `scale(${factor})` : 'scale(1)' }}
        />
        <span className='pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-medium text-[11px] text-white backdrop-blur-xs'>
          <ZoomIn aria-hidden className='size-3.5' />
          Click to zoom
        </span>
      </button>
      {alt ? (
        <figcaption className='mt-1.5 text-center text-[12px] text-[var(--aurora-text3)]'>
          {alt}
        </figcaption>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-w-4xl border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text)]'>
          <DialogHeader>
            <DialogTitle className='pr-8 font-semibold text-[14px] text-[var(--aurora-text)]'>
              {alt}
            </DialogTitle>
          </DialogHeader>
          <div className='flex flex-col gap-3'>
            <div className='max-h-[70vh] overflow-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
              <img
                src={src}
                alt={alt}
                onClick={() => setMagnified((m) => !m)}
                className={`block w-full origin-top-left transition-transform duration-300 ease-out ${
                  magnified ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
                style={{ transform: magnified ? `scale(${factor})` : 'scale(1)' }}
              />
            </div>
            <div className='flex items-center justify-between text-[12px] text-[var(--aurora-text3)]'>
              <span>{magnified ? `Magnified ${factor.toFixed(1)}×` : 'Fit to dialog'}</span>
              <button
                type='button'
                onClick={() => setMagnified((m) => !m)}
                className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text)] hover:bg-[var(--aurora-inset)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                {magnified ? <ZoomOut className='size-3.5' /> : <ZoomIn className='size-3.5' />}
                {magnified ? 'Reset zoom' : `Zoom ${factor.toFixed(1)}×`}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </figure>
  )
}
