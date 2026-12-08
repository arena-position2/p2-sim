'use client'

import { type AtomProps, clamp, color, length, num, pick, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function IconBadge({ props }: AtomProps<'icon_badge'>) {
  const iconName = pick(props, 'name', 'icon') || 'star'
  const size = clamp(Math.round(num(props.icon_size, 24)), 12, 64)
  const bg = color(props.bg ?? props.accent, 'var(--aurora-accent)')
  const fg = color(props.color, '#ffffff')
  const padding = length(props.padding, '12px')
  const radius = length(props.radius, '9999px')
  const label = text(props.label)

  return (
    <div className='inline-flex flex-col items-center text-center'>
      <div
        className='inline-flex items-center justify-center shadow-sm'
        style={{ backgroundColor: bg, color: fg, padding, borderRadius: radius }}
      >
        <AtomIcon name={iconName} size={size} />
      </div>
      {label ? (
        <span className='mt-1.5 font-medium text-[12px] text-[var(--aurora-text2)]'>{label}</span>
      ) : null}
    </div>
  )
}
