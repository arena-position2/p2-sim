'use client'

import { AtomCard, type AtomProps, clamp, color, list, num, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import {
  MotionClockProvider,
  MotionControls,
  useMotionClock,
  useMotionProgress,
} from './_m2-motion'

export default function MotionEnvelope({ props, children }: AtomProps<'motion_envelope'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2400, autoplay: false })
  const p = clock ? clock.progress : local.progress

  const mode = text(props.mode, 'open').toLowerCase() === 'seal' ? 'seal' : 'open'
  const seal = mode === 'seal'
  const w = clamp(Math.round(num(props.width, 320)), 160, 480)
  const h = Math.floor((w * 5) / 8)

  const fill = color(props.fill, 'var(--aurora-panel)')
  const acc = color(props.accent, 'var(--aurora-accent)')
  const ink = color(props.color, 'var(--aurora-text)')
  const to = text(props.to).slice(0, 60)
  const stamp = text(props.stamp).slice(0, 24)
  const label = text(props.label, 'Envelope').slice(0, 40)

  const rawBlocks = list(props.blocks).slice(0, 3)
  const hasNested = hasBlocks(rawBlocks)

  const rad = Math.max(4, Math.floor(w * 0.03))
  const lp = Math.floor(w * 0.07)
  const lt = Math.floor(h * 0.08)
  const lh = Math.floor(h * 0.86)
  const rise = Math.floor(h * 0.55)
  const fh = Math.floor(h * 0.6)
  const fs = Math.max(10, Math.floor(w * 0.042))

  const f = seal ? 1 - clamp(p * 2 - 1, 0, 1) : clamp(p * 2, 0, 1)
  const r = seal ? 1 - clamp(p * 2, 0, 1) : clamp(p * 2 - 1, 0, 1)
  const s = seal ? clamp(p * 5 - 4, 0, 1) : 1

  const openFlapScale = clamp(f * 2 - 1, 0, 1)
  const closedFlapScale = clamp(1 - f * 2, 0, 1)
  const backColor = `color-mix(in srgb, ${fill} 80%, #000)`

  const envelope = (
    <div
      data-a2ui-motion
      role='group'
      aria-label={label}
      className='relative mx-auto max-w-full'
      style={{
        width: `min(100%, ${w}px)`,
        paddingTop: seal ? 0 : `${fh}px`,
      }}
    >
      <div className='relative w-full' style={{ height: `${h}px` }}>
        <div
          aria-hidden
          className='absolute inset-0'
          style={{ borderRadius: `${rad}px`, background: backColor }}
        />

        <div
          aria-hidden
          className='absolute bottom-full left-0 w-full'
          style={{
            height: `${fh}px`,
            background: backColor,
            clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
            transformOrigin: '50% 100%',
            transform: `scaleY(${openFlapScale.toFixed(4)})`,
          }}
        />

        <div
          className='absolute overflow-hidden border border-[var(--aurora-line)] bg-[var(--aurora-card)] p-2.5 text-[var(--aurora-text)] shadow-sm'
          style={{
            left: `${lp}px`,
            right: `${lp}px`,
            top: `${lt}px`,
            height: `${lh}px`,
            borderRadius: `${Math.max(3, rad - 2)}px`,
            transform: `translateY(${(-r * rise).toFixed(1)}px)`,
          }}
        >
          <MotionClockProvider progress={1} step={1}>
            <div className='flex flex-col gap-2 text-[12px]'>
              {hasNested ? <AtomBlocks blocks={rawBlocks} /> : null}
              {children}
            </div>
          </MotionClockProvider>
        </div>

        <div
          aria-hidden
          className='absolute inset-0'
          style={{
            borderRadius: `${rad}px`,
            background: `color-mix(in srgb, ${acc} 55%, ${fill})`,
            clipPath: 'polygon(0 0, 50% 46%, 100% 0, 100% 100%, 0 100%)',
          }}
        />

        <div
          aria-hidden
          className='absolute inset-0'
          style={{
            borderRadius: `${rad}px`,
            background: fill,
            clipPath: 'polygon(0 0, 50% 50%, 100% 0, 100% 100%, 0 100%)',
          }}
        />

        <div
          aria-hidden
          className='absolute top-0 left-0 w-full'
          style={{
            height: `${fh}px`,
            filter: `drop-shadow(0 3px 0 color-mix(in srgb, ${acc} 55%, transparent))`,
          }}
        >
          <div
            className='size-full'
            style={{
              background: `color-mix(in srgb, ${fill} 92%, var(--aurora-text))`,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transformOrigin: '50% 0',
              transform: `scaleY(${closedFlapScale.toFixed(4)})`,
            }}
          />
        </div>

        {to ? (
          <div
            className='absolute bottom-[10%] left-[8%] max-w-[55%] truncate font-bold font-mono'
            style={{ fontSize: `${fs}px`, color: ink, opacity: s }}
          >
            {to}
          </div>
        ) : null}

        {stamp ? (
          <div
            className='absolute right-[6%] bottom-[10%] rounded-md border-2 px-2 py-0.5 font-extrabold uppercase tracking-[0.06em]'
            style={{
              borderColor: acc,
              color: acc,
              fontSize: `${fs}px`,
              opacity: s,
              transform: `rotate(-8deg) scale(${(1.8 - 0.8 * s).toFixed(3)})`,
            }}
          >
            {stamp}
          </div>
        ) : null}
      </div>
    </div>
  )

  if (clock?.controlled) {
    return envelope
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='flex justify-center py-2'>{envelope}</div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label={`${label} animation progress`}
      />
    </AtomCard>
  )
}
