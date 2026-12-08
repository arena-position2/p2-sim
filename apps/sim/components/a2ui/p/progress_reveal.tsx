'use client'

import { type AtomProps, clamp, color, num, pick, text, useCountUp, useInView } from '../shared'

export default function ProgressReveal({ props }: AtomProps<'progress_reveal'>) {
  const rawVal =
    props.value !== undefined && props.value !== null
      ? props.value
      : (props as Record<string, unknown>).percent
  const target = clamp(num(rawVal, 0), 0, 100)
  const label = pick(props, 'label', 'title')
  const hasCustomColor = Boolean(text(props.color).trim())
  const barColor = color(props.color, 'var(--aurora-accent)')
  const suffix = props.suffix !== undefined && props.suffix !== null ? text(props.suffix) : '%'
  const height = clamp(Math.round(num(props.height, 10)), 4, 40)

  const [wrapRef, visible] = useInView<HTMLDivElement>()
  const [countRef, animatedValue] = useCountUp(target, 1200)
  const displayValue = Math.round(animatedValue)
  const roundedTarget = Math.round(target)

  return (
    <div ref={wrapRef} data-a2ui-motion className='aurora-g !rounded-2xl min-w-0 p-4'>
      <div className='mb-2 flex items-baseline justify-between gap-3'>
        <span className='min-w-0 truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
          {label || 'Progress'}
        </span>
        <span
          ref={countRef as React.RefObject<HTMLSpanElement>}
          className='shrink-0 font-bold font-mono text-[13px]'
          style={{ color: barColor }}
        >
          {displayValue}
          {suffix}
        </span>
      </div>

      <div
        role='progressbar'
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={roundedTarget}
        className='w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'
        style={{ height }}
      >
        <div
          className='h-full rounded-full transition-[width] duration-[1200ms] ease-out'
          style={{
            width: `${visible ? target : 0}%`,
            background: hasCustomColor ? barColor : 'var(--aurora-grad-primary)',
          }}
        />
      </div>
    </div>
  )
}
