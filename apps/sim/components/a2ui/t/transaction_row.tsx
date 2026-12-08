'use client'

import { cn } from '@sim/emcn'
import { type AtomProps, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function TransactionRow({ props, emit }: AtomProps<'transaction_row'>) {
  const merchant = text(props.merchant, 'Transaction')
  const category = text(props.category)
  const date = text(props.date)
  const amount = text(props.amount)
  const icon = text(props.icon, 'shopping-bag')
  const status = text(props.status)
  const credit = amount.trim().startsWith('+')
  const detail = [category, date].filter(Boolean).join(' · ')

  return (
    <button
      type='button'
      onClick={() => emit('select')}
      className='flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
    >
      <span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-glass2)] text-[var(--aurora-text2)]'>
        <AtomIcon name={icon} size={18} />
      </span>
      <span className='min-w-0 flex-1'>
        <span className='block truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
          {merchant}
        </span>
        {detail ? (
          <span className='block truncate text-[12px] text-[var(--aurora-text3)]'>{detail}</span>
        ) : null}
      </span>
      <span className='shrink-0 text-right'>
        <span
          className={cn(
            'block font-semibold text-[14px] tabular-nums',
            credit ? 'text-[var(--aurora-done)]' : 'text-[var(--aurora-text)]'
          )}
        >
          {amount}
        </span>
        {status ? (
          <span className='block text-[11px] text-[var(--aurora-warn-text)]'>{status}</span>
        ) : null}
      </span>
    </button>
  )
}
