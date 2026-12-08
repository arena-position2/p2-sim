'use client'

import { useState } from 'react'
import { Hand } from 'lucide-react'
import { AtomCard, type AtomProps, color, num, rec, text } from '../shared'

export default function RaiseHand({ props, emit }: AtomProps<'raise_hand'>) {
  const raw = rec(props)
  const question = text(props.question, 'Raise your hand')
  const label = text(props.label, 'Raise hand')
  const accent = color(props.accent)
  const initialCount = Math.max(0, Math.round(num(raw.count, 0)))

  const [raised, setRaised] = useState(false)
  const count = initialCount + (raised ? 1 : 0)

  const toggle = () => {
    setRaised((prev) => !prev)
    emit('press')
  }

  return (
    <AtomCard bodyClassName='flex flex-col items-center gap-4 py-3 text-center'>
      <div className='font-semibold text-[15px] text-[var(--aurora-text)]'>{question}</div>

      <button
        type='button'
        aria-pressed={raised}
        onClick={toggle}
        className='hover:-translate-y-0.5 inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 px-6 py-3 font-semibold text-[16px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        style={{
          borderColor: raised ? accent : 'var(--aurora-line2)',
          background: raised
            ? `color-mix(in srgb, ${accent} 14%, transparent)`
            : 'var(--aurora-glass2)',
          color: raised ? accent : 'var(--aurora-text)',
        }}
      >
        <Hand aria-hidden className='size-5 shrink-0' />
        <span>{label}</span>
      </button>

      <div>
        <div
          className='font-extrabold text-[30px] leading-none tracking-[-0.03em]'
          style={{ color: accent }}
        >
          {count}
        </div>
        <div className='mt-1 text-[12px] text-[var(--aurora-text3)]'>
          {count === 1 ? 'hand raised' : 'hands raised'}
        </div>
      </div>
    </AtomCard>
  )
}
