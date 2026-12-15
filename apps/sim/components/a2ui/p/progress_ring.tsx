'use client'

import { type AtomProps, bool, clamp, color, num, text, useInView } from '../shared'

export default function ProgressRing({ props }: AtomProps<'progress_ring'>) {
  const value = clamp(num(props.value, 0), 0, 100)
  const rounded = Math.round(value)
  const size = clamp(Math.round(num(props.size, 100)), 48, 240)
  const strokeWidth = clamp(Math.round(num(props.stroke_width, 8)), 2, Math.floor(size / 4))
  const ringColor = color(
    props.color ?? (props as Record<string, unknown>).accent,
    'var(--aurora-accent)'
  )
  const trackColor = color(props.track_color, 'var(--aurora-track)')
  const label = text(props.label)
  const showValue = bool(props.show_value, true)
  const unit = props.unit !== undefined && props.unit !== null ? text(props.unit) : '%'

  const [ref, visible] = useInView<HTMLDivElement>()

  const center = size / 2
  const r = Math.max(4, center - strokeWidth / 2)
  const circumference = 2 * Math.PI * r
  const dashOffset = visible ? circumference * (1 - value / 100) : circumference
  const fontSize = Math.max(11, Math.round(size * 0.2))

  return (
    <div ref={ref} data-a2ui-motion className='inline-flex flex-col items-center gap-2'>
      <div
        role='progressbar'
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        className='relative flex items-center justify-center'
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className='-rotate-90 block'
          aria-hidden
        >
          <circle
            cx={center}
            cy={center}
            r={r}
            fill='none'
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={r}
            fill='none'
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap='round'
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        {showValue ? (
          <span
            className='pointer-events-none absolute inset-0 flex items-center justify-center font-bold font-mono text-[var(--aurora-text)]'
            style={{ fontSize }}
          >
            {rounded}
            {unit}
          </span>
        ) : null}
      </div>
      {label ? (
        <span
          className='text-center font-medium text-[12px] text-[var(--aurora-text2)]'
          style={{ maxWidth: Math.max(size, 120) }}
        >
          {label}
        </span>
      ) : null}
    </div>
  )
}
