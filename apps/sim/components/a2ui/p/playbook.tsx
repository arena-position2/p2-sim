'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  animation,
  cnTab,
  color,
  EmptyNote,
  isRec,
  list,
  MotionStyles,
  pick,
  type Rec,
  Rich,
  text,
  useAtomValue,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function Playbook({ props, bindings, emit, children }: AtomProps<'playbook'>) {
  const slides = list(props.slides).filter(isRec)
  const sharedBlocks = props.shared_blocks
  const transition = text(props.transition, 'fade').trim().toLowerCase()
  const raw = props as Rec
  const [active, setActive] = useAtomValue<number>(
    typeof raw.active === 'number' ? raw.active : undefined,
    bindings?.active,
    0
  )

  if (!slides.length && !hasBlocks(sharedBlocks) && !children) {
    return <EmptyNote>No slides in this playbook.</EmptyNote>
  }

  const total = slides.length
  const safeIndex = total ? Math.min(active, total - 1) : 0
  const current = total ? slides[safeIndex] : undefined

  const goTo = (idx: number) => {
    if (!total) return
    const clamped = Math.max(0, Math.min(total - 1, idx))
    if (clamped === safeIndex) return
    setActive(clamped)
    emit('change')
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-4' data-a2ui-motion>
      <MotionStyles />
      {hasBlocks(sharedBlocks) ? (
        <div className='flex min-w-0 flex-col gap-3'>
          <AtomBlocks blocks={sharedBlocks} />
        </div>
      ) : null}

      {current ? (
        <>
          <div
            key={safeIndex}
            data-a2ui-motion
            className='flex min-h-[140px] min-w-0 flex-col gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4 sm:p-5'
            style={{
              animation: animation(transition === 'slide' ? 'a2ui-fade-left' : 'a2ui-fade-in', 300),
            }}
          >
            {pick(current, 'title', 'heading') ? (
              <h3 className='font-bold text-[18px] text-[var(--aurora-text)] leading-snug'>
                {pick(current, 'title', 'heading')}
              </h3>
            ) : null}
            {pick(current, 'text', 'body', 'description') ? (
              <Rich
                value={pick(current, 'text', 'body', 'description')}
                className='text-[14px] text-[var(--aurora-text2)]'
              />
            ) : null}
            {hasBlocks(current.blocks) ? (
              <div className='flex min-w-0 flex-col gap-3'>
                <AtomBlocks blocks={current.blocks} />
              </div>
            ) : null}
          </div>

          <div className='flex flex-wrap items-center justify-between gap-2 border-[var(--aurora-line)] border-t pt-3'>
            <div
              className='flex flex-wrap items-center gap-1.5'
              role='tablist'
              aria-label='Playbook slides'
            >
              {slides.map((slide, idx) => {
                const label = pick(slide, 'label', 'title', 'id') || `Slide ${idx + 1}`
                const isSelected = idx === safeIndex
                const slideAccent = color(slide.accent, '')
                return (
                  <button
                    key={idx}
                    type='button'
                    role='tab'
                    aria-selected={isSelected}
                    onClick={() => goTo(idx)}
                    className={cnTab(isSelected)}
                    style={
                      isSelected && slideAccent
                        ? { borderColor: slideAccent, color: slideAccent }
                        : undefined
                    }
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            <div className='flex items-center gap-2'>
              <button
                type='button'
                disabled={safeIndex <= 0}
                onClick={() => goTo(safeIndex - 1)}
                aria-label='Previous slide'
                className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-45'
              >
                <ChevronLeft className='size-3.5' aria-hidden />
                <span>Prev</span>
              </button>
              <span className='font-mono text-[12px] text-[var(--aurora-text3)]'>
                {safeIndex + 1} / {total}
              </span>
              <button
                type='button'
                disabled={safeIndex >= total - 1}
                onClick={() => goTo(safeIndex + 1)}
                aria-label='Next slide'
                className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-45'
              >
                <span>Next</span>
                <ChevronRight className='size-3.5' aria-hidden />
              </button>
            </div>
          </div>
        </>
      ) : null}

      {children}
    </AtomCard>
  )
}
