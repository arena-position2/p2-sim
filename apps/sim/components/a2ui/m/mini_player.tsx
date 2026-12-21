'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { type AtomProps, bool, clamp, MediaImage, num, safeMediaUrl, text } from '../shared'

export default function MiniPlayer({ props, emit }: AtomProps<'mini_player'>) {
  const title = text(props.title, 'Not playing')
  const artist = text(props.artist)
  const image = safeMediaUrl(props.image_url)
  const progress = clamp(num(props.progress, 0), 0, 100)
  const [playing, setPlaying] = useState(bool(props.playing, false))

  return (
    <div className='aurora-g !p-2.5 relative flex min-w-0 items-center gap-3 pb-3'>
      <button
        type='button'
        onClick={() => emit('expand')}
        className='flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        <span className='size-11 shrink-0 overflow-hidden rounded-lg bg-[var(--aurora-glass2)]'>
          {image ? <MediaImage src={image} alt='' className='size-full object-cover' /> : null}
        </span>
        <span className='min-w-0'>
          <span className='block truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
            {title}
          </span>
          {artist ? (
            <span className='block truncate text-[12px] text-[var(--aurora-text3)]'>{artist}</span>
          ) : null}
        </span>
      </button>
      <button
        type='button'
        aria-label={playing ? 'Pause' : 'Play'}
        aria-pressed={playing}
        onClick={() => {
          setPlaying(!playing)
          emit('toggle')
        }}
        className='inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--aurora-accent)] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        {playing ? (
          <Pause aria-hidden className='size-4 fill-current' />
        ) : (
          <Play aria-hidden className='size-4 fill-current' />
        )}
      </button>
      <span
        aria-hidden
        className='absolute inset-x-3 bottom-1 h-0.5 overflow-hidden rounded-full bg-[var(--aurora-track)]'
      >
        <span
          className='block h-full bg-[var(--aurora-accent)] transition-[width]'
          style={{ width: `${progress}%` }}
        />
      </span>
    </div>
  )
}
