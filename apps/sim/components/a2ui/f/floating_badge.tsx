'use client'

import { cn } from '@sim/emcn'
import { type AtomProps, animation, bool, clamp, MotionStyles, num, text } from '../shared'
import { AtomIcon } from '../shared/icon'

const SIZE_PX: Record<string, number> = {
  sm: 32,
  md: 48,
  lg: 64,
}

const ALIGN_CLASS: Record<string, string> = {
  left: 'justify-start text-left',
  center: 'justify-center text-center',
  right: 'justify-end text-right',
}

export default function FloatingBadge({ props }: AtomProps<'floating_badge'>) {
  const icon = text(props.icon, '⭐')
  const label = text(props.label)
  const sizeKey = text(props.size, 'md').toLowerCase()
  const iconSize = SIZE_PX[sizeKey] ?? 48
  const speedSec = clamp(num(props.speed, 3), 0.8, 12)
  const hasShadow = bool(props.shadow, true)
  const alignKey = text(props.align, 'center').toLowerCase()
  const alignClass = ALIGN_CLASS[alignKey] ?? ALIGN_CLASS.center

  return (
    <div data-a2ui-motion className={cn('flex w-full py-3', alignClass)}>
      <MotionStyles />
      <div className='inline-flex flex-col items-center gap-2'>
        <div
          className='inline-flex items-center justify-center rounded-2xl p-2 text-[var(--aurora-accent)]'
          style={{
            animation: animation(
              'a2ui-float',
              Math.round(speedSec * 1000),
              0,
              'ease-in-out infinite'
            ),
            filter: hasShadow ? 'drop-shadow(0 10px 14px rgba(0,0,0,0.18))' : undefined,
          }}
        >
          <AtomIcon name={icon} size={iconSize} />
        </div>
        {label ? (
          <span className='font-semibold text-[12.5px] text-[var(--aurora-text2)]'>{label}</span>
        ) : null}
      </div>
    </div>
  )
}
