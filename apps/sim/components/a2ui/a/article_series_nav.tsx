'use client'

import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, optNum, Pill, pick, safeUrl, text } from '../shared'

export default function ArticleSeriesNav({ props, emit }: AtomProps<'article_series_nav'>) {
  const raw = props as Record<string, unknown>
  const seriesId = text(props.series_id)
  const currentPart = optNum(props.current_part)
  const totalParts = optNum(raw.total_parts)
  const title =
    pick(raw, 'title', 'series_title', 'name') || (seriesId ? `Series: ${seriesId}` : '')
  const seriesUrl = safeUrl(raw.url)
  const prevLabel = pick(raw, 'prev', 'prev_title', 'previous')
  const nextLabel = pick(raw, 'next', 'next_title')
  const prevUrl = safeUrl(raw.prev_url)
  const nextUrl = safeUrl(raw.next_url)

  if (!title && currentPart === undefined && !prevLabel && !nextLabel) {
    return (
      <AtomCard as='nav'>
        <EmptyNote>No series navigation details provided.</EmptyNote>
      </AtomCard>
    )
  }

  const renderNavAction = (direction: 'prev' | 'next', label: string, href?: string) => {
    const icon =
      direction === 'prev' ? (
        <ArrowLeft className='size-3.5 shrink-0' />
      ) : (
        <ArrowRight className='size-3.5 shrink-0' />
      )
    const content =
      direction === 'prev' ? (
        <>
          {icon}
          <span className='truncate'>{label}</span>
        </>
      ) : (
        <>
          <span className='truncate'>{label}</span>
          {icon}
        </>
      )
    const cls =
      'inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--aurora-accent)] transition-colors hover:border-[var(--aurora-accent)]/40 hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

    if (href && href !== '#') {
      const external = /^https:/i.test(href)
      return (
        <a
          href={href}
          className={cls}
          onClick={() => emit('press')}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {content}
        </a>
      )
    }
    return (
      <button type='button' className={cls} onClick={() => emit('press')}>
        {content}
      </button>
    )
  }

  return (
    <AtomCard
      as='nav'
      className='border-[var(--aurora-accent)]/25'
      bodyClassName='flex flex-wrap items-center justify-between gap-3'
    >
      <div className='flex min-w-0 items-center gap-2.5'>
        <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
          <BookOpen className='size-4' />
        </span>
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            {seriesUrl && seriesUrl !== '#' ? (
              <a
                href={seriesUrl}
                onClick={() => emit('press')}
                className='truncate font-semibold text-[14px] text-[var(--aurora-accent)] hover:underline'
                {...(/^https:/i.test(seriesUrl)
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {title || 'Series'}
              </a>
            ) : (
              <span className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
                {title || 'Series'}
              </span>
            )}
            {currentPart !== undefined ? (
              <Pill tone='accent'>
                Part {Math.round(currentPart)}
                {totalParts !== undefined ? ` of ${Math.round(totalParts)}` : ''}
              </Pill>
            ) : null}
          </div>
        </div>
      </div>

      {prevLabel || nextLabel ? (
        <div className='flex flex-wrap items-center gap-2'>
          {prevLabel ? renderNavAction('prev', prevLabel, prevUrl) : null}
          {nextLabel ? renderNavAction('next', nextLabel, nextUrl) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
