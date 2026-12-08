'use client'

import { useState } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, type Rec, safeMediaUrl, text } from '../shared'

export default function Diagram({ props, emit }: AtomProps<'diagram'>) {
  const raw = props as Rec
  const src = safeMediaUrl(props.url ?? raw.src)
  const caption = text(props.caption)
  const alt = text(raw.alt ?? raw.title ?? caption, 'Diagram')
  const [zoomed, setZoomed] = useState(false)

  if (!src) return <EmptyNote>No diagram image provided.</EmptyNote>

  return (
    <AtomCard
      as='figure'
      actions={
        <button
          type='button'
          onClick={() => {
            setZoomed((z) => !z)
            emit('press')
          }}
          aria-pressed={zoomed}
          aria-label={zoomed ? 'Reset diagram zoom' : 'Zoom diagram'}
          className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[11px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {zoomed ? <ZoomOut className='size-3.5' /> : <ZoomIn className='size-3.5' />}
          {zoomed ? 'Reset' : 'Zoom'}
        </button>
      }
      bodyClassName='flex flex-col items-center gap-2'
    >
      <div className='w-full overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3 text-center'>
        <img
          src={src}
          alt={alt}
          loading='lazy'
          onClick={() => {
            setZoomed((z) => !z)
            emit('press')
          }}
          className={`mx-auto h-auto cursor-zoom-in rounded-lg transition-transform duration-300 ${
            zoomed ? 'max-w-none scale-125 cursor-zoom-out' : 'max-w-full'
          }`}
        />
      </div>
      {caption ? (
        <figcaption className='text-center text-[12px] text-[var(--aurora-text3)]'>
          {caption}
        </figcaption>
      ) : null}
    </AtomCard>
  )
}
