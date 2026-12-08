'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { AtomCard, type AtomProps, color, EmptyNote, itemsOf, pick, Rich, text } from '../shared'

export default function BrevetTimeline({ props, emit }: AtomProps<'brevet_timeline'>) {
  const title = text(props.title)
  const events = itemsOf(props, 'events')
  const accent = color(props.accent, 'var(--aurora-c2)')
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0]))

  if (!events.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No timeline events provided.</EmptyNote>
      </AtomCard>
    )
  }

  const toggle = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
    emit('press')
  }

  const allOpen = openIndices.size === events.length

  return (
    <AtomCard
      eyebrow={title || undefined}
      actions={
        events.length > 1 ? (
          <button
            type='button'
            onClick={() => {
              setOpenIndices(allOpen ? new Set() : new Set(events.map((_, i) => i)))
              emit('press')
            }}
            className='cursor-pointer rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
        ) : undefined
      }
    >
      <ol className='relative space-y-3'>
        <span
          aria-hidden
          className='pointer-events-none absolute top-3 bottom-3 left-[27px] w-0.5 rounded-full'
          style={{ background: `linear-gradient(to bottom, ${accent}, transparent)` }}
        />
        {events.map((event, index) => {
          const date = pick(event, 'date', 'year', 'period') || String(index + 1)
          const heading = pick(event, 'title', 'label', 'name') || `Event ${index + 1}`
          const desc = pick(event, 'desc', 'body', 'description', 'text')
          const isOpen = openIndices.has(index)

          return (
            <li key={`${date}-${index}`} className='relative flex items-start gap-3'>
              <span
                className='relative z-10 mt-1.5 w-[56px] shrink-0 truncate rounded-md px-1.5 py-1 text-center font-bold font-mono text-[11px] text-white shadow-sm'
                style={{ background: accent }}
                title={date}
              >
                {date}
              </span>
              <div
                className='min-w-0 flex-1 rounded-xl border transition-colors'
                style={{
                  background: 'var(--aurora-glass2)',
                  borderColor: isOpen
                    ? `color-mix(in srgb, ${accent} 40%, var(--aurora-line))`
                    : 'var(--aurora-line)',
                }}
              >
                <button
                  type='button'
                  aria-expanded={isOpen}
                  onClick={() => toggle(index)}
                  className='flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                >
                  <span className='min-w-0 font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
                    {heading}
                  </span>
                  {desc ? (
                    <ChevronDown
                      aria-hidden
                      className={`size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  ) : null}
                </button>
                {desc && isOpen ? (
                  <div className='border-[var(--aurora-line)] border-t px-3.5 py-2.5'>
                    <Rich
                      value={desc}
                      className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                    />
                  </div>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
