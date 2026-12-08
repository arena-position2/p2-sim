'use client'

import { ArrowRight, Hash } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, itemsOf, pick, rec, safeUrl, text } from '../shared'

function toSlugAnchor(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug ? `#${slug}` : '#'
}

function resolveAnchorHref(item: Record<string, unknown>, label: string): string {
  const url = safeUrl(item.url ?? item.href)
  if (url) return url
  const targetId = text(item.target_id).trim().replace(/^#/, '')
  if (targetId && /^[a-zA-Z0-9_-]+$/.test(targetId)) return `#${targetId}`
  return toSlugAnchor(label)
}

export default function AnchorList({ props, emit }: AtomProps<'anchor_list'>) {
  const raw = rec(props)
  const entries = itemsOf(raw, 'anchors', 'items', 'links')
  const title = pick(raw, 'title', 'label')

  return (
    <AtomCard as='nav' title={title || undefined} eyebrow={!title ? 'On this page' : undefined}>
      {entries.length === 0 ? (
        <EmptyNote>No anchor links.</EmptyNote>
      ) : (
        <ul className='flex flex-col gap-1'>
          {entries.map((entry, index) => {
            const label = pick(entry, 'label', 'text', 'title', 'name')
            if (!label) return null
            const href = resolveAnchorHref(entry, label)
            const external = /^https:/i.test(href)
            const isHash = href.startsWith('#')

            return (
              <li key={index}>
                <a
                  href={href}
                  onClick={() => emit('press')}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className='group flex items-center gap-2 rounded-xl px-2.5 py-2 font-medium text-[13px] text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                >
                  {isHash ? (
                    <Hash
                      className='size-3.5 shrink-0 text-[var(--aurora-text3)] group-hover:text-[var(--aurora-accent)]'
                      aria-hidden
                    />
                  ) : (
                    <ArrowRight
                      className='size-3.5 shrink-0 text-[var(--aurora-text3)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--aurora-accent)]'
                      aria-hidden
                    />
                  )}
                  <span className='min-w-0 truncate'>{label}</span>
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
