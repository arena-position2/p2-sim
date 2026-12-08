'use client'

import { useId, useState } from 'react'
import { cn } from '@sim/emcn'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  length,
  num,
  pick,
  Rich,
  records,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function ContentTabs({ props, children, emit }: AtomProps<'content_tabs'>) {
  const id = useId()
  const tabs = records(props.tabs)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const initialIndex = tabs.length
    ? clamp(Math.floor(num(props.default_index, 0)), 0, tabs.length - 1)
    : 0
  const [active, setActive] = useState(initialIndex)

  if (!tabs.length && !children) {
    return (
      <AtomCard>
        <EmptyNote>No tabs configured.</EmptyNote>
      </AtomCard>
    )
  }

  const safeActive = tabs.length ? Math.min(active, tabs.length - 1) : 0
  const current = tabs[safeActive]
  const maxWidth = current ? length(current.max_width) : undefined

  return (
    <AtomCard bodyClassName='flex flex-col gap-4'>
      {tabs.length ? (
        <>
          <div role='tablist' className='flex flex-wrap gap-1 border-[var(--aurora-line)] border-b'>
            {tabs.map((tab, index) => {
              const isSelected = index === safeActive
              const tabLabel = pick(tab, 'label', 'title', 'name') || `Tab ${index + 1}`
              return (
                <button
                  key={index}
                  type='button'
                  role='tab'
                  id={`${id}-tab-${index}`}
                  aria-selected={isSelected}
                  aria-controls={`${id}-panel`}
                  onClick={() => {
                    setActive(index)
                    emit('change')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault()
                      const next = (index + 1) % tabs.length
                      setActive(next)
                      emit('change')
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault()
                      const prev = (index - 1 + tabs.length) % tabs.length
                      setActive(prev)
                      emit('change')
                    }
                  }}
                  style={isSelected ? { borderBottomColor: accent, color: accent } : undefined}
                  className={cn(
                    '-mb-px border-b-2 px-3.5 py-2 font-semibold text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
                    isSelected
                      ? 'border-[var(--aurora-accent)]'
                      : 'border-transparent text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
                  )}
                >
                  {tabLabel}
                </button>
              )
            })}
          </div>

          {current ? (
            <div
              role='tabpanel'
              id={`${id}-panel`}
              aria-labelledby={`${id}-tab-${safeActive}`}
              className='flex min-w-0 flex-col gap-3'
              style={maxWidth ? { maxWidth, marginInline: 'auto', width: '100%' } : undefined}
            >
              {hasBlocks(current.blocks) ? (
                <AtomBlocks blocks={current.blocks} />
              ) : Array.isArray(current.blocks) && current.blocks.length ? (
                <AtomBlocks blocks={current.blocks} />
              ) : (
                <Rich value={pick(current, 'content', 'body', 'text')} />
              )}
            </div>
          ) : null}
        </>
      ) : null}
      {children}
    </AtomCard>
  )
}
