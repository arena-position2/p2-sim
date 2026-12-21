'use client'

import { AtomCard, type AtomProps, color, EmptyNote, itemsOf, pick, Rich, text } from '../shared'
import { AtomIcon } from '../shared/icon'

const SIZE_MAP = {
  sm: { box: 28, icon: 14, label: 'text-[13px]', body: 'text-[13px]' },
  md: { box: 36, icon: 18, label: 'text-[14px]', body: 'text-[13px]' },
  lg: { box: 44, icon: 22, label: 'text-[15px]', body: 'text-[14px]' },
} as const

export default function IconList({ props }: AtomProps<'icon_list'>) {
  const title = text(props.title)
  const items = itemsOf(props, 'items')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const sizeKey = text(props.size, 'md').toLowerCase()
  const sz = sizeKey === 'sm' ? SIZE_MAP.sm : sizeKey === 'lg' ? SIZE_MAP.lg : SIZE_MAP.md

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No items in icon list.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined}>
      <ul className='flex flex-col gap-3.5'>
        {items.map((item, idx) => {
          const itemColor = color(item.color ?? item.accent, accent)
          const iconName = pick(item, 'icon', 'name') || 'circle-dot'
          const label = pick(item, 'label', 'title', 'name')
          const body = pick(item, 'text', 'description', 'body')

          return (
            <li key={idx} className='flex items-start gap-3.5'>
              <div
                className='flex shrink-0 items-center justify-center rounded-full'
                style={{
                  width: sz.box,
                  height: sz.box,
                  backgroundColor: `color-mix(in srgb, ${itemColor} 15%, transparent)`,
                  color: itemColor,
                }}
              >
                <AtomIcon name={iconName} size={sz.icon} />
              </div>
              <div className='min-w-0 flex-1 pt-0.5'>
                {label ? (
                  <div
                    className={`font-semibold text-[var(--aurora-text)] leading-snug ${sz.label}`}
                  >
                    {label}
                  </div>
                ) : null}
                {body ? (
                  <Rich
                    value={body}
                    className={`mt-0.5 text-[var(--aurora-text2)] leading-relaxed ${sz.body}`}
                  />
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </AtomCard>
  )
}
