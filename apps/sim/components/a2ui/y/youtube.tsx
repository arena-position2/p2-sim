'use client'

import { AtomCard, type AtomProps, EmptyNote, text } from '../shared'
import { SafeIframe, youtubeId } from '../shared/embed'

export default function Youtube({ props }: AtomProps<'youtube'>) {
  const id = youtubeId(props.url)
  const caption = text(props.caption).trim()

  if (!id) {
    return (
      <AtomCard>
        <EmptyNote>Invalid or missing YouTube URL.</EmptyNote>
      </AtomCard>
    )
  }

  const embedSrc = `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`

  return (
    <figure className='min-w-0'>
      <SafeIframe src={embedSrc} title={caption || 'YouTube video'} aspect='16 / 9' />
      {caption ? (
        <figcaption className='mt-2 text-center text-[12px] text-[var(--aurora-text3)]'>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
