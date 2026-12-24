'use client'

import { useState } from 'react'
import { type AtomProps, length, safeMediaUrl, text } from '../shared'

export default function ImageAtom({ props }: AtomProps<'image'>) {
  const src = safeMediaUrl(props.url ?? props.src)
  const [open, setOpen] = useState(false)
  if (!src) return null

  const alt = text(props.alt)
  const caption = text(props.caption)
  const width = length(props.width, '100%')

  return (
    <figure className='flex min-w-0 flex-col items-center'>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='max-w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
        style={{ width }}
      >
        <img src={src} alt={alt} loading='lazy' className='block h-auto w-full object-cover' />
      </button>
      {caption ? (
        <figcaption className='mt-2 max-w-full text-center text-[12px] text-[var(--aurora-text3)] leading-relaxed'>
          {caption}
        </figcaption>
      ) : null}
      {open ? (
        <button
          type='button'
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6'
          onClick={() => setOpen(false)}
          aria-label='Close image'
        >
          <img src={src} alt={alt} className='max-h-full max-w-full rounded-xl' />
        </button>
      ) : null}
    </figure>
  )
}
