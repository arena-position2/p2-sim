'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  pick,
  type Rec,
  rec,
  records,
  safeUrl,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

function SubmenuBranch({
  item,
  depth,
  onSelect,
}: {
  item: Rec
  depth: number
  onSelect: () => void
}) {
  const label = pick(item, 'label', 'title', 'name')
  const description = pick(item, 'description', 'subtitle', 'body')
  const icon = text(item.icon)
  const href = safeUrl(item.url ?? item.href)
  const children = records(item.children)
  const [open, setOpen] = useState(depth < 1)

  if (children.length > 0) {
    return (
      <div className='min-w-0 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]/60 p-2'>
        <button
          type='button'
          aria-expanded={open}
          onClick={() => {
            setOpen((prev) => !prev)
            onSelect()
          }}
          className='flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-1.5 py-1 text-left font-semibold text-[13px] text-[var(--aurora-text)] hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <span className='flex min-w-0 items-center gap-1.5'>
            {icon ? (
              <AtomIcon name={icon} size={14} className='text-[var(--aurora-accent)]' />
            ) : null}
            <span className='truncate'>{label}</span>
          </span>
          {open ? (
            <ChevronDown aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
          ) : (
            <ChevronRight aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
          )}
        </button>
        {description ? (
          <div className='px-1.5 pt-0.5 text-[12px] text-[var(--aurora-text2)]'>{description}</div>
        ) : null}
        {open ? (
          <div className='mt-2 flex flex-col gap-1 border-[var(--aurora-line2)] border-l pl-2.5'>
            {children.map((child, idx) => (
              <SubmenuBranch key={idx} item={child} depth={depth + 1} onSelect={onSelect} />
            ))}
          </div>
        ) : null}
      </div>
    )
  }

  const inner = (
    <div className='min-w-0'>
      <div className='flex items-center gap-1.5 font-medium text-[13px] text-[var(--aurora-text)]'>
        {icon ? <AtomIcon name={icon} size={14} className='text-[var(--aurora-accent)]' /> : null}
        <span className='truncate'>{label}</span>
      </div>
      {description ? (
        <div className='mt-0.5 text-[12px] text-[var(--aurora-text2)] leading-snug'>
          {description}
        </div>
      ) : null}
    </div>
  )

  const itemClass =
    'block w-full rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

  if (href && href !== '#') {
    const external = /^https:/i.test(href)
    return (
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        onClick={onSelect}
        className={itemClass}
      >
        {inner}
      </a>
    )
  }

  return (
    <button type='button' onClick={onSelect} className={`cursor-pointer ${itemClass}`}>
      {inner}
    </button>
  )
}

export default function NavigationMenu({ props, emit }: AtomProps<'navigation_menu'>) {
  const brand = text(props.brand)
  const brandUrl = safeUrl(props.brand_url)
  const items = itemsOf(props, 'items')
  const cta = rec(props.cta)
  const ctaLabel = pick(cta, 'label', 'title', 'text')
  const ctaUrl = safeUrl(cta.url ?? cta.href)

  const firstWithChildren = items.findIndex((item) => records(item.children).length > 0)
  const [openIndex, setOpenIndex] = useState<number>(firstWithChildren)

  if (!brand && !items.length && !ctaLabel) {
    return (
      <AtomCard as='nav'>
        <EmptyNote>No navigation items</EmptyNote>
      </AtomCard>
    )
  }

  const activeItem = openIndex >= 0 ? items[openIndex] : undefined
  const activeChildren = activeItem ? records(activeItem.children) : []

  return (
    <AtomCard as='nav' className='!p-0 overflow-hidden'>
      <div className='flex flex-wrap items-center gap-2 px-4 py-2.5'>
        {brand ? (
          brandUrl && brandUrl !== '#' ? (
            <a
              href={brandUrl}
              {...(/^https:/i.test(brandUrl)
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
              onClick={() => emit('press')}
              className='mr-3 font-bold text-[15px] text-[var(--aurora-text)] tracking-[-0.01em] hover:text-[var(--aurora-accent)]'
            >
              {brand}
            </a>
          ) : (
            <span className='mr-3 font-bold text-[15px] text-[var(--aurora-text)] tracking-[-0.01em]'>
              {brand}
            </span>
          )
        ) : null}

        <ul className='flex flex-wrap items-center gap-1'>
          {items.map((item, idx) => {
            const label = pick(item, 'label', 'title', 'name') || `Item ${idx + 1}`
            const icon = text(item.icon)
            const children = records(item.children)
            const href = safeUrl(item.url ?? item.href)
            const isOpen = openIndex === idx && children.length > 0

            if (children.length > 0) {
              return (
                <li key={idx}>
                  <button
                    type='button'
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenIndex(isOpen ? -1 : idx)
                      emit('select')
                    }}
                    className={
                      'inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ' +
                      (isOpen
                        ? 'bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                        : 'text-[var(--aurora-text2)] hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]')
                    }
                  >
                    {icon ? <AtomIcon name={icon} size={14} /> : null}
                    <span>{label}</span>
                    <ChevronDown
                      aria-hidden
                      className={`size-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </li>
              )
            }

            const linkClass =
              'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

            return (
              <li key={idx}>
                {href && href !== '#' ? (
                  <a
                    href={href}
                    {...(/^https:/i.test(href)
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    onClick={() => emit('press')}
                    className={linkClass}
                  >
                    {icon ? <AtomIcon name={icon} size={14} /> : null}
                    <span>{label}</span>
                  </a>
                ) : (
                  <button
                    type='button'
                    onClick={() => emit('press')}
                    className={`cursor-pointer ${linkClass}`}
                  >
                    {icon ? <AtomIcon name={icon} size={14} /> : null}
                    <span>{label}</span>
                  </button>
                )}
              </li>
            )
          })}
        </ul>

        {ctaLabel ? (
          <div className='ml-auto'>
            <ActionLink
              label={ctaLabel}
              href={ctaUrl}
              onClick={() => emit('press')}
              variant='primary'
              className='!px-3.5 !py-1.5 !text-[12px]'
            />
          </div>
        ) : null}
      </div>

      {activeItem && activeChildren.length > 0 ? (
        <div className='border-[var(--aurora-line)] border-t bg-[var(--aurora-inset)]/60 px-4 py-3'>
          <div className='mb-2 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            {pick(activeItem, 'label', 'title', 'name')}
          </div>
          <div className='grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3'>
            {activeChildren.map((child, cIdx) => (
              <SubmenuBranch key={cIdx} item={child} depth={0} onSelect={() => emit('press')} />
            ))}
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
