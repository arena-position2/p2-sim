'use client'

import { Minus, Plus } from 'lucide-react'
import { type AtomProps, clamp, num, optNum, text, useAtomValue } from '../shared'

const stepButton =
  'inline-flex size-10 cursor-pointer items-center justify-center text-[var(--aurora-text)] hover:bg-[var(--aurora-glass3)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aurora-accent)]'

export default function QuantityStepper({ props, emit, bindings }: AtomProps<'quantity_stepper'>) {
  const label = text(props.label)
  const min = Math.max(1, Math.round(num(props.min, 1)))
  const max = Math.max(min, Math.round(num(props.max, 99)))
  const initial = clamp(Math.round(optNum(props.value) ?? min), min, max)
  const [value, setValue] = useAtomValue<number>(optNum(props.value), bindings?.value, initial)

  const current = clamp(Math.round(num(value, min)), min, max)
  const set = (next: number) => {
    setValue(clamp(next, min, max))
    emit('change')
  }

  return (
    <div className='flex min-w-0 flex-col gap-1.5'>
      {label ? (
        <div className='font-medium text-[13px] text-[var(--aurora-text2)]'>{label}</div>
      ) : null}
      <div className='inline-flex h-10 w-fit items-stretch overflow-hidden rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'>
        <button
          type='button'
          aria-label='Decrease quantity'
          className={stepButton}
          disabled={current <= min}
          onClick={() => set(current - 1)}
        >
          <Minus aria-hidden className='size-4' />
        </button>
        <span className='flex w-10 items-center justify-center font-semibold text-[14px] text-[var(--aurora-text)] tabular-nums'>
          {current}
        </span>
        <button
          type='button'
          aria-label='Increase quantity'
          className={stepButton}
          disabled={current >= max}
          onClick={() => set(current + 1)}
        >
          <Plus aria-hidden className='size-4' />
        </button>
      </div>
    </div>
  )
}
