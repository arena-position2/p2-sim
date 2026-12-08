'use client'

import { AtomCard, type AtomProps, EmptyNote, pick, safeMediaUrl, text } from '../shared'

export default function FramedScreenshot({ props }: AtomProps<'framed_screenshot'>) {
  const rec = props as Record<string, unknown>
  const imageUrl = safeMediaUrl(props.image_url ?? rec.url)
  const caption = text(props.caption)
  const alt = text(props.alt_text) || pick(rec, 'alt', 'caption') || 'Screenshot'
  const deviceRaw = (text(props.device_type) || text(rec.frame) || 'browser').toLowerCase()
  const isPhone = /phone|mobile|ios|android/.test(deviceRaw)
  const isTablet = /tablet|ipad/.test(deviceRaw)

  if (!imageUrl) {
    return (
      <AtomCard>
        <EmptyNote>No screenshot image provided.</EmptyNote>
      </AtomCard>
    )
  }

  let addressLabel = alt
  try {
    const parsed = new URL(imageUrl)
    if (parsed.hostname && addressLabel === 'Screenshot') {
      addressLabel = parsed.hostname
    }
  } catch {
    // keep alt label for relative or data URLs
  }

  if (isPhone) {
    return (
      <figure className='flex flex-col items-center'>
        <div className='w-full max-w-[300px] overflow-hidden rounded-[2rem] border-[6px] border-[var(--aurora-line2)] bg-[var(--aurora-panel)] shadow-[var(--aurora-shadow)]'>
          <div className='flex items-center justify-center bg-[var(--aurora-inset)] py-2'>
            <span aria-hidden className='h-1.5 w-16 rounded-full bg-[var(--aurora-line2)]' />
          </div>
          <img src={imageUrl} alt={alt} loading='lazy' className='block w-full object-cover' />
          <div className='flex items-center justify-center bg-[var(--aurora-inset)] py-2'>
            <span aria-hidden className='h-1 w-20 rounded-full bg-[var(--aurora-line2)]' />
          </div>
        </div>
        {caption ? (
          <figcaption className='mt-2.5 text-center text-[12px] text-[var(--aurora-text3)]'>
            {caption}
          </figcaption>
        ) : null}
      </figure>
    )
  }

  if (isTablet) {
    return (
      <figure className='flex flex-col items-center'>
        <div className='w-full max-w-[560px] overflow-hidden rounded-[1.5rem] border-[6px] border-[var(--aurora-line2)] bg-[var(--aurora-panel)] shadow-[var(--aurora-shadow)]'>
          <div className='flex items-center justify-center bg-[var(--aurora-inset)] py-1.5'>
            <span aria-hidden className='size-2 rounded-full bg-[var(--aurora-line2)]' />
          </div>
          <img src={imageUrl} alt={alt} loading='lazy' className='block w-full object-cover' />
        </div>
        {caption ? (
          <figcaption className='mt-2.5 text-center text-[12px] text-[var(--aurora-text3)]'>
            {caption}
          </figcaption>
        ) : null}
      </figure>
    )
  }

  return (
    <figure className='min-w-0'>
      <div className='overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] shadow-[var(--aurora-shadow)]'>
        <div className='flex items-center gap-2 border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3.5 py-2.5'>
          <div aria-hidden className='flex shrink-0 items-center gap-1.5'>
            <span className='size-2.5 rounded-full bg-[#ff5f56]' />
            <span className='size-2.5 rounded-full bg-[#ffbd2e]' />
            <span className='size-2.5 rounded-full bg-[#27c93f]' />
          </div>
          <div className='ml-2 min-w-0 flex-1 truncate rounded-md border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-2.5 py-0.5 text-[11px] text-[var(--aurora-text3)]'>
            {addressLabel}
          </div>
        </div>
        <img src={imageUrl} alt={alt} loading='lazy' className='block h-auto w-full object-cover' />
      </div>
      {caption ? (
        <figcaption className='mt-2.5 text-center text-[12px] text-[var(--aurora-text3)]'>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
