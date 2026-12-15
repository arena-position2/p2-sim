'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type AtomProps, num, text, useAtomValue } from '../shared'

export default function BranchPicker({ props, emit, bindings }: AtomProps<'branch_picker'>) {
  const count = Math.max(1, Math.round(num(props.count, 1)))
  const [stored, setIndex] = useAtomValue<number>(props.index ?? undefined, bindings?.index, 1)
  const index = Math.min(count, Math.max(1, Math.round(num(stored, 1))))
  const label = text(props.label, 'Response version')

  const move = (next: number) => {
    setIndex(next)
    emit('change')
  }

  const buttonClass =
    'inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-selected)] hover:text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div
      role='group'
      aria-label={label}
      className='inline-flex items-center gap-1 font-medium text-[12px] text-[var(--aurora-text2)]'
    >
      <button
        type='button'
        aria-label='Previous version'
        disabled={index <= 1}
        onClick={() => move(index - 1)}
        className={buttonClass}
      >
        <ChevronLeft aria-hidden className='size-3.5' />
      </button>
      <span aria-live='polite' className='min-w-[3.5rem] text-center tabular-nums'>
        {index} of {count}
      </span>
      <button
        type='button'
        aria-label='Next version'
        disabled={index >= count}
        onClick={() => move(index + 1)}
        className={buttonClass}
      >
        <ChevronRight aria-hidden className='size-3.5' />
      </button>
    </div>
  )
}
