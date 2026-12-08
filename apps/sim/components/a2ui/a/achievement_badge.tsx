'use client'

import { cn } from '@sim/emcn'
import { Lock } from 'lucide-react'
import { AtomCard, type AtomProps, bool, color, Pill, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function AchievementBadge({ props }: AtomProps<'achievement_badge'>) {
  const title = text(props.title)
  const description = text(props.description)
  const icon = text(props.icon, '🏆')
  const locked = bool(props.locked, false)
  const unlockedAt = text(props.unlocked_at)
  const accent = color(props.color, '#f59e0b')
  const size = text(props.size, 'card').toLowerCase() === 'pill' ? 'pill' : 'card'

  if (!title && !description) return null

  if (size === 'pill') {
    return (
      <span
        className={cn(
          'inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-1.5 font-semibold text-[13px] transition-opacity',
          locked && 'opacity-55 grayscale'
        )}
        style={{
          borderColor: `color-mix(in srgb, ${accent} 55%, var(--aurora-line))`,
          background: `color-mix(in srgb, ${accent} 10%, var(--aurora-glass2))`,
        }}
      >
        <span className='relative inline-flex shrink-0 items-center justify-center'>
          <AtomIcon name={icon} size={16} />
          {locked ? (
            <Lock aria-label='Locked' className='ml-0.5 size-3 text-[var(--aurora-text3)]' />
          ) : null}
        </span>
        <span className='truncate' style={{ color: locked ? 'var(--aurora-text2)' : accent }}>
          {title}
        </span>
      </span>
    )
  }

  return (
    <AtomCard
      className={cn('transition-opacity', locked && 'opacity-60 grayscale')}
      style={{
        borderColor: `color-mix(in srgb, ${accent} 45%, var(--aurora-line))`,
      }}
    >
      <div className='flex min-w-0 items-center gap-4'>
        <div
          className='relative flex size-14 shrink-0 items-center justify-center rounded-full border-2'
          style={{
            borderColor: accent,
            background: `color-mix(in srgb, ${accent} 14%, var(--aurora-glass2))`,
          }}
        >
          <AtomIcon name={icon} size={26} />
          {locked ? (
            <span
              aria-label='Locked achievement'
              className='-right-1 -bottom-1 absolute flex size-6 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text2)] shadow-sm'
            >
              <Lock className='size-3.5' />
            </span>
          ) : null}
        </div>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <h3
              className='truncate font-bold text-[15px] leading-snug'
              style={{ color: locked ? 'var(--aurora-text2)' : accent }}
            >
              {title}
            </h3>
            {locked ? <Pill tone='neutral'>Locked</Pill> : null}
          </div>
          {description ? (
            <p className='mt-1 text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
              {description}
            </p>
          ) : null}
          {!locked && unlockedAt ? (
            <div className='mt-2 font-mono text-[11px] text-[var(--aurora-text3)]'>
              Unlocked {unlockedAt}
            </div>
          ) : null}
        </div>
      </div>
    </AtomCard>
  )
}
