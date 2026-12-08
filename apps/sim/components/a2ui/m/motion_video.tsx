'use client'

import { useEffect, useRef, useState } from 'react'
import { Film, Pause, Play } from 'lucide-react'
import { AtomCard, type AtomProps, bool, clamp, num, safeMediaUrl, text } from '../shared'
import { embeddableUrl, SafeIframe } from '../shared/embed'
import { useMotionClock } from './_m2-motion'

const RATIO_MAP: Record<string, string> = {
  '16:9': '16 / 9',
  '4:3': '4 / 3',
  '1:1': '1 / 1',
  '3:4': '3 / 4',
  '9:16': '9 / 16',
  '9:19.5': '9 / 19.5',
}

export default function MotionVideo({ props }: AtomProps<'motion_video'>) {
  const clock = useMotionClock()
  const rawUrl = text(props.url).trim()
  const embedUrl = embeddableUrl(rawUrl)
  const mediaUrl = safeMediaUrl(rawUrl)
  const posterUrl = safeMediaUrl(props.poster)

  const ratio = RATIO_MAP[text(props.ratio, '16:9')] ?? '16 / 9'
  const fit = text(props.fit, 'cover').toLowerCase() === 'contain' ? 'contain' : 'cover'
  const radius = clamp(Math.round(num(props.radius, 12)), 0, 60)
  const fromSec = clamp(num(props.from, 0), 0, 3600)
  const toSec = clamp(num(props.to, 0), 0, 3600)
  const still = bool(props.still, false)
  const label = (text(props.label) || 'Video').slice(0, 80)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [playing, setPlaying] = useState(!still)

  useEffect(() => {
    const vid = videoRef.current
    if (!vid || !clock?.controlled) return
    const seek = () => {
      const end =
        toSec > fromSec
          ? toSec
          : Number.isFinite(vid.duration) && vid.duration > 0
            ? vid.duration
            : fromSec
      const target = fromSec + clamp(clock.progress, 0, 1) * Math.max(0, end - fromSec)
      if (Number.isFinite(target)) {
        try {
          vid.currentTime = target
        } catch {
          // Ignore seek errors before media is ready
        }
      }
    }
    if (vid.readyState >= 1) {
      seek()
    } else {
      vid.addEventListener('loadedmetadata', seek, { once: true })
      return () => vid.removeEventListener('loadedmetadata', seek)
    }
  }, [clock?.controlled, clock?.progress, fromSec, toSec])

  if (embedUrl) {
    const iframe = <SafeIframe src={embedUrl} title={label} aspect={ratio} />
    return clock?.controlled ? iframe : <AtomCard>{iframe}</AtomCard>
  }

  const togglePlayback = () => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.paused) {
      vid.play().catch(() => {})
      setPlaying(true)
    } else {
      vid.pause()
      setPlaying(false)
    }
  }

  const frame = (
    <div
      data-a2ui-motion
      role='img'
      aria-label={label}
      className='relative w-full overflow-hidden bg-[#0b0f19]'
      style={{ aspectRatio: ratio, borderRadius: `${radius}px` }}
    >
      {mediaUrl ? (
        <>
          <video
            ref={videoRef}
            src={mediaUrl}
            poster={posterUrl}
            muted
            playsInline
            loop={!clock?.controlled && !still}
            autoPlay={!clock?.controlled && !still}
            preload='metadata'
            aria-label={label}
            className='block size-full'
            style={{ objectFit: fit }}
          />
          {!clock?.controlled ? (
            <button
              type='button'
              onClick={togglePlayback}
              aria-label={playing ? `Pause ${label}` : `Play ${label}`}
              className='absolute right-3 bottom-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-sm transition-opacity hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {playing ? <Pause className='size-3.5' /> : <Play className='size-3.5' />}
            </button>
          ) : null}
        </>
      ) : (
        <div
          aria-hidden='true'
          className='flex size-full flex-col items-center justify-center gap-2 text-white/80'
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--aurora-accent) 45%, #0b0f19), #0b0712)',
          }}
        >
          <Film className='size-7 opacity-75' />
          <span className='font-medium text-[12px] opacity-80'>{label}</span>
        </div>
      )}
    </div>
  )

  if (clock?.controlled) {
    return frame
  }

  return <AtomCard>{frame}</AtomCard>
}
