'use client'

import { Presentation } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  EmptyNote,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'
import { SafeIframe } from '../shared/embed'

const ID_RE = /^[a-zA-Z0-9_-]{8,128}$/

function resolveSlidesUrls(
  urlProp: unknown,
  presentationId: string
): { embedSrc?: string; viewUrl?: string } {
  const rawUrl = safeUrl(urlProp)
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl)
      if (parsed.protocol === 'https:' && parsed.hostname === 'docs.google.com') {
        let embedSrc = rawUrl
        if (parsed.pathname.includes('/pub')) {
          embedSrc = rawUrl.replace('/pub', '/embed')
        } else if (parsed.pathname.includes('/edit')) {
          embedSrc = rawUrl.replace(/\/edit.*$/, '/embed')
        } else if (!parsed.pathname.includes('/embed')) {
          embedSrc = `${rawUrl.replace(/\/+$/, '')}/embed`
        }
        return { embedSrc, viewUrl: rawUrl }
      }
    } catch {
      // Fall through to presentation_id.
    }
  }
  if (ID_RE.test(presentationId)) {
    return {
      embedSrc: `https://docs.google.com/presentation/d/${encodeURIComponent(presentationId)}/embed?start=false&loop=false&delayms=3000`,
      viewUrl: `https://docs.google.com/presentation/d/${encodeURIComponent(presentationId)}/present`,
    }
  }
  return {}
}

export default function EmbedGoogleSlides({ props, emit }: AtomProps<'embed_google_slides'>) {
  const raw = rec(props)
  const presId = text(props.presentation_id).trim()
  const { embedSrc, viewUrl } = resolveSlidesUrls(props.url, presId)
  const title = pick(raw, 'title', 'label') || 'Google Slides Presentation'

  return (
    <AtomCard
      eyebrow='Google Slides'
      title={
        <span className='inline-flex items-center gap-2'>
          <Presentation className='size-4 shrink-0 text-[var(--aurora-warn-text)]' />
          <span className='truncate'>{title}</span>
        </span>
      }
      actions={
        viewUrl ? (
          <ActionLink
            label='Open Slides'
            href={viewUrl}
            variant='tertiary'
            onClick={() => emit('press')}
          />
        ) : undefined
      }
    >
      {embedSrc ? (
        <SafeIframe src={embedSrc} title={title} aspect='16 / 9' />
      ) : (
        <EmptyNote>Provide a Google Slides URL or presentation_id to embed.</EmptyNote>
      )}
    </AtomCard>
  )
}
