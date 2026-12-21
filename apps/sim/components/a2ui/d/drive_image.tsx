'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  length,
  rec,
  safeMediaUrl,
  text,
} from '../shared'

function resolveDriveImageSrc(value: unknown): string | undefined {
  const raw = text(value).trim()
  if (!raw) return undefined
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('google.com')) {
      const match = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/)
      if (match?.[1]) {
        return `https://drive.google.com/uc?id=${encodeURIComponent(match[1])}&export=view`
      }
    }
  } catch {
    // Not a full URL; check bare Drive file ID below.
  }
  const direct = safeMediaUrl(raw)
  if (direct) return direct
  if (/^[a-zA-Z0-9_-]{10,80}$/.test(raw)) {
    return `https://drive.google.com/uc?id=${encodeURIComponent(raw)}&export=view`
  }
  return undefined
}

export default function DriveImage({ props }: AtomProps<'drive_image'>) {
  const raw = rec(props)
  const src = resolveDriveImageSrc(props.url ?? raw.id)
  const caption = text(props.caption)
  const alt = text(props.alt) || caption || 'Google Drive image'
  const rounded = bool(props.rounded, true)
  const width = length(props.width)

  if (!src) {
    return (
      <AtomCard as='figure'>
        <EmptyNote>No valid Drive image URL or file ID provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard as='figure' bodyClassName='flex flex-col items-center'>
      <img
        src={src}
        alt={alt}
        loading='lazy'
        className={`block max-w-full object-contain ${rounded ? 'rounded-xl' : ''}`}
        style={width ? { width } : undefined}
      />
      {caption ? (
        <figcaption className='mt-2.5 text-center text-[12px] text-[var(--aurora-text2)] italic'>
          {caption}
        </figcaption>
      ) : null}
    </AtomCard>
  )
}
