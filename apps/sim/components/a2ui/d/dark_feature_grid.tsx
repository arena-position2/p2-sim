'use client'

import { type AtomProps, clamp, color, EmptyNote, num, pick, records, text } from '../shared'
import { AtomIcon } from '../shared/icon'

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export default function DarkFeatureGrid({ props }: AtomProps<'dark_feature_grid'>) {
  const features = records(props.features)
  if (!features.length) return <EmptyNote>No features configured.</EmptyNote>

  const cols = clamp(Math.round(num(props.columns, 3)), 1, 4)
  const accent = color(props.accent, '#6366f1')

  return (
    <div className={`grid gap-3.5 ${GRID_COLS[cols]}`}>
      {features.map((feature, index) => {
        const itemColor = color(feature.colour ?? feature.color, accent)
        const icon = text(feature.icon)
        const title = pick(feature, 'title', 'label', 'name')
        const description = pick(feature, 'description', 'body', 'text')
        return (
          <div
            key={index}
            className='flex min-w-0 flex-col gap-2.5 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-5 text-[var(--aurora-text)] shadow-sm'
          >
            <div
              className='flex size-10 shrink-0 items-center justify-center rounded-xl text-[18px]'
              style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${itemColor} 22%, transparent), color-mix(in srgb, ${itemColor} 8%, transparent))`,
                border: `1px solid color-mix(in srgb, ${itemColor} 28%, transparent)`,
                color: itemColor,
              }}
            >
              {icon ? <AtomIcon name={icon} size={18} /> : <span aria-hidden>◆</span>}
            </div>
            {title ? (
              <div className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
                {title}
              </div>
            ) : null}
            {description ? (
              <p className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
                {description}
              </p>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
