'use client'

import { Sparkles } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  MotionStyles,
  num,
  Pill,
  text,
} from '../shared'

const XP_KEYFRAMES = `
@keyframes a2ui-xp_bar-flash {
  0% { opacity: 0; transform: translateX(-100%); }
  40% { opacity: 0.55; }
  100% { opacity: 0; transform: translateX(100%); }
}
`

export default function XpBar({ props }: AtomProps<'xp_bar'>) {
  const levelLabel = text(props.level_label, 'Level 1')
  const xpCurrent = Math.max(0, Math.round(num(props.xp_current, 0)))
  const xpNext = Math.max(1, Math.round(num(props.xp_next, 100)))
  const pct = clamp(Math.round((xpCurrent / xpNext) * 100), 0, 100)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const showFlash = bool(props.show_flash, true)
  const leveledUp = xpCurrent >= xpNext
  const remaining = Math.max(0, xpNext - xpCurrent)

  return (
    <AtomCard bodyClassName='flex flex-col gap-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex min-w-0 items-center gap-2'>
          <span className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
            {levelLabel}
          </span>
          {leveledUp ? (
            <Pill tone='success'>
              <Sparkles aria-hidden className='size-3' />
              Level up
            </Pill>
          ) : null}
        </div>
        <span className='font-mono font-semibold text-[12px] text-[var(--aurora-text2)] tabular-nums'>
          {xpCurrent.toLocaleString('en-US')} / {xpNext.toLocaleString('en-US')} XP
        </span>
      </div>

      <div
        role='progressbar'
        aria-label={levelLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        data-a2ui-motion
        className='relative h-3 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'
      >
        <MotionStyles />
        <style href='a2ui-xp_bar' precedence='default'>
          {XP_KEYFRAMES}
        </style>
        <div
          className='h-full rounded-full transition-[width] duration-700 ease-out'
          style={{ width: `${pct}%`, background: accent }}
        />
        {leveledUp && showFlash ? (
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)',
              animation: 'a2ui-xp_bar-flash 1.6s ease-in-out 2',
            }}
          />
        ) : null}
      </div>

      <div className='flex items-center justify-between text-[11px] text-[var(--aurora-text3)]'>
        <span>{pct}% complete</span>
        <span>
          {leveledUp
            ? 'Ready for next level'
            : `${remaining.toLocaleString('en-US')} XP to next level`}
        </span>
      </div>
    </AtomCard>
  )
}
