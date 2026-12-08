'use client'

import { useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import {
  AtomCard,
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

export default function VideoCard({ props, emit }: AtomProps<'video_card'>) {
  const raw = rec(props)
  const videoUrl = pick(raw, 'video_url', 'link', 'href')
  const thumbUrl = safeMediaUrl(props.thumbnail_url ?? raw.url ?? raw.image_url)
  const title = pick(raw, 'title', 'label', 'name')
  const description = pick(raw, 'description', 'text', 'body', 'summary')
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

  if (!videoUrl && !thumbUrl && !title && !description) {
    return <EmptyNote>No video information provided.</EmptyNote>
  }

  return (
    <AtomCard className='overflow-hidden p-0' bodyClassName='flex flex-col'>
      {playing && directVideo ? (
        <div className='aspect-video w-full bg-black'>
          <video
            src={directVideo}
            controls
            autoPlay
            playsInline
            className='size-full object-contain'
          >
            <track kind='captions' />
          </video>
        </div>
      ) : playing && embedSrc ? (
        <SafeIframe src={embedSrc} title={title || 'Video player'} />
      ) : playable ? (
        <button
          type='button'
          onClick={() => {
            setPlaying(true)
            emit('press')
          }}
          aria-label={`Play ${title || 'video'}`}
          className='group relative aspect-video w-full cursor-pointer overflow-hidden bg-[var(--aurora-inset)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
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
        </button>
      ) : safeHref ? (
        <a
          href={safeHref}
          target='_blank'
          rel='noopener noreferrer'
          onClick={() => emit('press')}
          className='group relative block aspect-video w-full overflow-hidden bg-[var(--aurora-inset)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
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
        </a>
      ) : thumbUrl ? (
        <div className='relative aspect-video w-full overflow-hidden bg-[var(--aurora-inset)]'>
          <MediaImage src={thumbUrl} alt={alt} className='size-full' />
        </div>
      ) : null}

      {title || description || (!playable && safeHref) ? (
        <div className='flex flex-col gap-1.5 p-4'>
          <div className='flex items-start justify-between gap-3'>
            {title ? (
              <h3 className='font-semibold text-[15px] text-[var(--aurora-text)]'>{title}</h3>
            ) : null}
            {!playable && safeHref ? (
              <a
                href={safeHref}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => emit('press')}
                className='inline-flex shrink-0 items-center gap-1 font-semibold text-[12px] text-[var(--aurora-accent)] hover:underline'
              >
                Watch
                <ExternalLink aria-hidden className='size-3.5' />
              </a>
            ) : null}
          </div>
          {description ? (
            <p className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'>{description}</p>
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
