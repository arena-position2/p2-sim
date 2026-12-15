'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  pick,
  Rich,
  rec,
  seriesColor,
} from '../shared'

const ANGLES = [0, -2.5, -4.5, -6.5]
const OFFSETS = [0, 7, 14, 21]

export default function CardStack({ props, emit }: AtomProps<'card_stack'>) {
  const cards = itemsOf(rec(props), 'cards').slice(0, 4)
  const [frontIndex, setFrontIndex] = useState(0)

  if (cards.length === 0) {
    return <EmptyNote>No cards in stack.</EmptyNote>
  }

  const cardHeight = Math.round(clamp(num(props.height, 168), 110, 360))
  const bg = props.background ? color(props.background, 'var(--aurora-card)') : 'var(--aurora-card)'
  const borderColor = props.border_color
    ? color(props.border_color, 'var(--aurora-line)')
    : 'var(--aurora-line)'
  const n = cards.length
  const active = ((frontIndex % n) + n) % n

  const ordered = Array.from({ length: n }, (_, pos) => {
    const cardIdx = (active + pos) % n
    return { pos, cardIdx, card: cards[cardIdx] }
  })

  const step = (delta: number) => {
    setFrontIndex((prev) => (prev + delta + n) % n)
    emit('change')
  }

  return (
    <div className='min-w-0 px-2 pt-2'>
      <div className='relative' style={{ height: cardHeight + (n - 1) * 7 + 8 }}>
        {[...ordered].reverse().map(({ pos, cardIdx, card }) => {
          const isFront = pos === 0
          const angle = ANGLES[pos] ?? -6.5
          const offset = OFFSETS[pos] ?? 21
          const opacity = isFront ? 1 : Math.max(0.45, 1 - pos * 0.2)
          const accent = color(card.accent, seriesColor(cardIdx))
          const title = pick(card, 'title', 'label', 'name')
          const body = pick(card, 'body', 'text', 'description')

          return (
            <div
              key={cardIdx}
              onClick={isFront && n > 1 ? () => step(1) : undefined}
              className={`aurora-g absolute inset-x-0 top-0 flex flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${
                isFront && n > 1 ? 'cursor-pointer' : ''
              }`}
              style={{
                height: cardHeight,
                background: bg,
                borderColor,
                transform: `rotate(${angle}deg) translateY(${offset}px)`,
                zIndex: n - pos,
                opacity,
              }}
            >
              <div className='min-w-0'>
                <div className='mb-2.5 h-[3px] w-7 rounded-full' style={{ background: accent }} />
                {title ? (
                  <h3 className='truncate font-semibold text-[15px] text-[var(--aurora-text)]'>
                    {title}
                  </h3>
                ) : null}
                {body ? (
                  <div className='mt-1.5 line-clamp-3 text-[13px] text-[var(--aurora-text2)]'>
                    <Rich
                      value={body}
                      className='text-[13px] text-[var(--aurora-text2)] leading-5'
                    />
                  </div>
                ) : null}
              </div>

              {isFront && n > 1 ? (
                <div className='flex items-center justify-between pt-2 text-[11px] text-[var(--aurora-text3)]'>
                  <span className='font-mono'>
                    {active + 1} / {n}
                  </span>
                  <div className='flex items-center gap-1' onClick={(e) => e.stopPropagation()}>
                    <button
                      type='button'
                      aria-label='Previous card'
                      onClick={() => step(-1)}
                      className='inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                    >
                      <ChevronLeft className='size-3.5' />
                    </button>
                    <button
                      type='button'
                      aria-label='Next card'
                      onClick={() => step(1)}
                      className='inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                    >
                      <ChevronRight className='size-3.5' />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
