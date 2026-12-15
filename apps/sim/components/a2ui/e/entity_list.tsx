'use client'

import { ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  rec,
  safeUrl,
  text,
  toneOf,
} from '../shared'
import { AtomIcon } from '../shared/icon'

const TYPE_TONE: Record<string, 'accent' | 'info' | 'success' | 'warning' | 'neutral'> = {
  person: 'accent',
  organization: 'info',
  location: 'success',
  product: 'warning',
  event: 'accent',
}

export default function EntityList({ props, emit }: AtomProps<'entity_list'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading')
  const items = itemsOf(raw, 'items', 'entities').slice(0, 200)

  return (
    <AtomCard
      title={title || undefined}
      actions={items.length > 0 ? <Pill tone='neutral'>{items.length}</Pill> : undefined}
    >
      {items.length === 0 ? (
        <EmptyNote>No entities to display.</EmptyNote>
      ) : (
        <ul className='divide-y divide-[var(--aurora-line)]'>
          {items.map((item, index) => {
            const name = pick(item, 'name', 'label', 'title') || `Entity ${index + 1}`
            const subtitle = pick(item, 'subtitle', 'description')
            const icon = text(item.icon)
            const itemType = text(item.type).toLowerCase()
            const status = text(item.status)
            const meta = text(item.meta)
            const href = safeUrl(item.link ?? item.url ?? item.href)

            const content = (
              <>
                {icon ? (
                  <span className='inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-accent)]'>
                    <AtomIcon name={icon} size={18} />
                  </span>
                ) : (
                  <Avatar name={name} src={item.avatar_url ?? item.avatar} size={36} />
                )}

                <div className='min-w-0 flex-1'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
                      {name}
                    </span>
                    {itemType ? (
                      <Pill tone={TYPE_TONE[itemType] ?? 'neutral'}>{itemType}</Pill>
                    ) : null}
                  </div>
                  {subtitle ? (
                    <div className='mt-0.5 truncate text-[12px] text-[var(--aurora-text2)]'>
                      {subtitle}
                    </div>
                  ) : null}
                </div>

                <div className='flex shrink-0 flex-wrap items-center justify-end gap-2'>
                  {status ? (
                    <Pill tone={toneOf(status)} dot>
                      {status}
                    </Pill>
                  ) : null}
                  {meta ? (
                    <span className='font-mono text-[12px] text-[var(--aurora-text3)]'>{meta}</span>
                  ) : null}
                  {href && href !== '#' ? (
                    <ExternalLink className='size-3.5 text-[var(--aurora-text3)]' />
                  ) : null}
                </div>
              </>
            )

            return (
              <li key={index} className='first:pt-0 last:pb-0'>
                {href && href !== '#' ? (
                  <a
                    href={href}
                    target={/^https:/i.test(href) ? '_blank' : undefined}
                    rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
                    onClick={() => emit('press')}
                    className='flex min-w-0 items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    {content}
                  </a>
                ) : (
                  <div className='flex min-w-0 items-center gap-3 px-2 py-2.5'>{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
