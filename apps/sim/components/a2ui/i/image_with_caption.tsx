'use client'

import { ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  MediaImage,
  pick,
  rec,
  safeMediaUrl,
  safeUrl,
} from '../shared'

export default function ImageWithCaption({ props, emit }: AtomProps<'image_with_caption'>) {
  const raw = rec(props)
  const src = safeMediaUrl(props.image_url ?? raw.url ?? raw.src)
  const alt = pick(raw, 'alt_text', 'alt', 'caption', 'title')
  const caption = pick(raw, 'caption', 'text', 'description')
  const href = safeUrl(props.link_url ?? raw.href)

  if (!src && !caption) return null

  const imageEl = src ? (
    <MediaImage
      src={src}
      alt={alt}
      className='max-h-[480px] rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'
      fit='contain'
    />
  ) : (
    <EmptyNote>No image available</EmptyNote>
  )

  return (
    <AtomCard as='figure' bodyClassName='flex flex-col items-center gap-2.5'>
      {href && href !== '#' && src ? (
        <a
          href={href}
          target={/^https:/i.test(href) ? '_blank' : undefined}
          rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
          onClick={() => emit('press')}
          className='group relative block w-full overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {imageEl}
          <span className='pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--aurora-panel)]/90 px-2 py-0.5 font-medium text-[11px] text-[var(--aurora-text)] opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100'>
            <ExternalLink aria-hidden className='size-3' />
            Open
          </span>
        </a>
      ) : (
        <div className='w-full overflow-hidden rounded-xl'>{imageEl}</div>
      )}
      {caption ? (
        <figcaption className='text-center text-[13px] text-[var(--aurora-text2)] italic leading-relaxed'>
          {caption}
        </figcaption>
      ) : null}
    </AtomCard>
  )
}
