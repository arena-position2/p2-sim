'use client'

import { useId, useState } from 'react'
import { cn } from '@sim/emcn'
import { ChevronDown } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, itemsOf, pick, Rich } from '../shared'

export default function FaqAccordion({ props, emit }: AtomProps<'faq_accordion'>) {
  const items = itemsOf(props, 'items', 'questions', 'faqs')
  const title = pick(props, 'title', 'heading', 'label')
  const subtitle = pick(props, 'subtitle', 'description')
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set())
  const baseId = useId()

  const toggle = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
    emit('change')
  }

  if (!items.length) {
    return (
      <AtomCard title={title || undefined} subtitle={subtitle || undefined}>
        <EmptyNote>No questions provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      subtitle={subtitle || undefined}
      bodyClassName='divide-y divide-[var(--aurora-line)]'
    >
      {items.map((item, index) => {
        const question =
          pick(item, 'question', 'q', 'title', 'label', 'name') || `Question ${index + 1}`
        const answer = pick(item, 'answer', 'a', 'text', 'body', 'description', 'content')
        const isOpen = openIndices.has(index)
        const buttonId = `${baseId}-q-${index}`
        const panelId = `${baseId}-a-${index}`

        return (
          <div key={index} className='first:pt-0 last:pb-0'>
            <button
              id={buttonId}
              type='button'
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(index)}
              className='flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg py-3 text-left font-semibold text-[14px] text-[var(--aurora-text)] transition-colors hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <span className='min-w-0 flex-1'>{question}</span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200',
                  isOpen && 'rotate-180 text-[var(--aurora-accent)]'
                )}
              />
            </button>
            {isOpen ? (
              <div
                id={panelId}
                role='region'
                aria-labelledby={buttonId}
                className='pb-3.5 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
              >
                {answer ? (
                  <Rich value={answer} className='text-[13px] text-[var(--aurora-text2)]' />
                ) : (
                  <span className='text-[var(--aurora-text3)]'>No answer provided.</span>
                )}
              </div>
            ) : null}
          </div>
        )
      })}
    </AtomCard>
  )
}
