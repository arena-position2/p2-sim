'use client'

import {
  type AtomProps,
  animation,
  bool,
  clamp,
  color,
  MotionStyles,
  num,
  type Rec,
  text,
} from '../shared'

const SIZE_MAP: Record<string, number> = {
  sm: 8,
  md: 12,
  lg: 16,
}

export default function PulseDot({ props }: AtomProps<'pulse_dot'>) {
  const rawProps = props as Rec
  const dotColor = color(props.color ?? rawProps.accent, 'var(--aurora-done)')
  const px = SIZE_MAP[text(props.size, 'md').toLowerCase()] ?? SIZE_MAP.md
  const label = text(props.label)
  const speedSec = clamp(num(props.speed, 1.8), 0.4, 10)
  const inline = bool(props.inline, true)

  return (
    <span
      data-a2ui-motion
      className={`${inline ? 'inline-flex' : 'flex'} items-center gap-2 align-middle`}
    >
      <MotionStyles />
      <span
        className='relative inline-flex shrink-0 items-center justify-center'
        style={{ width: px, height: px }}
        aria-hidden
      >
        <span
          className='absolute inset-0 rounded-full opacity-60'
          style={{
            background: dotColor,
            animation: animation(
              'a2ui-ping',
              Math.round(speedSec * 1000),
              0,
              'cubic-bezier(0, 0, 0.2, 1) infinite'
            ),
          }}
        />
        <span className='relative block size-full rounded-full' style={{ background: dotColor }} />
      </span>
      {label ? (
        <span className='font-medium text-[13px] text-[var(--aurora-text)]'>{label}</span>
      ) : null}
    </span>
  )
}
