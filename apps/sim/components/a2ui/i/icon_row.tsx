'use client'

import { type AtomProps, clamp, color, itemsOf, length, num, pick } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function IconRow({ props }: AtomProps<'icon_row'>) {
  const items = itemsOf(props, 'items')
  if (!items.length) return null

  const iconSize = clamp(Math.round(num(props.icon_size, 18)), 14, 36)
  const defaultColor = color(props.color ?? props.accent, 'var(--aurora-accent)')
  const gap = length(props.gap, '12px')

  return (
    <div className='flex min-w-0 flex-wrap items-center' style={{ gap }}>
      {items.map((item, idx) => {
        const iconName = pick(item, 'name', 'icon') || 'check'
        const label = pick(item, 'label', 'text', 'title')
        const itemColor = color(item.color ?? item.accent, defaultColor)

        return (
          <div
            key={idx}
            className='inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1.5'
          >
            <span className='shrink-0' style={{ color: itemColor }}>
              <AtomIcon name={iconName} size={iconSize} />
            </span>
            {label ? (
              <span className='truncate font-medium text-[13px] text-[var(--aurora-text)]'>
                {label}
              </span>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
