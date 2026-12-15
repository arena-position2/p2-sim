'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import {
  type AtomProps,
  EmptyNote,
  MediaImage,
  pick,
  rec,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'
import { embeddableUrl, SafeIframe, youtubeId } from '../shared/embed'

const DIRECT_VIDEO_RE = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i

export default function VideoThumbnail({ props, emit }: AtomProps<'video_thumbnail'>) {
  const raw = rec(props)
  const videoUrl = pick(raw, 'video_url', 'link', 'href')
  const thumbUrl = safeMediaUrl(props.thumbnail_url ?? raw.url ?? raw.image_url)
  const title = pick(raw, 'title', 'label', 'name')
  const alt = text(props.alt_text).trim() || title || 'Video thumbnail'

  const yt = youtubeId(videoUrl)
  const directVideo =
    videoUrl && DIRECT_VIDEO_RE.test(videoUrl) ? safeMediaUrl(videoUrl) : undefined
  const embedSrc = yt
    ? `https://www.youtube.com/embed/${yt}?rel=0&modestbranding=1`
    : embeddableUrl(videoUrl)
  const safeHref = safeUrl(videoUrl)
  const playable = Boolean(embedSrc || directVideo)

  const [playing, setPlaying] = useState(false)

  if (!videoUrl && !thumbUrl && !title) {
    return <EmptyNote>No video thumbnail provided.</EmptyNote>
  }

  if (playing && directVideo) {
    return (
      <div className='aspect-video w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-black'>
        <video src={directVideo} controls autoPlay playsInline className='size-full object-contain'>
          <track kind='captions' />
        </video>
      </div>
    )
  }

  if (playing && embedSrc) {
    return <SafeIframe src={embedSrc} title={title || 'Video player'} />
  }

  const content = (
    <>
      {thumbUrl ? (
        <MediaImage
          src={thumbUrl}
          alt={alt}
          className='size-full transition-transform duration-300 group-hover:scale-[1.02]'
        />
      ) : (
        <div className='size-full bg-gradient-to-br from-slate-900 to-slate-800' />
      )}
      <span
        aria-hidden
        className='absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35'
      >
        <span className='inline-flex size-14 items-center justify-center rounded-full bg-black/70 text-white shadow-lg ring-1 ring-white/25 transition-transform group-hover:scale-105'>
          <Play className='ml-0.5 size-6 fill-current' />
        </span>
      </span>
      {title ? (
        <span className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-4 py-3 text-left font-semibold text-[14px] text-white'>
          {title}
        </span>
      ) : null}
    </>
  )

  const wrapperClass =
    'group relative block aspect-video w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

  if (playable) {
    return (
      <button
        type='button'
        onClick={() => {
          setPlaying(true)
          emit('press')
        }}
        aria-label={`Play ${title || 'video'}`}
        className={`${wrapperClass} cursor-pointer`}
      >
        {content}
      </button>
    )
  }

  if (safeHref && safeHref !== '#') {
    return (
      <a
        href={safeHref}
        target='_blank'
        rel='noopener noreferrer'
        onClick={() => emit('press')}
        className={wrapperClass}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type='button'
      onClick={() => emit('press')}
      className={`${wrapperClass} cursor-pointer`}
    >
      {content}
    </button>
  )
}
