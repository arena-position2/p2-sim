'use client'

import { Music, Repeat } from 'lucide-react'
import { AtomCard, type AtomProps, bool, EmptyNote, Pill, pick, safeMediaUrl } from '../shared'

export default function AudioPlayer({ props }: AtomProps<'audio_player'>) {
  const raw = props as Record<string, unknown>
  const url = safeMediaUrl(raw.audio_url ?? raw.url ?? raw.src_url ?? raw.src)
  const title = pick(raw, 'title', 'label', 'name')
  const autoplay = bool(props.autoplay, false)
  const loop = bool(props.loop, false)

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      {title || loop ? (
        <div className='flex items-center justify-between gap-2'>
          <div className='flex min-w-0 items-center gap-2'>
            <span className='inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
              <Music className='size-3.5' />
            </span>
            {title ? (
              <span className='truncate font-semibold text-[13.5px] text-[var(--aurora-text)]'>
                {title}
              </span>
            ) : null}
          </div>
          {loop ? (
            <Pill tone='accent'>
              <Repeat className='size-3' />
              Loop
            </Pill>
          ) : null}
        </div>
      ) : null}

      {url ? (
        <audio
          controls
          autoPlay={autoplay}
          loop={loop}
          preload='metadata'
          aria-label={title || 'Audio player'}
          className='h-10 w-full rounded-lg'
        >
          <source src={url} />
          <track kind='captions' />
        </audio>
      ) : (
        <EmptyNote>No audio source provided.</EmptyNote>
      )}
    </AtomCard>
  )
}
