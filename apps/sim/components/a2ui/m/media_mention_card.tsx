'use client'

import { ExternalLink, Newspaper } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  Muted,
  pick,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'

export default function MediaMentionCard({ props, emit }: AtomProps<'media_mention_card'>) {
  const pubName = pick(props, 'publication_name', 'publication', 'source', 'label')
  const logoUrl = safeMediaUrl(props.publication_logo_url ?? props.logo_url)
  const headline = pick(props, 'headline', 'title', 'text')
  const articleUrl = safeUrl(props.article_url ?? props.url ?? props.href)
  const date = text(props.date).trim()
  const excerpt = pick(props, 'excerpt', 'summary', 'description')

  if (!pubName && !headline) {
    return <EmptyNote>No media mention details provided.</EmptyNote>
  }

  const external = Boolean(articleUrl && /^https:/i.test(articleUrl))

  return (
    <AtomCard as='article'>
      <div className='mb-2.5 flex items-center justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-2'>
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={pubName || 'Publication'}
              loading='lazy'
              className='h-5 max-w-[120px] object-contain opacity-85'
            />
          ) : (
            <span className='inline-flex items-center gap-1.5 font-semibold text-[12px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
              <Newspaper aria-hidden className='size-3.5 shrink-0' />
              <span className='truncate'>{pubName || 'Press'}</span>
            </span>
          )}
        </div>
        {date ? (
          <time className='shrink-0 font-mono text-[11px] text-[var(--aurora-text3)]'>{date}</time>
        ) : null}
      </div>

      {articleUrl && articleUrl !== '#' ? (
        <a
          href={articleUrl}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onClick={() => emit('press')}
          className='group inline-flex items-start gap-1.5 font-semibold text-[15px] text-[var(--aurora-text)] leading-snug transition-colors hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <span>{headline || pubName}</span>
          <ExternalLink
            aria-hidden
            className='mt-1 size-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100'
          />
        </a>
      ) : (
        <h3 className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
          {headline || pubName}
        </h3>
      )}

      {excerpt ? <Muted className='mt-1.5'>{excerpt}</Muted> : null}
    </AtomCard>
  )
}
