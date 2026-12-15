'use client'

import { Lock, Trophy } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  Pill,
  pick,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-6',
}

export default function BadgeShowcase({ props, emit }: AtomProps<'badge_showcase'>) {
  const title = text(props.title, 'Achievements')
  const cols = clamp(Math.round(num(props.columns, 4)), 1, 6)
  const badges = itemsOf(props, 'badges')

  if (!badges.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No badges configured.</EmptyNote>
      </AtomCard>
    )
  }

  const earnedCount = badges.filter((bg) => {
    const locked =
      bg.locked !== undefined ? bool(bg.locked) : bg.earned !== undefined ? !bool(bg.earned) : false
    return !locked
  }).length

  return (
    <AtomCard
      eyebrow={
        <span className='inline-flex items-center gap-1.5'>
          <Trophy className='size-3.5 text-[var(--aurora-accent)]' />
          {title}
        </span>
      }
      actions={
        <Pill tone={earnedCount === badges.length ? 'success' : 'accent'}>
          {earnedCount} / {badges.length} earned
        </Pill>
      }
    >
      <div className={`grid gap-2.5 ${GRID_COLS[cols] ?? GRID_COLS[4]}`}>
        {badges.map((bg, index) => {
          const label = pick(bg, 'label', 'name', 'title') || `Badge ${index + 1}`
          const description = pick(bg, 'description', 'subtitle', 'text')
          const icon = pick(bg, 'icon', 'emoji') || '🏅'
          const locked =
            bg.locked !== undefined
              ? bool(bg.locked)
              : bg.earned !== undefined
                ? !bool(bg.earned)
                : false
          const accent = color(bg.color, 'var(--aurora-accent)')

          return (
            <button
              key={text(bg.id) || `${label}-${index}`}
              type='button'
              onClick={() => emit('press')}
              className='group hover:-translate-y-0.5 relative flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-3.5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={
                locked
                  ? {
                      background: 'var(--aurora-glass2)',
                      borderColor: 'var(--aurora-line)',
                      opacity: 0.55,
                    }
                  : {
                      background: `color-mix(in srgb, ${accent} 10%, var(--aurora-glass2))`,
                      borderColor: `color-mix(in srgb, ${accent} 32%, var(--aurora-line))`,
                      boxShadow: `0 4px 18px color-mix(in srgb, ${accent} 14%, transparent)`,
                    }
              }
            >
              {locked ? (
                <span
                  aria-label='Locked'
                  className='absolute top-2 right-2 inline-flex size-4 items-center justify-center rounded-full bg-[var(--aurora-inset)] text-[var(--aurora-text3)]'
                >
                  <Lock className='size-2.5' />
                </span>
              ) : null}
              <div
                className={`flex size-10 items-center justify-center transition-transform duration-200 group-hover:scale-110 ${locked ? 'grayscale' : ''}`}
              >
                <AtomIcon name={icon} size={28} />
              </div>
              <div className='w-full truncate font-semibold text-[12px] text-[var(--aurora-text)]'>
                {label}
              </div>
              {description ? (
                <div className='line-clamp-2 text-[11px] text-[var(--aurora-text3)] leading-snug'>
                  {description}
                </div>
              ) : null}
            </button>
          )
        })}
      </div>
    </AtomCard>
  )
}
