'use client'

import { type AtomProps, color, MotionStyles, text } from '../shared'

const DOT_SIZES: Record<string, number> = {
  sm: 6,
  md: 9,
  lg: 13,
}

const DOTS_CSS = `
@keyframes a2ui-loading-dots-pulse {
  0%, 80%, 100% { transform: scale(0.55); opacity: 0.35; }
  40% { transform: scale(1); opacity: 1; }
}
`

export default function LoadingDots({ props }: AtomProps<'loading_dots'>) {
  const dotColor = color(props.color ?? props.accent)
  const sizeKey = text(props.size, 'md').trim().toLowerCase()
  const px = DOT_SIZES[sizeKey] ?? DOT_SIZES.md
  const label = text(props.label)
  const align = text(props.align, 'flex-start').trim().toLowerCase()
  const justify =
    align === 'center'
      ? 'justify-center'
      : align === 'flex-end' || align === 'right'
        ? 'justify-end'
        : 'justify-start'

  return (
    <div
      role='status'
      aria-label={label || 'Loading'}
      data-a2ui-motion
      className={`flex items-center gap-1.5 py-2 ${justify}`}
    >
      <MotionStyles />
      <style href='a2ui-loading-dots' precedence='default'>
        {DOTS_CSS}
      </style>
      {[0, 0.18, 0.36].map((delay, idx) => (
        <span
          key={idx}
          aria-hidden
          className='inline-block rounded-full'
          style={{
            width: px,
            height: px,
            background: dotColor,
            animation: `a2ui-loading-dots-pulse 1.15s ease-in-out ${delay}s infinite`,
          }}
        />
      ))}
      {label ? <span className='ml-2 text-[13px] text-[var(--aurora-text2)]'>{label}</span> : null}
    </div>
  )
}
