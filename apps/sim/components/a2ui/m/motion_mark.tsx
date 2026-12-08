'use client'

import { AtomCard, type AtomProps, clamp, color, num } from '../shared'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

export default function MotionMark({ props }: AtomProps<'motion_mark'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2400, autoplay: false })

  const p = clamp(clock ? clock.progress : local.progress, 0, 1)
  const s = clamp(clock ? clock.step : local.progress, 0, 1)

  const size = clamp(Math.round(num(props.size, 120)), 24, 600)
  const displaySize = Math.min(size, 320)
  const a1 = color(props.accent, 'var(--aurora-accent)')
  const a2 = color(props.accent2, '#00b7c3')

  const p1 = clamp(p, 0, 1)
  const p2 = clamp(p * 1.5 - 0.25, 0, 1)
  const p3 = clamp(p * 1.5 - 0.5, 0, 1)
  const nucleusScale = clamp(p * 4, 0, 1)
  const electronOpacity = clamp((p - 0.7) * 4, 0, 1)

  const angleRad = ((197 + s * 360) * Math.PI) / 180
  const ex = 50 + 35.335 * Math.cos(angleRad) + 9.715 * Math.sin(angleRad)
  const ey = 50 - 22.08 * Math.cos(angleRad) + 15.548 * Math.sin(angleRad)
  const electronSize = Math.max(4, Math.floor((displaySize * 5) / 48))

  const mark = (
    <div
      data-a2ui-motion
      role='img'
      aria-label='A2UI Catalog mark'
      className='relative mx-auto shrink-0'
      style={{ width: `${displaySize}px`, height: `${displaySize}px`, maxWidth: '100%' }}
    >
      <svg
        viewBox='0 0 24 24'
        className='block size-full overflow-visible fill-none'
        aria-hidden='true'
      >
        <ellipse
          cx='12'
          cy='12'
          rx='10'
          ry='4.4'
          transform='rotate(-32 12 12)'
          pathLength={1}
          style={{
            stroke: a1,
            strokeWidth: 1.5,
            strokeDasharray: 1,
            strokeDashoffset: 1 - p1,
          }}
        />
        <ellipse
          cx='12'
          cy='12'
          rx='10'
          ry='4.4'
          transform='rotate(32 12 12)'
          pathLength={1}
          style={{
            stroke: a2,
            strokeWidth: 1.5,
            strokeDasharray: 1,
            strokeDashoffset: 1 - p2,
          }}
        />
        <ellipse
          cx='12'
          cy='12'
          rx='10'
          ry='4.4'
          transform='rotate(90 12 12)'
          pathLength={1}
          style={{
            stroke: a1,
            strokeWidth: 1.1,
            opacity: 0.35,
            strokeDasharray: 1,
            strokeDashoffset: 1 - p3,
          }}
        />
        <circle
          cx='12'
          cy='12'
          r='2.7'
          style={{
            fill: a1,
            transformBox: 'fill-box',
            transformOrigin: 'center',
            transform: `scale(${nucleusScale})`,
          }}
        />
      </svg>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute rounded-full'
        style={{
          left: `${ex.toFixed(3)}%`,
          top: `${ey.toFixed(3)}%`,
          width: `${electronSize}px`,
          height: `${electronSize}px`,
          background: a2,
          transform: 'translate(-50%, -50%)',
          opacity: electronOpacity,
        }}
      />
    </div>
  )

  if (clock?.controlled) {
    return mark
  }

  return (
    <AtomCard bodyClassName='flex flex-col items-center gap-4'>
      <div className='flex w-full items-center justify-center py-2'>{mark}</div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Mark animation progress'
        className='w-full'
      />
    </AtomCard>
  )
}
