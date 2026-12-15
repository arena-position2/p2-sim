'use client'

import { type AtomProps, color, percent, text, useInView } from '../shared'

const SIZE_MAP: Record<string, number> = {
  sm: 84,
  md: 120,
  lg: 160,
}

export default function ProgressCircle({ props }: AtomProps<'progress_circle'>) {
  const pct = percent(props.value)
  const rounded = Math.round(pct)
  const label = text(props.label)
  const strokeColor = color(props.color, 'var(--aurora-accent)')
  const px = SIZE_MAP[text(props.size, 'md').toLowerCase()] ?? SIZE_MAP.md

  const [ref, visible] = useInView<HTMLDivElement>()

  const r = 38
  const circumference = 2 * Math.PI * r
  const dashOffset = visible ? circumference * (1 - pct / 100) : circumference
  const fontSize = Math.max(13, Math.round(px * 0.18))

  return (
    <div ref={ref} data-a2ui-motion className='inline-flex flex-col items-center gap-2'>
      <div
        role='progressbar'
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        className='relative flex items-center justify-center'
        style={{ width: px, height: px }}
      >
        <svg width={px} height={px} viewBox='0 0 100 100' className='-rotate-90 block' aria-hidden>
          <circle cx='50' cy='50' r={r} fill='none' stroke='var(--aurora-track)' strokeWidth='9' />
          <circle
            cx='50'
            cy='50'
            r={r}
            fill='none'
            stroke={strokeColor}
            strokeWidth='9'
            strokeLinecap='round'
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.2, 0.7, 0.2, 1)' }}
          />
        </svg>
        <span
          className='pointer-events-none absolute inset-0 flex items-center justify-center font-bold font-mono text-[var(--aurora-text)]'
          style={{ fontSize }}
        >
          {rounded}%
        </span>
      </div>
      {label ? (
        <span
          className='text-center font-medium text-[12px] text-[var(--aurora-text2)]'
          style={{ maxWidth: Math.max(px, 120) }}
        >
          {label}
        </span>
      ) : null}
    </div>
  )
}
