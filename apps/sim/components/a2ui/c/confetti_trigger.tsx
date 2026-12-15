'use client'

import { useMemo, useState } from 'react'
import { cn } from '@sim/emcn'
import { PartyPopper, RotateCcw } from 'lucide-react'
import { type AtomProps, hash, type Rec, text } from '../shared'

const CONFETTI_COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899']

const CONFETTI_CSS = `
@keyframes a2ui-confetti-trigger-fall {
  0% { opacity: 1; transform: translate(0, 0) rotate(0deg); }
  100% { opacity: 0; transform: translate(var(--tx), var(--ty)) rotate(680deg); }
}
`

export default function ConfettiTrigger({ props, emit }: AtomProps<'confetti_trigger'>) {
  const raw = props as Rec
  const message = text(props.label ?? raw.text, 'Congratulations!')
  const rawTrigger = text(props.trigger ?? raw.button)
  const buttonLabel = !rawTrigger || rawTrigger.toLowerCase() === 'click' ? 'Celebrate' : rawTrigger

  const [fired, setFired] = useState(false)
  const [burstKey, setBurstKey] = useState(0)

  const pieces = useMemo(() => {
    const seed = hash(message + buttonLabel + burstKey)
    return Array.from({ length: 36 }, (_, i) => {
      const h = hash(`${seed}-${i}`)
      return {
        left: `${(h % 92) + 4}%`,
        tx: `${((h >> 3) % 160) - 80}px`,
        ty: `${90 + ((h >> 6) % 90)}px`,
        size: 6 + (h % 7),
        round: h % 2 === 0,
        delay: `${((h % 45) / 100).toFixed(2)}s`,
        duration: `${(0.85 + (h % 60) / 100).toFixed(2)}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      }
    })
  }, [message, buttonLabel, burstKey])

  const triggerBurst = () => {
    setFired(true)
    setBurstKey((k) => k + 1)
    emit('press')
  }

  return (
    <div
      data-a2ui-motion
      className={cn(
        'relative overflow-hidden rounded-2xl border p-7 text-center transition-colors duration-500',
        fired
          ? 'border-[var(--aurora-accent)]/40 bg-[image:var(--aurora-grad-primary)] text-white'
          : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
      )}
    >
      <style href='a2ui-confetti-trigger' precedence='default'>
        {CONFETTI_CSS}
      </style>

      {fired ? (
        <>
          <div
            key={burstKey}
            aria-hidden
            className='pointer-events-none absolute inset-0 overflow-hidden'
          >
            {pieces.map((p, idx) => (
              <span
                key={idx}
                className='absolute top-[18%]'
                style={
                  {
                    left: p.left,
                    width: p.size,
                    height: p.size,
                    background: p.color,
                    borderRadius: p.round ? '9999px' : '2px',
                    animation: `a2ui-confetti-trigger-fall ${p.duration} ease-in ${p.delay} both`,
                    '--tx': p.tx,
                    '--ty': p.ty,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className='relative z-10 flex flex-col items-center gap-3'>
            <div className='font-bold text-[19px] text-white tracking-[-0.01em]'>{message}</div>
            <button
              type='button'
              onClick={triggerBurst}
              className='inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-semibold text-[12px] text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
            >
              <RotateCcw className='size-3.5' aria-hidden />
              <span>Replay</span>
            </button>
          </div>
        </>
      ) : (
        <button
          type='button'
          onClick={triggerBurst}
          className='inline-flex items-center gap-2 rounded-xl bg-[image:var(--aurora-grad-primary)] px-6 py-2.5 font-semibold text-[14px] text-white shadow-sm transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2 active:scale-95'
        >
          <PartyPopper className='size-4' aria-hidden />
          <span>{buttonLabel}</span>
        </button>
      )}
    </div>
  )
}
