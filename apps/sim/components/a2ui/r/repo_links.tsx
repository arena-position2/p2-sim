'use client'

import { ExternalLink, GitBranch } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, itemsOf, pick, rec, safeUrl } from '../shared'

function formatUrlLabel(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

export default function RepoLinks({ props, emit }: AtomProps<'repo_links'>) {
  const raw = rec(props)
  const links = itemsOf(raw, 'links')
  const title = pick(raw, 'title', 'heading')

  return (
    <AtomCard title={title || undefined} eyebrow={title ? undefined : 'Repositories'}>
      {links.length ? (
        <ul className='flex flex-col divide-y divide-[var(--aurora-line)]'>
          {links.map((item, index) => {
            const label = pick(item, 'label', 'title', 'name') || `Repository ${index + 1}`
            const description = pick(item, 'description', 'summary')
            const href = safeUrl(item.url ?? item.href)
            const displayUrl = href ? formatUrlLabel(href) : ''
            const external = href ? /^https:/i.test(href) : false

            return (
              <li
                key={index}
                className='flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0'
              >
                <div className='flex min-w-0 items-center gap-2.5'>
                  <span className='inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-accent)]'>
                    <GitBranch aria-hidden className='size-3.5' />
                  </span>
                  <div className='min-w-0'>
                    <div className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
                      {label}
                    </div>
                    {description ? (
                      <div className='truncate text-[12px] text-[var(--aurora-text3)]'>
                        {description}
                      </div>
                    ) : null}
                  </div>
                </div>

                {href && href !== '#' ? (
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    onClick={() => emit('press')}
                    className='inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-[12px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    <span className='truncate'>{displayUrl}</span>
                    <ExternalLink aria-hidden className='size-3 shrink-0' />
                  </a>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyNote>No repository links provided.</EmptyNote>
      )}
    </AtomCard>
  )
}
