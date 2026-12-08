'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  isRec,
  list,
  num,
  pick,
  text,
} from '../shared'
import { MotionControls, motionFontFamily, useMotionClock, useMotionProgress } from './_m2-motion'

export default function MotionOrbit({ props }: AtomProps<'motion_orbit'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2800, autoplay: false })

  const p = clamp(clock ? clock.progress : local.progress, 0, 1)
  const s = clamp(clock ? clock.step : local.progress, 0, 1)

  const isPill = text(props.shape).toLowerCase() === 'pill'
  const maxLen = isPill ? 24 : 8
  const size = clamp(Math.round(num(props.size, 64)), 24, 160)
  const rx = clamp(Math.round(num(props.rx, 40)), 5, 60)
  const ry = clamp(Math.round(num(props.ry, 36)), 5, 60)
  const start = clamp(Math.round(num(props.start, -90)), -360, 360)
  const spin = clamp(Math.round(num(props.spin, 40)), -360, 360)
  const fill = color(props.fill, 'var(--aurora-card)')
  const ink = color(props.ink, 'var(--aurora-text)')
  const showRing = bool(props.ring, true)

  const items: string[] = []
  for (const item of list(props.items)) {
    if (items.length >= 12) break
    const raw =
      typeof item === 'string' ? item : isRec(item) ? pick(item, 'text', 'label', 'name') : ''
    const trimmed = raw.trim().slice(0, maxLen)
    if (trimmed) items.push(trimmed)
  }
  if (!items.length) items.push('A')

  const n = items.length
  const tileSize = Math.min(size, 96)
  const pillH = Math.max(24, Math.floor((tileSize * 55) / 100))
  const pillFont = Math.max(11, Math.floor((tileSize * 26) / 100))

  const stage = (
    <div
      data-a2ui-motion
      className='relative w-full overflow-hidden'
      style={{ height: clock?.controlled ? '100%' : '240px', minHeight: '180px' }}
    >
      {showRing ? (
        <div
          aria-hidden='true'
          className='pointer-events-none absolute rounded-full border border-[var(--aurora-line2)] border-dashed'
          style={{
            left: `${50 - rx}%`,
            top: `${50 - ry}%`,
            width: `${2 * rx}%`,
            height: `${2 * ry}%`,
            opacity: p,
          }}
        />
      ) : null}

      {items.map((label, i) => {
        const baseAngle = start + Math.round((i * 360) / n)
        const angleRad = ((baseAngle + s * spin) * Math.PI) / 180
        const u = clamp((p * (n + 3) - i) / 3, 0, 1)
        const leftPct = 50 + rx * u * Math.cos(angleRad)
        const topPct = 50 + ry * u * Math.sin(angleRad)
        const fontSize =
          label.length > 2
            ? Math.max(10, Math.floor((tileSize * 22) / 100))
            : Math.max(12, Math.floor((tileSize * 42) / 100))

        if (isPill) {
          return (
            <div
              key={`${label}-${i}`}
              className='absolute flex items-center justify-center whitespace-nowrap rounded-full border border-[var(--aurora-line)] font-extrabold shadow-md'
              style={{
                left: `${leftPct.toFixed(2)}%`,
                top: `${topPct.toFixed(2)}%`,
                height: `${pillH}px`,
                padding: `0 ${Math.floor((pillH * 45) / 100)}px`,
                background: fill,
                color: ink,
                fontFamily: motionFontFamily('sans'),
                fontSize: `${pillFont}px`,
                transform: `translate(-50%, -50%) scale(${u.toFixed(3)})`,
                opacity: u,
              }}
            >
              {label}
            </div>
          )
        }

        return (
          <div
            key={`${label}-${i}`}
            className='absolute flex items-center justify-center border border-[var(--aurora-line)] font-extrabold shadow-md'
            style={{
              left: `${leftPct.toFixed(2)}%`,
              top: `${topPct.toFixed(2)}%`,
              width: `${tileSize}px`,
              height: `${tileSize}px`,
              borderRadius: '28%',
              background: fill,
              color: ink,
              fontFamily: motionFontFamily('sans'),
              fontSize: `${fontSize}px`,
              transform: `translate(-50%, -50%) scale(${u.toFixed(3)})`,
              opacity: u,
            }}
          >
            {label}
          </div>
        )
      })}
    </div>
  )

  if (clock?.controlled) {
    return stage
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
        {stage}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Orbit animation progress'
      />
    </AtomCard>
  )
}
