'use client'

import { ExternalLink } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, EmptyNote, num, optNum, safeUrl, text } from '../shared'
import { SafeIframe } from '../shared/embed'

export default function LiveDemoEmbed({ props, emit }: AtomProps<'live_demo_embed'>) {
  const title = text(props.title, 'Live Demo')
  const url = safeUrl(props.url)
  const rawHeight = optNum(props.height)
  const height = rawHeight !== undefined ? clamp(Math.round(rawHeight), 200, 800) : undefined
  const note = text(props.note)
  const openLabel = text(props.label, 'Open demo')

  if (!url || url === '#') {
    return (
      <AtomCard title={title}>
        <EmptyNote>No valid demo URL provided.</EmptyNote>
      </AtomCard>
    )
  }

  let displayHost = url
  try {
    displayHost = new URL(url).host
  } catch {
    // Keep safe relative URL as-is.
  }

  return (
    <AtomCard
      title={title}
      subtitle={note || displayHost}
      actions={
        <a
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          onClick={() => emit('press')}
          className='inline-flex items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[12px] text-[var(--aurora-accent)] transition-colors hover:border-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <span>{openLabel}</span>
          <ExternalLink aria-hidden className='size-3.5' />
        </a>
      }
    >
      <SafeIframe
        src={url}
        title={title}
        height={
          height ?? (num(props.height, 0) > 0 ? clamp(num(props.height, 420), 200, 800) : undefined)
        }
        aspect='16 / 10'
        fallbackLabel={openLabel}
      />
    </AtomCard>
  )
}
