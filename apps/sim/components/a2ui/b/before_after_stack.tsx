'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  animation,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  MotionStyles,
  num,
  pick,
  rec,
  text,
  useInView,
} from '../shared'

export default function BeforeAfterStack({ props, emit }: AtomProps<'before_after_stack'>) {
  const raw = rec(props)
  const beforeLabel = text(props.before_label, 'Traditional stack')
  const afterLabel = text(props.after_label, 'This approach')
  const resultText = pick(raw, 'result', 'after_text')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const delaySec = clamp(num(props.delay, 0.38), 0.08, 3)
  const delayMs = Math.round(delaySec * 1000)

  const rawItems = list(props.items ?? raw.before_items)
  const beforeItems: string[] = []
  const afterItems: string[] = []

  for (const item of rawItems) {
    if (typeof item === 'string') {
      if (item.trim()) beforeItems.push(item.trim())
    } else if (isRec(item)) {
      const kind = text(item.type).toLowerCase()
      const label = pick(item, 'text', 'label', 'title', 'name')
      if (!label) continue
      if (kind === 'after') afterItems.push(label)
      else beforeItems.push(label)
    }
  }

  const [ref, inView] = useInView<HTMLDivElement>(true)
  const [runId, setRunId] = useState(0)
  const [struckCount, setStruckCount] = useState(beforeItems.length)
  const [showAfter, setShowAfter] = useState(true)

  useEffect(() => {
    if (!inView || !beforeItems.length) {
      setStruckCount(beforeItems.length)
      setShowAfter(true)
      return
    }
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setStruckCount(beforeItems.length)
      setShowAfter(true)
      return
    }

    setStruckCount(0)
    setShowAfter(false)
    const timers: Array<ReturnType<typeof setTimeout>> = []
    for (let i = 0; i < beforeItems.length; i += 1) {
      timers.push(setTimeout(() => setStruckCount(i + 1), 250 + i * delayMs))
    }
    timers.push(setTimeout(() => setShowAfter(true), 250 + beforeItems.length * delayMs + 150))

    return () => {
      for (const timer of timers) clearTimeout(timer)
    }
  }, [inView, beforeItems.length, delayMs, runId])

  if (!beforeItems.length && !afterItems.length && !resultText) {
    return (
      <AtomCard>
        <EmptyNote>No comparison items provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      actions={
        beforeItems.length > 0 ? (
          <button
            type='button'
            onClick={() => {
              setRunId((n) => n + 1)
              emit('press')
            }}
            className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <RotateCcw className='size-3' />
            Replay
          </button>
        ) : undefined
      }
    >
      <MotionStyles />
      <div
        ref={ref}
        data-a2ui-motion
        className='flex flex-col items-stretch gap-3 sm:flex-row sm:items-center'
      >
        <div
          className='flex-1 rounded-xl border p-4'
          style={{
            background: 'var(--aurora-bad-bg)',
            borderColor: 'color-mix(in srgb, var(--aurora-bad-text) 28%, var(--aurora-line))',
          }}
        >
          <div className='mb-2.5 font-bold text-[11px] text-[var(--aurora-bad-text)] uppercase tracking-[0.08em]'>
            {beforeLabel}
          </div>
          <ul className='space-y-1.5'>
            {beforeItems.map((item, index) => {
              const struck = index < struckCount
              return (
                <li
                  key={`${item}-${index}`}
                  className='flex items-center gap-2 text-[13px] transition-all duration-300'
                  style={{
                    opacity: struck ? 0.42 : 1,
                    textDecoration: struck ? 'line-through' : 'none',
                    color: 'var(--aurora-text)',
                  }}
                >
                  <span aria-hidden className='text-[11px] text-[var(--aurora-bad-text)]'>
                    ▸
                  </span>
                  <span className='min-w-0 break-words'>{item}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <div
          aria-hidden
          className='flex shrink-0 items-center justify-center text-[var(--aurora-text3)]'
        >
          <ArrowRight className='size-5 rotate-90 sm:rotate-0' />
        </div>

        <div
          className='flex flex-1 flex-col justify-center rounded-xl border p-4 transition-opacity duration-500'
          style={{
            background: `color-mix(in srgb, ${accent} 10%, var(--aurora-glass2))`,
            borderColor: `color-mix(in srgb, ${accent} 34%, var(--aurora-line))`,
            opacity: showAfter ? 1 : 0.15,
            animation: showAfter ? animation('a2ui-fade-left', 450, 0) : undefined,
          }}
        >
          <div
            className='mb-2 text-center font-bold text-[11px] uppercase tracking-[0.08em]'
            style={{ color: accent }}
          >
            {afterLabel}
          </div>
          {afterItems.length ? (
            <ul className='space-y-1.5'>
              {afterItems.map((item, index) => (
                <li
                  key={`${item}-${index}`}
                  className='flex items-center gap-2 text-[13px] text-[var(--aurora-text)]'
                >
                  <Check className='size-3.5 shrink-0' style={{ color: accent }} />
                  <span className='min-w-0 break-words'>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {resultText ? (
            <div
              className='mt-1 text-center font-extrabold text-[24px] leading-tight tracking-[-0.02em]'
              style={{ color: accent }}
            >
              {resultText}
            </div>
          ) : null}
        </div>
      </div>
    </AtomCard>
  )
}
