'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { type AtomProps, bool, TONE, text, toneOf } from '../shared'

export default function BalanceHeader({ props, emit }: AtomProps<'balance_header'>) {
  const label = text(props.label, 'Balance')
  const amount = text(props.amount, '—')
  const currency = text(props.currency)
  const change = text(props.change)
  const tone = toneOf(props.change_tone, change.trim().startsWith('-') ? 'error' : 'success')
  const [hidden, setHidden] = useState(bool(props.hidden, false))

  return (
    <section className='aurora-g min-w-0'>
      <div className='flex items-center justify-between gap-3'>
        <span className='font-medium text-[12px] text-[var(--aurora-text3)]'>{label}</span>
        <button
          type='button'
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
          aria-pressed={hidden}
          onClick={() => {
            setHidden(!hidden)
            emit('toggle_hidden')
          }}
          className='inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[var(--aurora-text3)] hover:bg-[var(--aurora-glass2)]'
        >
          {hidden ? (
            <EyeOff aria-hidden className='size-4' />
          ) : (
            <Eye aria-hidden className='size-4' />
          )}
        </button>
      </div>
      <div className='mt-1 flex items-baseline gap-2 font-bold text-[30px] text-[var(--aurora-text)] tabular-nums tracking-[-0.03em]'>
        <span>{hidden ? '••••••' : amount}</span>
        {currency && !hidden ? (
          <span className='font-semibold text-[14px] text-[var(--aurora-text3)]'>{currency}</span>
        ) : null}
      </div>
      {change ? (
        <div className={`mt-1 font-semibold text-[13px] ${TONE[tone].text}`}>{change}</div>
      ) : null}
    </section>
  )
}
