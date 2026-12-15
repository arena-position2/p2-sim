'use client'

import { ArrowUpRight } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  EmptyNote,
  Pill,
  pick,
  records,
  safeUrl,
  text,
} from '../shared'

export default function ContributorList({ props, emit }: AtomProps<'contributor_list'>) {
  const title = text(props.title)
  const contributors = records(props.contributors).filter((c) =>
    pick(c, 'name', 'label', 'title', 'handle')
  )

  if (!contributors.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No contributors listed.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      bodyClassName='flex flex-col divide-y divide-[var(--aurora-line)]'
    >
      {contributors.map((person, idx) => {
        const name = pick(person, 'name', 'label', 'title', 'handle')
        const role = pick(person, 'role', 'title', 'subtitle', 'bio')
        const avatar = person.avatar_url ?? person.avatar ?? person.image
        const contributions = text(person.contributions ?? person.commits ?? person.count)
        const href = safeUrl(person.url ?? person.profile_url ?? person.link)

        return (
          <div key={idx} className='flex items-center gap-3 py-2.5 first:pt-0 last:pb-0'>
            <Avatar name={name} src={avatar} size={36} />
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
                  {name}
                </span>
                {contributions ? <Pill tone='neutral'>{contributions} contributions</Pill> : null}
              </div>
              {role && role !== name ? (
                <div className='truncate text-[12px] text-[var(--aurora-text2)]'>{role}</div>
              ) : null}
            </div>
            {href ? (
              <a
                href={href}
                target={/^https:/i.test(href) ? '_blank' : undefined}
                rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
                aria-label={`Open profile for ${name}`}
                onClick={() => emit('press')}
                className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <ArrowUpRight className='size-4' />
              </a>
            ) : null}
          </div>
        )
      })}
    </AtomCard>
  )
}
