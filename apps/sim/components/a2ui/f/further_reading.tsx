'use client'

import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, Pill, pick, records, safeUrl } from '../shared'

export default function FurtherReading({ props, emit }: AtomProps<'further_reading'>) {
  const rec = props as Record<string, unknown>
  const links = records(props.links ?? rec.items ?? rec.references)
  const heading = pick(rec, 'title', 'heading') || 'Further reading'

  if (!links.length) {
    return (
      <AtomCard title={heading}>
        <EmptyNote>No reading links provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <BookOpen aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>{heading}</span>
        </span>
      }
      bodyClassName='divide-y divide-[var(--aurora-line)]'
    >
      {links.map((item, index) => {
        const label = pick(item, 'title', 'label', 'name') || `Resource ${index + 1}`
        const annotation = pick(item, 'annotation', 'description', 'note', 'summary')
        const tag = pick(item, 'tag', 'source', 'category')
        const href = safeUrl(item.url ?? item.href)
        const external = Boolean(href && /^https:/i.test(href))

        const content = (
          <>
            <span className='mt-0.5 shrink-0 text-[var(--aurora-accent)] transition-transform group-hover:translate-x-0.5'>
              {external ? (
                <ArrowUpRight aria-hidden className='size-4' />
              ) : (
                <ArrowRight aria-hidden className='size-4' />
              )}
            </span>
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='font-semibold text-[14px] text-[var(--aurora-text)] group-hover:text-[var(--aurora-accent)]'>
                  {label}
                </span>
                {tag ? <Pill tone='neutral'>{tag}</Pill> : null}
              </div>
              {annotation ? (
                <p className='mt-0.5 text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
                  {annotation}
                </p>
              ) : null}
            </div>
          </>
        )

        if (href && href !== '#') {
          return (
            <a
              key={index}
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              onClick={() => emit('press')}
              className='group flex items-start gap-2.5 rounded-lg py-2.5 first:pt-0 last:pb-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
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
            className='group flex w-full cursor-pointer items-start gap-2.5 rounded-lg py-2.5 text-left first:pt-0 last:pb-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {content}
          </button>
        )
      })}
    </AtomCard>
  )
}
