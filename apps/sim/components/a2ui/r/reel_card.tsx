'use client'

import type { ReactNode } from 'react'
import { Heart, MessageCircle, Music2, Play, Send } from 'lucide-react'
import { type AtomProps, MediaImage, num, text } from '../shared'

function compact(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact' }).format(value)
}

function Action({
  label,
  count,
  icon,
  onPress,
}: {
  label: string
  count: number
  icon: ReactNode
  onPress: () => void
}) {
  return (
    <button
      type='button'
      aria-label={label}
      onClick={onPress}
      className='flex cursor-pointer flex-col items-center gap-1 text-white drop-shadow'
    >
      <span className='flex size-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm'>
        {icon}
      </span>
      {count > 0 ? (
        <span className='font-semibold text-[11px] tabular-nums'>{compact(count)}</span>
      ) : null}
    </button>
  )
}

export default function ReelCard({ props, emit }: AtomProps<'reel_card'>) {
  const author = text(props.author, 'Creator')
  const caption = text(props.caption)
  const sound = text(props.sound)
  const likes = Math.max(0, Math.round(num(props.likes, 0)))
  const comments = Math.max(0, Math.round(num(props.comments, 0)))
  const shares = Math.max(0, Math.round(num(props.shares, 0)))

  return (
    <article className='aurora-g !p-0 relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden text-white'>
      <MediaImage src={props.poster_url} alt='' className='absolute inset-0 h-full object-cover' />
      <span
        aria-hidden
        className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.7),transparent_55%)]'
      />

      <button
        type='button'
        aria-label={`Play reel by ${author}`}
        onClick={() => emit('play')}
        className='-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 flex size-14 cursor-pointer items-center justify-center rounded-full bg-black/30 backdrop-blur-sm'
      >
        <Play aria-hidden className='size-6 fill-white' />
      </button>

      <div className='absolute right-2.5 bottom-20 flex flex-col items-center gap-4'>
        <Action
          label='Like'
          count={likes}
          icon={<Heart aria-hidden className='size-5' />}
          onPress={() => emit('like')}
        />
        <Action
          label='Comment'
          count={comments}
          icon={<MessageCircle aria-hidden className='size-5' />}
          onPress={() => emit('comment')}
        />
        <Action
          label='Share'
          count={shares}
          icon={<Send aria-hidden className='size-5' />}
          onPress={() => emit('share')}
        />
      </div>

      <div className='absolute inset-x-3 bottom-3 flex flex-col gap-1 pr-12'>
        <div className='truncate font-semibold text-[14px]'>{author}</div>
        {caption ? <p className='line-clamp-2 text-[13px] leading-snug'>{caption}</p> : null}
        {sound ? (
          <div className='flex min-w-0 items-center gap-1.5 text-[12px] text-white/85'>
            <Music2 aria-hidden className='size-3.5 shrink-0' />
            <span className='truncate'>{sound}</span>
          </div>
        ) : null}
      </div>
    </article>
  )
}
