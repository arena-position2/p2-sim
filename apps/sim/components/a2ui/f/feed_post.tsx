'use client'

import { useState } from 'react'
import { cn } from '@sim/emcn'
import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react'
import { type AtomProps, Avatar, bool, MediaImage, num, safeMediaUrl, text } from '../shared'

function compact(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact' }).format(value)
}

const iconButton =
  'inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-[var(--aurora-text)] hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

export default function FeedPost({ props, emit }: AtomProps<'feed_post'>) {
  const author = text(props.author, 'Account')
  const location = text(props.location)
  const time = text(props.time)
  const caption = text(props.caption)
  const image = safeMediaUrl(props.image_url)
  const comments = Math.max(0, Math.round(num(props.comments, 0)))
  const baseLikes = Math.max(0, Math.round(num(props.likes, 0)))
  const initiallyLiked = bool(props.liked, false)
  const [liked, setLiked] = useState(initiallyLiked)
  const [saved, setSaved] = useState(bool(props.saved, false))
  const likes = baseLikes + (liked === initiallyLiked ? 0 : liked ? 1 : -1)

  return (
    <article className='aurora-g !p-0 flex min-w-0 flex-col overflow-hidden'>
      <header className='flex items-center gap-3 p-3'>
        <Avatar name={author} src={props.avatar_url} size={32} />
        <div className='min-w-0 flex-1'>
          <div className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
            {author}
          </div>
          {location ? (
            <div className='truncate text-[11px] text-[var(--aurora-text3)]'>{location}</div>
          ) : null}
        </div>
        {time ? (
          <time className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>{time}</time>
        ) : null}
      </header>

      {image ? (
        <button
          type='button'
          onClick={() => emit('select')}
          aria-label={`Open post by ${author}`}
          className='block w-full cursor-pointer'
        >
          <MediaImage
            src={image}
            alt={caption || `Photo by ${author}`}
            className='aspect-[16/10] max-h-72'
          />
        </button>
      ) : null}

      <div className='flex items-center gap-1 px-2 pt-2'>
        <button
          type='button'
          aria-pressed={liked}
          aria-label={liked ? 'Unlike' : 'Like'}
          onClick={() => {
            setLiked(!liked)
            emit('like')
          }}
          className={iconButton}
        >
          <Heart
            aria-hidden
            className={cn('size-5', liked && 'fill-current text-[var(--aurora-bad-text)]')}
          />
        </button>
        <button
          type='button'
          aria-label='Comment'
          onClick={() => emit('comment')}
          className={iconButton}
        >
          <MessageCircle aria-hidden className='size-5' />
        </button>
        <button
          type='button'
          aria-label='Share'
          onClick={() => emit('share')}
          className={iconButton}
        >
          <Send aria-hidden className='size-5' />
        </button>
        <button
          type='button'
          aria-pressed={saved}
          aria-label={saved ? 'Remove from saved' : 'Save'}
          onClick={() => {
            setSaved(!saved)
            emit('save')
          }}
          className={cn(iconButton, 'ml-auto')}
        >
          <Bookmark aria-hidden className={cn('size-5', saved && 'fill-current')} />
        </button>
      </div>

      <div className='flex flex-col gap-1 px-3 pt-1 pb-3 text-[13px] text-[var(--aurora-text)]'>
        {likes > 0 ? <div className='font-semibold'>{compact(likes)} likes</div> : null}
        {caption ? (
          <p className='break-words'>
            <span className='font-semibold'>{author}</span> {caption}
          </p>
        ) : null}
        {comments > 0 ? (
          <button
            type='button'
            onClick={() => emit('comment')}
            className='w-fit cursor-pointer text-[12px] text-[var(--aurora-text3)]'
          >
            View all {compact(comments)} comments
          </button>
        ) : null}
      </div>
    </article>
  )
}
