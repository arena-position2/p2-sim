'use client'

import { ExternalLink, Globe } from 'lucide-react'
import { AtomCard, type AtomProps, list, pick, safeMediaUrl, safeUrl, text } from '../shared'

export default function SearchResultCard({ props, emit }: AtomProps<'search_result_card'>) {
  const raw = props as Record<string, unknown>
  const title = pick(props, 'title', 'label', 'name')
  const description = pick(props, 'description', 'snippet', 'text', 'body')
  const urlRaw = text(props.url)
  const href = safeUrl(props.url)
  const favicon = safeMediaUrl(raw.favicon_url)
  const breadcrumb = list(raw.breadcrumb)
    .map((x) => text(x))
    .filter(Boolean)
  const date = text(raw.date)

  if (!title && !description && !urlRaw) return null

  const displayUrl = breadcrumb.length ? breadcrumb.join(' › ') : urlRaw

  return (
    <AtomCard as='article' bodyClassName='flex flex-col gap-1.5'>
      {displayUrl || favicon ? (
        <div className='flex items-center gap-1.5 text-[11px] text-[var(--aurora-text3)]'>
          {favicon ? (
            <img
              src={favicon}
              alt=''
              width={14}
              height={14}
              className='size-3.5 shrink-0 rounded-xs object-cover'
            />
          ) : (
            <Globe className='size-3.5 shrink-0' aria-hidden />
          )}
          <span className='truncate'>{displayUrl}</span>
        </div>
      ) : null}

      {title ? (
        href && href !== '#' ? (
          <a
            href={href}
            target='_blank'
            rel='noopener noreferrer'
            onClick={() => emit('press')}
            className='group inline-flex items-center gap-1.5 font-semibold text-[15px] text-[var(--aurora-accent)] leading-snug hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <span className='min-w-0 break-words'>{title}</span>
            <ExternalLink
              className='size-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100'
              aria-hidden
            />
          </a>
        ) : (
          <div className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
            {title}
          </div>
        )
      ) : null}

      {date || description ? (
        <p className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
          {date ? <span className='font-medium text-[var(--aurora-text3)]'>{date} — </span> : null}
          {description}
        </p>
      ) : null}
    </AtomCard>
  )
}
