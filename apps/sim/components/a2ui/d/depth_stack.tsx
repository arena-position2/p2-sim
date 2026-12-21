'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type AtomProps, clamp, EmptyNote, itemsOf, optNum, pick, Rich } from '../shared'

export default function DepthStack({ props, emit }: AtomProps<'depth_stack'>) {
  const allCards = itemsOf(props, 'cards', 'items')
  const maxCount = optNum(props.count)
  const limit =
    maxCount === undefined ? Math.min(50, allCards.length) : clamp(Math.floor(maxCount), 1, 50)
  const cards = allCards.slice(0, limit)

  const [active, setActive] = useState(0)

  if (!cards.length) return <EmptyNote>No cards supplied.</EmptyNote>

  const safeActive = active % cards.length
  const visibleDepth = Math.min(4, cards.length)
  const ordered = Array.from({ length: visibleDepth }, (_, offset) => {
    const cardIndex = (safeActive + offset) % cards.length
    return { card: cards[cardIndex], cardIndex, offset }
  })

  const step = (delta: number) => {
    setActive((prev) => (prev + delta + cards.length) % cards.length)
    emit('change')
  }

  return (
    <div className='flex min-w-0 flex-col gap-3'>
      <div className='relative' style={{ paddingBottom: `${(visibleDepth - 1) * 14}px` }}>
        {ordered
          .slice()
          .reverse()
          .map(({ card, cardIndex, offset }) => {
            const title = pick(card, 'title', 'label', 'name')
            const body = pick(card, 'text', 'body', 'description')
            const scale = Math.max(0.84, 1 - offset * 0.04)
            const opacity = Math.max(0.35, 1 - offset * 0.22)
            const isFront = offset === 0
            return (
              <div
                key={`${cardIndex}-${offset}`}
                onClick={isFront && cards.length > 1 ? () => step(1) : undefined}
                className={`aurora-g rounded-2xl border border-[var(--aurora-line2)] p-5 transition-all duration-300 ${
                  isFront
                    ? 'relative cursor-pointer'
                    : 'pointer-events-none absolute inset-x-0 top-0'
                }`}
                style={{
                  transform: `translateY(${offset * 14}px) scale(${scale})`,
                  transformOrigin: 'top center',
                  opacity,
                  zIndex: visibleDepth - offset,
                }}
              >
                {title ? (
                  <div className='font-semibold text-[15px] text-[var(--aurora-text)]'>{title}</div>
                ) : null}
                {body ? (
                  <Rich value={body} className='mt-1.5 text-[13px] text-[var(--aurora-text2)]' />
                ) : null}
              </div>
            )
          })}
      </div>

      {cards.length > 1 ? (
        <div className='flex items-center justify-between gap-2 px-1 text-[12px] text-[var(--aurora-text3)]'>
          <span>
            {safeActive + 1} / {cards.length}
            {allCards.length > cards.length ? ` (${allCards.length} total)` : ''}
          </span>
          <div className='flex items-center gap-1.5'>
            <button
              type='button'
              aria-label='Previous card'
              onClick={() => step(-1)}
              className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <ChevronLeft className='size-3.5' />
            </button>
            <button
              type='button'
              aria-label='Next card'
              onClick={() => step(1)}
              className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <ChevronRight className='size-3.5' />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
