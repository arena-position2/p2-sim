'use client'

import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  pick,
  Rich,
  rec,
  records,
  safeMediaUrl,
  text,
} from '../shared'
import { embeddableUrl, SafeIframe, youtubeId } from '../shared/embed'

const DIRECT_VIDEO_RE = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i

interface VideoSide {
  url: string
  label: string
  detail: string
}

function parseSide(raw: unknown): VideoSide | null {
  if (!isRec(raw)) return null
  const url = pick(raw, 'url', 'video_url', 'src', 'href')
  const label = pick(raw, 'label', 'title', 'name')
  const detail = pick(raw, 'detail', 'description', 'caption')
  if (!url && !label && !detail) return null
  return { url, label, detail }
}

function VideoFrame({ side, index }: { side: VideoSide; index: number }) {
  const yt = youtubeId(side.url)
  const direct = side.url && DIRECT_VIDEO_RE.test(side.url) ? safeMediaUrl(side.url) : undefined
  const embedSrc = yt
    ? `https://www.youtube.com/embed/${yt}?rel=0&modestbranding=1`
    : embeddableUrl(side.url)
  const title = side.label || `Video ${index + 1}`

  return (
    <div className='flex min-w-0 flex-col gap-2'>
      <div className='flex items-center gap-2'>
        <span className='inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-selected)] font-bold text-[11px] text-[var(--aurora-accent)]'>
          {index + 1}
        </span>
        <span className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
          {title}
        </span>
      </div>

      {direct ? (
        <div className='aspect-video w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-black'>
          <video src={direct} controls playsInline className='size-full object-contain'>
            <track kind='captions' />
          </video>
        </div>
      ) : side.url ? (
        <SafeIframe src={embedSrc ?? side.url} title={title} />
      ) : (
        <div className='flex aspect-video w-full items-center justify-center rounded-xl border border-[var(--aurora-line2)] border-dashed bg-[var(--aurora-inset)] text-[12px] text-[var(--aurora-text3)]'>
          No video URL
        </div>
      )}

      {side.detail ? (
        <Rich value={side.detail} className='text-[12px] text-[var(--aurora-text2)]' />
      ) : null}
    </div>
  )
}

export default function VideoPair({ props }: AtomProps<'video_pair'>) {
  const raw = rec(props)
  const caption = text(props.caption).trim()

  const sides: VideoSide[] = []
  const left = parseSide(props.left)
  const right = parseSide(props.right)
  if (left) sides.push(left)
  if (right) sides.push(right)

  if (!sides.length && Array.isArray(raw.videos)) {
    for (const item of records(raw.videos).slice(0, 2)) {
      const parsed = parseSide(item)
      if (parsed) sides.push(parsed)
    }
  }

  if (!sides.length) {
    return <EmptyNote>No videos provided for comparison.</EmptyNote>
  }

  return (
    <AtomCard
      footer={
        caption ? (
          <p className='text-center text-[12px] text-[var(--aurora-text3)]'>{caption}</p>
        ) : undefined
      }
    >
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        {sides.map((side, idx) => (
          <VideoFrame key={idx} side={side} index={idx} />
        ))}
      </div>
    </AtomCard>
  )
}
