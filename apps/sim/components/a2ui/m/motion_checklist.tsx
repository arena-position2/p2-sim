'use client'

import { Check } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, color, isRec, list, num, pick, text } from '../shared'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

export default function MotionChecklist({ props }: AtomProps<'motion_checklist'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2200, autoplay: false })
  const p = clock ? clock.progress : local.progress

  const title = text(props.title).slice(0, 40)
  const size = clamp(Math.round(num(props.size, 18)), 12, 42)
  const acc = color(props.accent, 'var(--aurora-accent)')
  const skeletonCount = clamp(Math.round(num(props.skeleton, 0)), 0, 4)

  const parsedItems = list(props.items)
    .slice(0, 6)
    .map((entry) => {
      if (typeof entry === 'string') return { text: entry.slice(0, 40), icon: '' }
      if (isRec(entry)) {
        const t = pick(entry, 'text', 'label', 'title').slice(0, 40)
        const icon = text(entry.icon).slice(0, 2)
        return t ? { text: t, icon } : null
      }
      return null
    })
    .filter((entry): entry is { text: string; icon: string } => entry !== null)

  const items = parsedItems.length ? parsedItems : [{ text: 'Item', icon: '' }]
  const n = items.length

  const body = (
    <div
      data-a2ui-motion
      className='flex w-full min-w-0 flex-col gap-2 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-4 text-[var(--aurora-text)]'
      style={{ fontSize: `${size}px`, lineHeight: 1.25 }}
    >
      {title ? (
        <div className='mb-1 font-bold text-[0.9em] text-[var(--aurora-text)]'>{title}</div>
      ) : null}
      {items.map((item, i) => {
        const u = clamp(p * n - i, 0, 1)
        return (
          <div
            key={i}
            className='flex items-center gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-3.5 py-2.5'
            style={{ opacity: 0.4 + 0.6 * u }}
          >
            {item.icon ? <span aria-hidden>{item.icon}</span> : null}
            <span
              className='min-w-0 flex-1 truncate font-semibold'
              style={{ transform: `translateX(${((1 - u) * -0.35).toFixed(3)}em)` }}
            >
              {item.text}
            </span>
            <span
              aria-hidden
              className='relative inline-flex size-[1.35em] shrink-0 items-center justify-center rounded-full border-2 border-[var(--aurora-line2)]'
            >
              <span
                className='-inset-0.5 absolute flex items-center justify-center rounded-full text-white'
                style={{
                  background: acc,
                  transform: `scale(${u.toFixed(3)})`,
                }}
              >
                <Check className='size-[0.8em]' strokeWidth={3} />
              </span>
            </span>
          </div>
        )
      })}
      {Array.from({ length: skeletonCount }).map((_, idx) => (
        <div
          key={`sk-${idx}`}
          aria-hidden
          className='h-[2.3em] rounded-xl bg-[var(--aurora-inset)] opacity-60'
        />
      ))}
    </div>
  )

  if (clock?.controlled) {
    return body
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      {body}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Checklist animation progress'
      />
    </AtomCard>
  )
}
