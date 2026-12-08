'use client'

import { cn } from '@sim/emcn'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  Pill,
  pick,
  seriesColor,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export default function FeatureGrid({ props }: AtomProps<'feature_grid'>) {
  const heading = pick(props, 'heading', 'title')
  const description = pick(props, 'description', 'subtitle')
  const features = itemsOf(props, 'features', 'items')
  const cols = clamp(Math.round(num(props.columns ?? props.cols, 3)), 1, 4)

  if (!features.length) {
    return (
      <AtomCard title={heading || undefined} subtitle={description || undefined}>
        <EmptyNote>No features provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={heading || undefined} subtitle={description || undefined}>
      <div className={cn('grid gap-4', GRID_COLS[cols])}>
        {features.map((feat, index) => {
          const accent = color(feat.color ?? feat.accent, seriesColor(index))
          const icon = text(feat.icon)
          const title = pick(feat, 'title', 'label', 'name')
          const desc = pick(feat, 'description', 'text', 'body')
          const badge = pick(feat, 'badge', 'tag')

          return (
            <div
              key={index}
              className='flex min-w-0 flex-col gap-2.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-4 transition-colors hover:border-[var(--aurora-line2)]'
            >
              {icon ? (
                <div
                  className='flex size-10 shrink-0 items-center justify-center rounded-xl'
                  style={{
                    background: `color-mix(in srgb, ${accent} 14%, transparent)`,
                    color: accent,
                  }}
                >
                  <AtomIcon name={icon} size={18} />
                </div>
              ) : null}
              <div className='flex flex-wrap items-center gap-2'>
                {title ? (
                  <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>{title}</div>
                ) : null}
                {badge ? (
                  <Pill tone='accent' className='text-[10px]'>
                    {badge}
                  </Pill>
                ) : null}
              </div>
              {desc ? (
                <p className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'>{desc}</p>
              ) : null}
            </div>
          )
        })}
      </div>
    </AtomCard>
  )
}
