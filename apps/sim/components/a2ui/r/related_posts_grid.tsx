'use client'

import { ArrowUpRight } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'

export default function RelatedPostsGrid({ props, emit }: AtomProps<'related_posts_grid'>) {
  const raw = rec(props)
  const posts = itemsOf(raw, 'posts')
  const heading = pick(raw, 'title', 'heading') || 'Related reading'

  return (
    <AtomCard eyebrow={heading}>
      {posts.length ? (
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          {posts.map((post, index) => {
            const title = pick(post, 'title', 'label', 'name') || `Article ${index + 1}`
            const topic = pick(post, 'topic', 'category', 'tag')
            const summary = pick(post, 'summary', 'description', 'excerpt')
            const meta = pick(post, 'read_time', 'date')
            const href = safeUrl(post.url ?? post.href)
            const external = href ? /^https:/i.test(href) : false

            const cardClass =
              'group flex min-w-0 flex-col justify-between gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3.5 text-left transition-all hover:border-[var(--aurora-line2)] hover:bg-[var(--aurora-panel)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

            const content = (
              <>
                <div className='flex min-w-0 flex-col gap-1.5'>
                  <div className='flex items-start justify-between gap-2'>
                    {topic ? <Pill tone='accent'>{topic}</Pill> : <span />}
                    <ArrowUpRight
                      aria-hidden
                      className='group-hover:-translate-y-0.5 size-4 shrink-0 text-[var(--aurora-text3)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--aurora-accent)]'
                    />
                  </div>
                  <div className='font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
                    {title}
                  </div>
                  {summary ? (
                    <p className='line-clamp-2 text-[12px] text-[var(--aurora-text2)] leading-relaxed'>
                      {summary}
                    </p>
                  ) : null}
                </div>
                {meta ? (
                  <div className='font-medium text-[11px] text-[var(--aurora-text3)]'>
                    {text(meta)}
                  </div>
                ) : null}
              </>
            )

            if (href && href !== '#') {
              return (
                <a
                  key={index}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onClick={() => emit('press')}
                  className={cardClass}
                >
                  {content}
                </a>
              )
            }

            return (
              <button
                key={index}
                type='button'
                onClick={() => emit('press')}
                className={`${cardClass} cursor-pointer`}
              >
                {content}
              </button>
            )
          })}
        </div>
      ) : (
        <EmptyNote>No related posts.</EmptyNote>
      )}
    </AtomCard>
  )
}
