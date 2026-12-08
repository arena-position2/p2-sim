'use client'

import { ExternalLink } from 'lucide-react'
import { text } from './coerce'

/** Hosts an embed atom may frame. Anything else renders as an outbound link card. */
const EMBED_HOSTS = [
  'www.youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
  'codepen.io',
  'stackblitz.com',
  'docs.google.com',
  'drive.google.com',
  'www.google.com',
  'maps.google.com',
  'www.figma.com',
  'embed.figma.com',
  'open.spotify.com',
  'w.soundcloud.com',
  'platform.twitter.com',
  'gist.github.com',
  'www.loom.com',
  'codesandbox.io',
]

/** The https URL when its host is on the embed allowlist, else undefined. */
export function embeddableUrl(value: unknown): string | undefined {
  try {
    const url = new URL(text(value))
    return url.protocol === 'https:' && EMBED_HOSTS.includes(url.hostname)
      ? url.toString()
      : undefined
  } catch {
    return undefined
  }
}

/** The YouTube video id from a watch, share, shorts or embed URL, or a bare 11-character id. */
export function youtubeId(value: unknown): string | undefined {
  const raw = text(value).trim()
  if (/^[\w-]{11}$/.test(raw)) return raw
  const match = raw.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/
  )
  return match?.[1]
}

/**
 * A sandboxed iframe for an allowlisted https embed, or a link card when the URL is not embeddable.
 * Scripts run only inside the third-party origin; the frame cannot navigate the top page.
 */
export function SafeIframe({
  src,
  title,
  aspect = '16 / 9',
  height,
  fallbackLabel = 'Open in a new tab',
  allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen',
}: {
  src: unknown
  title: string
  aspect?: string
  height?: number
  fallbackLabel?: string
  allow?: string
}) {
  const url = embeddableUrl(src)
  if (!url) {
    const raw = text(src)
    const link = /^https:\/\//i.test(raw) ? raw : undefined
    return (
      <div className='flex items-center justify-between gap-3 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3 text-[13px] text-[var(--aurora-text2)]'>
        <span className='min-w-0 truncate'>{title}</span>
        {link ? (
          <a
            href={link}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--aurora-accent)]'
          >
            {fallbackLabel}
            <ExternalLink className='size-3.5' />
          </a>
        ) : null}
      </div>
    )
  }
  return (
    <div
      className='w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'
      style={height ? { height } : { aspectRatio: aspect }}
    >
      <iframe
        src={url}
        title={title}
        loading='lazy'
        allow={allow}
        allowFullScreen
        referrerPolicy='strict-origin-when-cross-origin'
        sandbox='allow-scripts allow-same-origin allow-popups allow-presentation allow-forms'
        className='size-full border-0'
      />
    </div>
  )
}
