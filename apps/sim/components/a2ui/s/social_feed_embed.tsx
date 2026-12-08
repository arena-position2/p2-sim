'use client'

import { ExternalLink, MessageSquare } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  Pill,
  pick,
  Rich,
  rec,
  safeUrl,
  text,
} from '../shared'
import { embeddableUrl, SafeIframe } from '../shared/embed'

const PLATFORM_LABELS: Record<string, string> = {
  twitter: 'X / Twitter',
  x: 'X / Twitter',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  threads: 'Threads',
  reddit: 'Reddit',
  mastodon: 'Mastodon',
  bluesky: 'Bluesky',
}

function extractHttpsFromEmbed(embedCode: string): string | undefined {
  const match = embedCode.match(/https:\/\/[^\s"'<>]+/i)
  return match ? safeUrl(match[0]) : undefined
}

export default function SocialFeedEmbed({ props, emit }: AtomProps<'social_feed_embed'>) {
  const raw = rec(props)
  const platformRaw = text(props.platform).trim()
  const platformLabel = PLATFORM_LABELS[platformRaw.toLowerCase()] ?? (platformRaw || 'Social Post')
  const embedCode = text(props.embed_code)

  const url =
    safeUrl(props.post_url ?? raw.url ?? raw.href) ??
    (embedCode ? extractHttpsFromEmbed(embedCode) : undefined)

  const title = pick(raw, 'title', 'label', 'author', 'handle')
  const caption = pick(raw, 'text', 'content', 'body', 'description')

  if (!url && !caption && !title) {
    return (
      <AtomCard title={platformLabel}>
        <EmptyNote>No social post URL or content provided.</EmptyNote>
      </AtomCard>
    )
  }

  const canEmbed = Boolean(url && embeddableUrl(url))

  return (
    <AtomCard
      title={title || platformLabel}
      actions={
        <Pill tone='info'>
          <MessageSquare aria-hidden className='size-3' />
          {platformLabel}
        </Pill>
      }
    >
      {canEmbed && url ? (
        <SafeIframe src={url} title={title || `${platformLabel} embed`} height={380} />
      ) : (
        <div className='flex flex-col gap-3'>
          {caption ? (
            <Rich value={caption} className='text-[14px] text-[var(--aurora-text2)]' />
          ) : null}

          <div className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3'>
            <div className='min-w-0 flex-1'>
              <div className='font-medium text-[13px] text-[var(--aurora-text)]'>
                {platformLabel} post
              </div>
              {url ? (
                <div className='truncate font-mono text-[11px] text-[var(--aurora-text3)]'>
                  {url}
                </div>
              ) : null}
            </div>

            {url ? (
              <a
                href={url}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => emit('press')}
                className='inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-3 py-1.5 font-semibold text-[12px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                Open post
                <ExternalLink aria-hidden className='size-3.5' />
              </a>
            ) : null}
          </div>
        </div>
      )}
    </AtomCard>
  )
}
