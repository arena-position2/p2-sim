'use client'

import { useState } from 'react'
import { cn } from '@sim/emcn'
import { Check } from 'lucide-react'
import { type AtomProps, bool, num, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function RideOption({ props, emit }: AtomProps<'ride_option'>) {
  const name = text(props.name, 'Ride')
  const icon = text(props.icon, 'car')
  const capacity = Math.round(num(props.capacity, 0))
  const eta = text(props.eta)
  const price = text(props.price)
  const note = text(props.note)
  const [selected, setSelected] = useState(bool(props.selected, false))
  const detail = [eta ? `${eta} away` : '', note].filter(Boolean).join(' · ')

  return (
    <button
      type='button'
      aria-pressed={selected}
      onClick={() => {
        setSelected(true)
        emit('select')
      }}
      className={cn(
        'aurora-g !p-3 flex w-full min-w-0 cursor-pointer items-center gap-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
        selected && 'ring-2 ring-[var(--aurora-accent)]'
      )}
    >
      <span className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'>
        <AtomIcon name={icon} size={22} />
      </span>
      <span className='min-w-0 flex-1'>
        <span className='flex items-center gap-2 font-semibold text-[14px] text-[var(--aurora-text)]'>
          {name}
          {capacity > 0 ? (
            <span className='font-normal text-[12px] text-[var(--aurora-text3)]'>
              {capacity} seats
            </span>
          ) : null}
        </span>
        {detail ? (
          <span className='block truncate text-[12px] text-[var(--aurora-text3)]'>{detail}</span>
        ) : null}
      </span>
      {price ? (
        <span className='shrink-0 font-bold text-[15px] text-[var(--aurora-text)] tabular-nums'>
          {price}
        </span>
      ) : null}
      {selected ? (
        <Check aria-hidden className='size-4 shrink-0 text-[var(--aurora-accent)]' />
      ) : null}
    </button>
  )
}
