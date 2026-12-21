'use client'

import { type AtomProps, brandColorFor, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function CategoryTile({ props, emit }: AtomProps<'category_tile'>) {
  const label = text(props.label, 'Category')
  const count = text(props.count)
  const countLabel = !count
    ? ''
    : /^\d/.test(count) && !/product/i.test(count)
      ? `${count} products`
      : count
  const icon = text(props.icon, 'layout-grid')
  const tone = brandColorFor(label)
  const category = text(props.category)
  const active = Boolean(category) && text(props.current) === category

  return (
    <button
      type='button'
      aria-pressed={category ? active : undefined}
      onClick={() => emit('press')}
      className={`aurora-g flex h-full w-full min-w-0 cursor-pointer flex-col items-start gap-3 p-4 text-left transition-colors hover:bg-[var(--aurora-glass3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-c1)] ${
        active ? 'ring-2 ring-[var(--aurora-accent)]' : ''
      }`}
    >
      <span
        className='inline-flex size-10 items-center justify-center rounded-xl border border-[var(--aurora-line)]'
        style={{ color: tone, background: `color-mix(in srgb, ${tone} 18%, transparent)` }}
      >
        <AtomIcon name={icon} size={18} />
      </span>
      <span className='min-w-0'>
        <span className='block truncate font-semibold text-[15px] text-[var(--aurora-text)]'>
          {label}
        </span>
        {countLabel ? (
          <span className='mt-0.5 block text-[12px] text-[var(--aurora-text3)]'>{countLabel}</span>
        ) : null}
      </span>
    </button>
  )
}
