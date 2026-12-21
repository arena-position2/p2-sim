'use client'

import { Check } from 'lucide-react'
import {
  type AtomProps,
  bool,
  clamp,
  EmptyNote,
  num,
  pick,
  records,
  text,
  useAtomValue,
} from '../shared'

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4',
}

export default function LensGrid({ props, emit, bindings }: AtomProps<'lens_grid'>) {
  const options = records(props.options)
  const cols = clamp(Math.round(num(props.columns, 2)), 1, 4)
  const gap = clamp(Math.round(num(props.gap, 10)), 4, 32)

  const defaultSelected = (() => {
    const explicit = text(props.selected)
    if (explicit) return explicit
    const marked = options.find((o) => bool(o.selected, false))
    if (marked) return pick(marked, 'value', 'id', 'label')
    return options[0] ? pick(options[0], 'value', 'id', 'label') : ''
  })()

  const [selected, setSelected] = useAtomValue<string>(
    props.selected ?? undefined,
    bindings?.selected,
    defaultSelected
  )

  if (!options.length) {
    return <EmptyNote>No options configured.</EmptyNote>
  }

  return (
    <div
      role='radiogroup'
      aria-label={text(props.target, 'Options')}
      className={`grid ${GRID_COLS[cols] ?? GRID_COLS[2]}`}
      style={{ gap }}
    >
      {options.map((opt, idx) => {
        const value = pick(opt, 'value', 'id', 'label') || `opt-${idx}`
        const label = pick(opt, 'label', 'title', 'name', 'value') || `Option ${idx + 1}`
        const caption = pick(opt, 'caption', 'description', 'subtitle', 'text')
        const isSelected = value === selected

        return (
          <button
            key={`${value}-${idx}`}
            type='button'
            role='radio'
            aria-checked={isSelected}
            onClick={() => {
              setSelected(value)
              emit('change')
              emit('select')
            }}
            className={`group flex min-w-0 cursor-pointer items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
              isSelected
                ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] shadow-sm'
                : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:border-[var(--aurora-line2)]'
            }`}
          >
            <div className='min-w-0 flex-1'>
              <div className='font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
                {label}
              </div>
              {caption ? (
                <div className='mt-0.5 text-[12px] text-[var(--aurora-text2)] leading-relaxed'>
                  {caption}
                </div>
              ) : null}
            </div>
            <span
              aria-hidden
              className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                isSelected
                  ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent)] text-white'
                  : 'border-[var(--aurora-line2)] bg-transparent text-transparent'
              }`}
            >
              <Check className='size-3' strokeWidth={2.75} />
            </span>
          </button>
        )
      })}
    </div>
  )
}
