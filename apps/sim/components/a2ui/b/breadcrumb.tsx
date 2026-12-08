'use client'

import { ChevronRight } from 'lucide-react'
import { type AtomProps, bool, itemsOf, pick, rec, safeUrl, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function Breadcrumb({ props, emit }: AtomProps<'breadcrumb'>) {
  const raw = rec(props)
  const items = itemsOf(raw, 'items', 'crumbs', 'links')
  if (!items.length) return null

  return (
    <nav aria-label='Breadcrumb' className='min-w-0'>
      <ol className='flex flex-wrap items-center gap-1 text-[13px]'>
        {items.map((item, index) => {
          const label = pick(item, 'label', 'title', 'name') || `Step ${index + 1}`
          const href = safeUrl(item.url ?? item.href)
          const isCurrent =
            item.is_current !== undefined ? bool(item.is_current) : index === items.length - 1
          const icon = text(item.icon)
          const external = href ? /^https:/i.test(href) : false

          return (
            <li key={`${label}-${index}`} className='inline-flex min-w-0 items-center gap-1'>
              {index > 0 ? (
                <ChevronRight
                  aria-hidden
                  className='size-3.5 shrink-0 text-[var(--aurora-text3)]'
                />
              ) : null}
              {isCurrent ? (
                <span
                  aria-current='page'
                  className='inline-flex items-center gap-1.5 rounded-lg bg-[var(--aurora-glass2)] px-2 py-1 font-semibold text-[var(--aurora-text)]'
                >
                  {icon ? <AtomIcon name={icon} size={13} /> : null}
                  <span className='truncate'>{label}</span>
                </span>
              ) : href && href !== '#' ? (
                <a
                  href={href}
                  onClick={() => emit('press')}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className='inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                >
                  {icon ? <AtomIcon name={icon} size={13} /> : null}
                  <span className='truncate'>{label}</span>
                </a>
              ) : (
                <button
                  type='button'
                  onClick={() => emit('press')}
                  className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                >
                  {icon ? <AtomIcon name={icon} size={13} /> : null}
                  <span className='truncate'>{label}</span>
                </button>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
